import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { getCachedMediaDataUrl, resolveMediaDataUrl } from '../../lib/media';

interface SmartImageProps {
  src?: string;
  mediaId?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function SmartImage({
  src,
  mediaId,
  alt,
  className = '',
  fallbackTitle,
  width,
  height,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
}: SmartImageProps) {
  const [resolved, setResolved] = useState<string>(() => {
    if (mediaId) return getCachedMediaDataUrl(mediaId) || '';
    return src || '';
  });
  const [loadingMedia, setLoadingMedia] = useState<boolean>(() => {
    if (!mediaId) return false;
    return !getCachedMediaDataUrl(mediaId);
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (mediaId) {
      const cached = getCachedMediaDataUrl(mediaId);
      if (cached) {
        setResolved(cached);
        setLoadingMedia(false);
        return;
      }
      setResolved('');
      setLoadingMedia(true);
      resolveMediaDataUrl(mediaId).then((url) => {
        if (!active) return;
        setLoadingMedia(false);
        if (url) setResolved(url);
        else if (src) setResolved(src);
        else setResolved('');
      });
    } else {
      setLoadingMedia(false);
      setResolved(src || '');
    }
    return () => {
      active = false;
    };
  }, [src, mediaId]);

  if (loadingMedia) {
    return (
      <div
        className={`bg-surface-muted animate-pulse ${className}`}
        role="img"
        aria-label={alt}
      />
    );
  }

  if (!resolved || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-muted text-ink-subtle border border-line/60 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="h-6 w-6 opacity-50 mb-2" />
        {fallbackTitle && (
          <span className="text-xs font-medium text-ink-muted px-4 text-center truncate max-w-full">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
