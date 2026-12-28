import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

const CHUNK_SIZE = 320_000; // Safely below 450k rule limit & 1MB doc limit
const MAX_UPLOAD_BYTES = 6_000_000; // 6 MB cap

const mediaDataUrlCache = new Map<string, string>();
const MEDIA_STORAGE_PREFIX = 'portfolio_media_v1:';

export function getCachedMediaDataUrl(mediaId?: string): string | null {
  if (!mediaId) return null;
  const mem = mediaDataUrlCache.get(mediaId);
  if (mem) return mem;
  try {
    const stored = window.localStorage.getItem(MEDIA_STORAGE_PREFIX + mediaId);
    if (stored) {
      mediaDataUrlCache.set(mediaId, stored);
      return stored;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function setCachedMediaDataUrl(mediaId: string, dataUrl: string): void {
  mediaDataUrlCache.set(mediaId, dataUrl);
  try {
    window.localStorage.setItem(MEDIA_STORAGE_PREFIX + mediaId, dataUrl);
  } catch {
    // Ignore storage quota errors (keep in memory cache)
  }
}

function removeCachedMediaDataUrl(mediaId: string): void {
  mediaDataUrlCache.delete(mediaId);
  try {
    window.localStorage.removeItem(MEDIA_STORAGE_PREFIX + mediaId);
  } catch {
    // Ignore storage errors
  }
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

async function compressImageToDataUrl(file: File, maxDim = 1200, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const targetMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
        resolve(canvas.toDataURL(targetMime, quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function uploadMediaFile(
  file: File,
  scope: 'public' | 'private' = 'public',
): Promise<{ mediaId: string; fileName: string; mimeType: string; sizeBytes: number; previewUrl: string }> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds the 6 MB upload limit. Please choose a smaller file.');
  }
  const isImage = file.type.startsWith('image/');
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isImage && !isPdf) {
    throw new Error('Only image files (JPG, PNG, WebP, SVG) and PDF documents are supported.');
  }

  let dataUrl: string;
  let mimeType = file.type || (isPdf ? 'application/pdf' : 'image/jpeg');
  if (isImage && file.type !== 'image/svg+xml' && file.type !== 'image/gif') {
    dataUrl = await compressImageToDataUrl(file);
    const mimeMatch = dataUrl.match(/^data:([^;]+);base64,/);
    if (mimeMatch) mimeType = mimeMatch[1];
  } else {
    dataUrl = await readFileAsDataUrl(file);
  }

  const base64Part = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  const totalChunks = Math.max(1, Math.ceil(base64Part.length / CHUNK_SIZE));
  if (totalChunks > 28) {
    throw new Error('Encoded file is too large for persistent document storage. Please compress it under 5 MB.');
  }

  const mediaId = makeSafeId('media');
  const fileName = file.name.slice(0, 180) || 'upload';

  try {
    const { setDoc } = await import('firebase/firestore');
    await setDoc(doc(db, 'media_files', mediaId), {
      fileName,
      mimeType: mimeType.slice(0, 100),
      sizeBytes: Math.min(8_000_000, Math.max(1, file.size)),
      chunkCount: totalChunks,
      scope,
      createdAt: serverTimestamp(),
    });
    const batch = writeBatch(db);
    for (let i = 0; i < totalChunks; i += 1) {
      const slice = base64Part.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      batch.set(doc(db, 'media_files', mediaId, 'chunks', `chunk_${i}`), {
        index: i,
        data: slice,
      });
    }
    await batch.commit();
    setCachedMediaDataUrl(mediaId, dataUrl);
    return { mediaId, fileName, mimeType, sizeBytes: file.size, previewUrl: dataUrl };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `media_files/${mediaId}`);
  }
}

export async function resolveMediaDataUrl(mediaId: string): Promise<string | null> {
  if (!mediaId) return null;
  const cached = getCachedMediaDataUrl(mediaId);
  if (cached) return cached;

  try {
    const metaSnap = await getDoc(doc(db, 'media_files', mediaId));
    if (!metaSnap.exists()) return null;
    const meta = metaSnap.data() as { mimeType: string };
    const chunksSnap = await getDocs(
      query(collection(db, 'media_files', mediaId, 'chunks'), orderBy('index', 'asc')),
    );
    if (chunksSnap.empty) return null;
    const combined = chunksSnap.docs.map((d) => String(d.data().data || '')).join('');
    const dataUrl = `data:${meta.mimeType};base64,${combined}`;
    setCachedMediaDataUrl(mediaId, dataUrl);
    return dataUrl;
  } catch (err) {
    console.warn('Failed to resolve media asset:', mediaId, err instanceof Error ? err.message : String(err));
    return null;
  }
}

export async function deleteMediaFile(mediaId: string): Promise<void> {
  if (!mediaId) return;
  try {
    const chunksSnap = await getDocs(collection(db, 'media_files', mediaId, 'chunks'));
    for (const chunkDoc of chunksSnap.docs) {
      await deleteDoc(chunkDoc.ref);
    }
    await deleteDoc(doc(db, 'media_files', mediaId));
    removeCachedMediaDataUrl(mediaId);
  } catch (err) {
    console.warn('Failed to clean up media file:', mediaId, err instanceof Error ? err.message : String(err));
  }
}
