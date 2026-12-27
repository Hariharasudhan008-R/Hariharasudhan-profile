import { useEffect, useRef } from 'react';
import { useEffects } from '../../context/EffectsContext';
import { usePortfolio } from '../../context/PortfolioContext';

function readCssColor(varName: string, fallback: string): string {
  const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return val || fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 242,
      parseInt(clean[1] + clean[1], 16) || 183,
      parseInt(clean[2] + clean[2], 16) || 5,
    ];
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 242,
      parseInt(clean.slice(2, 4), 16) || 183,
      parseInt(clean.slice(4, 6), 16) || 5,
    ];
  }
  return [242, 183, 5];
}

export function AnimatedBackdrop() {
  const { config } = useEffects();
  const { activeTheme, activeAnimeThemeId } = usePortfolio();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const rawMode = config.motionBackdrop;
    if (!config.animationsEnabled) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    // Map all 48 anime character backdrops to signature canvas engines
    const mode: string = rawMode.startsWith('motion-sl-')
      ? rawMode === 'motion-sl-beru'
        ? 'beru-swarm'
        : rawMode === 'motion-sl-igris'
          ? 'igris-plumes'
          : 'shadow-arise'
      : rawMode.startsWith('motion-nr-')
        ? rawMode === 'motion-nr-itachi' || rawMode === 'motion-nr-sasuke'
          ? 'sharingan'
          : rawMode === 'motion-nr-madara'
            ? 'susanoo-flames'
            : 'rasengan'
        : rawMode.startsWith('motion-bc-')
          ? rawMode === 'motion-bc-yami' || rawMode === 'motion-bc-asta'
            ? 'shrine-slash'
            : 'alchemy-rings'
          : rawMode.startsWith('motion-jjk-')
            ? rawMode === 'motion-jjk-gojo'
              ? 'unlimited-void'
              : rawMode === 'motion-jjk-sukuna'
                ? 'shrine-slash'
                : 'black-flash'
            : rawMode.startsWith('motion-dn-')
              ? 'death-note-feathers'
              : rawMode.startsWith('motion-aot-')
                ? 'titan-lightning'
                : rawMode.startsWith('motion-op-')
                  ? rawMode === 'motion-op-luffy'
                    ? 'gear5-clouds'
                    : 'water-breathing'
                  : rawMode === 'motion-ds-giyu'
                    ? 'water-breathing'
                    : 'hinokami-embers';

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;

    const accentHex = readCssColor('--accent', '#f2b705');
    const inkHex = readCssColor('--ink', '#f4f4f5');
    const [ar, ag, ab] = hexToRgb(accentHex);
    const [ir, ig, ib] = hexToRgb(inkHex);
    const isDark = activeTheme === 'dark';

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Setup mode-specific state
    const nodes = Array.from({ length: 58 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.48,
      r: Math.random() * 2 + 1.2,
    }));

    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.5,
      vy: Math.random() * 0.35 + 0.1,
      a: Math.random() * 0.6 + 0.2,
    }));

    const petals = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 7 + 5,
      vx: Math.random() * 0.7 + 0.25,
      vy: Math.random() * 0.9 + 0.45,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      sway: Math.random() * Math.PI * 2,
    }));

    const colWidth = 22;
    const cols = Math.max(12, Math.floor(width / colWidth));
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const glyphs = '01AI<>/{}[]アイウエオカキクケコ';

    // Character-power states
    const shadowWisps = Array.from({ length: 46 }, () => ({
      x: Math.random() * width,
      y: height + Math.random() * height,
      r: Math.random() * 26 + 14,
      vy: Math.random() * 1.4 + 0.6,
      drift: Math.random() * Math.PI * 2,
      a: Math.random() * 0.25 + 0.12,
    }));

    const warpStars = Array.from({ length: 110 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: Math.random() * Math.max(width, height) * 0.6,
      speed: Math.random() * 3.8 + 1.4,
      size: Math.random() * 2 + 0.8,
    }));

    const slashes = Array.from({ length: 10 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: Math.random() * 260 + 140,
      angle: (Math.random() - 0.5) * 0.9 - 0.35,
      life: Math.random(),
      speed: Math.random() * 0.025 + 0.015,
    }));

    const bolts = Array.from({ length: 6 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      life: Math.random(),
      speed: Math.random() * 0.03 + 0.018,
    }));

    let t = 0;

    const frame = () => {
      t += 0.012;

      if (mode === 'matrix') {
        ctx.fillStyle = isDark ? 'rgba(5, 5, 8, 0.09)' : 'rgba(250, 250, 250, 0.14)';
        ctx.fillRect(0, 0, width, height);
        ctx.font = '13px "JetBrains Mono", monospace';
        ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.42 : 0.35})`;
        for (let i = 0; i < drops.length; i++) {
          const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
          ctx.fillText(ch, i * colWidth, drops[i] * colWidth);
          if (drops[i] * colWidth > height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i] += 0.55;
        }
      } else {
        ctx.clearRect(0, 0, width, height);

        if (mode === 'constellation') {
          for (const n of nodes) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;
          }
          for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
              const dx = nodes[i].x - nodes[j].x;
              const dy = nodes[i].y - nodes[j].y;
              const d = Math.hypot(dx, dy);
              if (d < 150) {
                const alpha = (1 - d / 150) * (isDark ? 0.28 : 0.2);
                ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${alpha})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[j].x, nodes[j].y);
                ctx.stroke();
              }
            }
          }
          for (const n of nodes) {
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.6 : 0.45})`;
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (mode === 'particles') {
          for (const s of stars) {
            s.y -= s.vy;
            if (s.y < -4) {
              s.y = height + 4;
              s.x = Math.random() * width;
            }
            const pulse = 0.5 + 0.5 * Math.sin(t * 2 + s.x);
            ctx.fillStyle = `rgba(${ir}, ${ig}, ${ib}, ${s.a * (0.45 + 0.55 * pulse) * (isDark ? 0.7 : 0.4)})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();

            if (s.r > 1.7) {
              ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.4 : 0.3})`;
              ctx.beginPath();
              ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (mode === 'aurora') {
          for (let b = 0; b < 3; b++) {
            const cx = width * (0.25 + b * 0.25) + Math.sin(t * (0.7 + b * 0.2) + b * 2) * (width * 0.14);
            const cy = height * (0.3 + b * 0.16) + Math.cos(t * (0.6 + b * 0.15) + b) * (height * 0.12);
            const radius = Math.max(width, height) * (0.34 + b * 0.04);
            const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
            const alpha = isDark ? (b === 1 ? 0.22 : 0.14) : 0.12;
            grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${alpha})`);
            grad.addColorStop(0.55, `rgba(${ir}, ${ig}, ${ib}, ${alpha * 0.25})`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);
          }
        } else if (mode === 'sakura') {
          for (const p of petals) {
            p.sway += 0.025;
            p.x += p.vx + Math.sin(p.sway) * 0.6;
            p.y += p.vy;
            p.rot += p.vrot;
            if (p.y > height + 20 || p.x > width + 20) {
              p.y = -20;
              p.x = Math.random() * width * 0.9 - 40;
            }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.45 : 0.38})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (mode === 'waves') {
          for (let w = 0; w < 4; w++) {
            ctx.beginPath();
            const baseY = height * (0.55 + w * 0.1);
            ctx.moveTo(0, height);
            for (let x = 0; x <= width; x += 24) {
              const y =
                baseY +
                Math.sin(x * 0.0055 + t * (1.2 + w * 0.25) + w * 1.4) * (26 + w * 6) +
                Math.cos(x * 0.0028 - t * 0.8 + w) * 14;
              ctx.lineTo(x, y);
            }
            ctx.lineTo(width, height);
            ctx.closePath();
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${(isDark ? 0.08 : 0.06) + w * 0.015})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.24 : 0.18})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        } else if (mode === 'shadow-arise') {
          // Solo Leveling: rising shadow smoke + glowing monarch embers
          for (const w of shadowWisps) {
            w.y -= w.vy;
            w.drift += 0.02;
            w.x += Math.sin(w.drift) * 0.8;
            if (w.y < -w.r * 2) {
              w.y = height + w.r * 2;
              w.x = Math.random() * width;
            }
            const grad = ctx.createRadialGradient(w.x, w.y, 2, w.x, w.y, w.r);
            grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${w.a * (isDark ? 0.85 : 0.45)})`);
            grad.addColorStop(0.6, `rgba(10, 6, 28, ${w.a * (isDark ? 0.65 : 0.15)})`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
            ctx.fill();
          }
          // Glowing rising shadow sparks
          for (let i = 0; i < 20; i++) {
            const sx = (i * 97 + Math.sin(t + i) * 60) % width;
            const sy = height - ((t * 65 + i * 71) % (height + 40));
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.72 : 0.5})`;
            ctx.beginPath();
            ctx.arc(sx < 0 ? sx + width : sx, sy, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (mode === 'rasengan') {
          // Naruto: spinning chakra spiral rings centered gracefully
          const cx = width * 0.5;
          const cy = height * 0.48;
          const maxR = Math.min(width, height) * 0.44;
          const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
          glow.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.24 : 0.14})`);
          glow.addColorStop(0.5, `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.08 : 0.05})`);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);

          for (let ring = 0; ring < 7; ring++) {
            const r = 34 + ring * (maxR / 7);
            const rot = t * (1.8 + ring * 0.22) * (ring % 2 === 0 ? 1 : -1);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rot);
            ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.34 - ring * 0.035 : 0.26 - ring * 0.025})`;
            ctx.lineWidth = 2.2 - ring * 0.18;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 1.25);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.92, Math.PI * 0.85, Math.PI * 1.9);
            ctx.stroke();
            ctx.restore();
          }
        } else if (mode === 'sharingan') {
          // Naruto: rotating crimson Sharingan ring arcs & floating ember motes
          const cx = width * 0.5;
          const cy = height * 0.48;
          const baseR = Math.min(width, height) * 0.27;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.9);
          ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.36 : 0.24})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, baseR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, baseR * 0.52, 0, Math.PI * 2);
          ctx.stroke();
          for (let m = 0; m < 3; m++) {
            const a = (m * Math.PI * 2) / 3;
            const px = Math.cos(a) * baseR;
            const py = Math.sin(a) * baseR;
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.55 : 0.38})`;
            ctx.beginPath();
            ctx.arc(px, py, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.quadraticCurveTo(
              Math.cos(a + 0.38) * (baseR + 18),
              Math.sin(a + 0.38) * (baseR + 18),
              Math.cos(a + 0.52) * (baseR - 4),
              Math.sin(a + 0.52) * (baseR - 4),
            );
            ctx.stroke();
          }
          ctx.restore();
          for (const s of stars.slice(0, 35)) {
            s.y -= s.vy * 1.4;
            if (s.y < -4) {
              s.y = height + 4;
              s.x = Math.random() * width;
            }
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.45 : 0.3})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r * 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (mode === 'black-flash') {
          // JJK: crackling dark-accent lightning sparks
          for (const b of bolts) {
            b.life += b.speed;
            if (b.life >= 1) {
              b.life = 0;
              b.x = Math.random() * width;
              b.y = Math.random() * height;
            }
            if (b.life < 0.38) {
              const alpha = (1 - b.life / 0.38) * (isDark ? 0.72 : 0.55);
              ctx.save();
              ctx.beginPath();
              let px = b.x;
              let py = b.y;
              ctx.moveTo(px, py);
              for (let seg = 0; seg < 6; seg++) {
                px += (Math.random() - 0.5) * 90;
                py += (Math.random() - 0.5) * 90;
                ctx.lineTo(px, py);
              }
              ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${alpha})`;
              ctx.lineWidth = 3.2;
              ctx.stroke();
              ctx.strokeStyle = isDark ? `rgba(5, 5, 8, ${alpha * 0.9})` : `rgba(255, 255, 255, ${alpha * 0.7})`;
              ctx.lineWidth = 1.2;
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (mode === 'unlimited-void') {
          // JJK Gojo: cosmic starlight streaking out from infinity
          const cx = width * 0.5;
          const cy = height * 0.48;
          const maxD = Math.hypot(width, height) * 0.58;
          const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(width, height) * 0.4);
          core.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.2 : 0.1})`);
          core.addColorStop(1, 'transparent');
          ctx.fillStyle = core;
          ctx.fillRect(0, 0, width, height);

          for (const ws of warpStars) {
            ws.dist += ws.speed;
            if (ws.dist > maxD) {
              ws.dist = 8;
              ws.angle = Math.random() * Math.PI * 2;
            }
            const x1 = cx + Math.cos(ws.angle) * ws.dist;
            const y1 = cy + Math.sin(ws.angle) * ws.dist;
            const x2 = cx + Math.cos(ws.angle) * (ws.dist + ws.speed * 7);
            const y2 = cy + Math.sin(ws.angle) * (ws.dist + ws.speed * 7);
            const alpha = Math.min(1, ws.dist / 120) * (isDark ? 0.62 : 0.35);
            ctx.strokeStyle = `rgba(${ws.size > 1.8 ? ar : ir}, ${ws.size > 1.8 ? ag : ig}, ${ws.size > 1.8 ? ab : ib}, ${alpha})`;
            ctx.lineWidth = ws.size;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        } else if (mode === 'shrine-slash') {
          // JJK Sukuna: sharp glowing cleave slashes slicing across canvas
          for (const sl of slashes) {
            sl.life += sl.speed;
            if (sl.life >= 1) {
              sl.life = 0;
              sl.x = Math.random() * width;
              sl.y = Math.random() * height;
              sl.angle = (Math.random() - 0.5) * 1.1 - 0.35;
              sl.len = Math.random() * 280 + 160;
            }
            const fade = Math.sin(sl.life * Math.PI);
            const dx = Math.cos(sl.angle) * sl.len * 0.5;
            const dy = Math.sin(sl.angle) * sl.len * 0.5;
            const grad = ctx.createLinearGradient(sl.x - dx, sl.y - dy, sl.x + dx, sl.y + dy);
            grad.addColorStop(0, 'transparent');
            grad.addColorStop(0.5, `rgba(${ar}, ${ag}, ${ab}, ${fade * (isDark ? 0.68 : 0.45)})`);
            grad.addColorStop(1, 'transparent');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.4 * fade + 0.6;
            ctx.beginPath();
            ctx.moveTo(sl.x - dx, sl.y - dy);
            ctx.lineTo(sl.x + dx, sl.y + dy);
            ctx.stroke();
          }
        } else if (
          mode === 'hinokami-embers' ||
          mode === 'saiyan-aura' ||
          mode === 'chainsaw-sparks' ||
          mode === 'hero-embers' ||
          mode === 'beru-swarm' ||
          mode === 'frieren-mana' ||
          mode === 'ultra-instinct-dust'
        ) {
          // Rising anime energy motes / embers / mana orbs
          const speedMult =
            mode === 'beru-swarm' || mode === 'chainsaw-sparks' ? 2.4 : mode === 'saiyan-aura' ? 1.8 : 1.0;
          const useAccentOnly = mode !== 'ultra-instinct-dust' && mode !== 'frieren-mana';
          for (const s of stars) {
            s.y -= s.vy * speedMult * 2.2;
            s.x += Math.sin(t * 2 + s.y * 0.02) * (mode === 'beru-swarm' ? 1.8 : 0.7);
            if (s.y < -10) {
              s.y = height + 10;
              s.x = Math.random() * width;
            }
            const r = mode === 'frieren-mana' ? s.r * 2.2 : s.r * 1.4;
            ctx.fillStyle = useAccentOnly
              ? `rgba(${ar}, ${ag}, ${ab}, ${s.a * (isDark ? 0.75 : 0.5)})`
              : `rgba(${ir}, ${ig}, ${ib}, ${s.a * (isDark ? 0.6 : 0.35)})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (
          mode === 'water-breathing' ||
          mode === 'kurama-chakras' ||
          mode === 'ghoul-kagune'
        ) {
          // Flowing anime wave / ribbon / tendril arcs
          const bands = mode === 'ghoul-kagune' ? 5 : 4;
          for (let b = 0; b < bands; b++) {
            ctx.beginPath();
            const baseY = height * (0.25 + b * 0.16);
            for (let x = 0; x <= width; x += 24) {
              const y =
                baseY +
                Math.sin(x * 0.005 + t * (1.4 + b * 0.25) + b) * (32 + b * 8) +
                Math.cos(x * 0.011 - t) * 14;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.24 - b * 0.03 : 0.18})`;
            ctx.lineWidth = mode === 'ghoul-kagune' ? 3.2 : 2.2;
            ctx.stroke();
          }
        } else if (mode === 'alchemy-rings' || mode === 'geass-sigils') {
          // Rotating geometric alchemy / command rings
          const cx = width * 0.5;
          const cy = height * 0.5;
          const maxR = Math.min(width, height) * 0.38;
          ctx.save();
          ctx.translate(cx, cy);
          for (let ring = 1; ring <= 3; ring++) {
            ctx.save();
            ctx.rotate(t * (ring % 2 === 0 ? -0.35 : 0.45) * ring * 0.5);
            const r = maxR * (ring / 3);
            ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.22 : 0.15})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
            const sides = mode === 'alchemy-rings' ? 6 : 4;
            ctx.beginPath();
            for (let i = 0; i <= sides; i++) {
              const a = (i / sides) * Math.PI * 2;
              const px = Math.cos(a) * r;
              const py = Math.sin(a) * r;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        } else if (mode === 'titan-lightning') {
          // AOT golden/accent transformation bolts
          for (const b of bolts) {
            b.life += b.speed * 1.1;
            if (b.life >= 1) {
              b.life = 0;
              b.x = Math.random() * width;
              b.y = 0;
            }
            if (b.life < 0.35) {
              const alpha = (1 - b.life / 0.35) * (isDark ? 0.65 : 0.45);
              ctx.beginPath();
              let px = b.x;
              let py = 0;
              ctx.moveTo(px, py);
              for (let seg = 0; seg < 8; seg++) {
                px += (Math.random() - 0.5) * 70;
                py += height / 8;
                ctx.lineTo(px, py);
              }
              ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${alpha})`;
              ctx.lineWidth = 2.6;
              ctx.stroke();
            }
          }
        } else if (
          mode === 'bankai-petals' ||
          mode === 'death-note-feathers' ||
          mode === 'igris-plumes' ||
          mode === 'gear5-clouds' ||
          mode === 'susanoo-flames'
        ) {
          // Swirling petals / feathers / plumes / clouds
          for (const p of petals) {
            p.x += p.vx * (mode === 'bankai-petals' ? 1.8 : 0.8);
            p.y += mode === 'igris-plumes' || mode === 'susanoo-flames' ? -p.vy * 1.1 : p.vy * 0.85;
            p.rot += p.vrot;
            if (p.y > height + 20) p.y = -20;
            if (p.y < -20) p.y = height + 20;
            if (p.x > width + 20) p.x = -20;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle =
              mode === 'gear5-clouds'
                ? `rgba(${ir}, ${ig}, ${ib}, ${isDark ? 0.14 : 0.12})`
                : `rgba(${ar}, ${ag}, ${ab}, ${isDark ? 0.34 : 0.24})`;
            ctx.beginPath();
            if (mode === 'gear5-clouds') {
              ctx.arc(0, 0, p.size * 1.4, 0, Math.PI * 2);
            } else {
              ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
            }
            ctx.fill();
            ctx.restore();
          }
        } else if (mode === 'sandevistan-trails' || mode === 'bebop-starlight') {
          // Horizontal cyber speed / hyperspace trails
          for (const s of stars) {
            s.x += (s.vy * 12 + 2.5);
            if (s.x > width + 80) {
              s.x = -80;
              s.y = Math.random() * height;
            }
            ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${s.a * (isDark ? 0.55 : 0.35)})`;
            ctx.lineWidth = s.r;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - (mode === 'sandevistan-trails' ? 64 : 36), s.y);
            ctx.stroke();
          }
        }
      }

      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [config.motionBackdrop, config.animationsEnabled, activeTheme, activeAnimeThemeId]);

  if (!config.animationsEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
