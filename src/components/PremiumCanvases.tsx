import { useEffect, useRef, useState } from 'react';
import { CABRA_IMAGES } from '../assets';

/**
 * 1. HeroConstellationCanvas
 * Ultra-lightweight 60fps DPR-aware interactive dot/filament constellation
 * echoing the subtle living canvas behind aibuildersbr.tech's Hero.
 * Automatically pauses when scrolled out of view or when prefers-reduced-motion is active.
 */
export function HeroConstellationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animId = 0;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    interface NodePoint {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      warm: boolean;
    }

    let nodes: NodePoint[] = [];

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 28 : 54;
      nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: idx % 5 === 0 ? 2.1 : 1.3,
        warm: idx % 4 === 0,
      }));
    };

    setup();

    const draw = () => {
      if (!isVisible) {
        animId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Update positions gently
      if (!reducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 26000 && distSq > 4) {
              const force = 0.00045;
              n.x += dx * force * 14;
              n.y += dy * force * 14;
            }
          }
        }
      }

      const maxDist = width < 640 ? 110 : 145;
      const maxDistSq = maxDist * maxDist;

      // Subtle connecting filaments
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.14;
            const nearPointer =
              pointer.active &&
              (Math.hypot(a.x - pointer.x, a.y - pointer.y) < 170 ||
                Math.hypot(b.x - pointer.x, b.y - pointer.y) < 170);

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = nearPointer
              ? `rgba(255, 106, 26, ${Math.min(0.42, alpha * 3.1)})`
              : `rgba(237, 236, 232, ${alpha})`;
            ctx.lineWidth = nearPointer ? 1 : 0.7;
            ctx.stroke();
          }
        }
      }

      // Crisp nodes
      for (const n of nodes) {
        const distPointer = pointer.active
          ? Math.hypot(n.x - pointer.x, n.y - pointer.y)
          : 9999;
        const glow = distPointer < 165 ? 1 - distPointer / 165 : 0;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + glow * 1.4, 0, Math.PI * 2);
        if (n.warm || glow > 0.15) {
          ctx.fillStyle = `rgba(255, 106, 26, ${0.32 + glow * 0.65})`;
        } else {
          ctx.fillStyle = 'rgba(237, 236, 232, 0.28)';
        }
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= rect.width &&
        pointer.y >= 0 &&
        pointer.y <= rect.height;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !animId && !reducedMotion) {
          animId = requestAnimationFrame(draw);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', setup);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    draw();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', setup);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

/**
 * 2. InteractiveSpringMeshCanvas
 * Signature "Aqui dá pra mexer em tudo" tactile physics playground inspired by aibuildersbr.tech!
 * Users can grab & pull elastic glowing nodes around the Cabrinha emblem with mouse or touch,
 * feeling genuine spring recoil and live geometric connections.
 */
export function InteractiveSpringMeshCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animId = 0;
    let isVisible = true;

    interface SpringPoint {
      ox: number;
      oy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      accent: boolean;
    }

    let cols = 7;
    let rows = 5;
    let points: SpringPoint[] = [];
    let draggedIndex: number | null = null;
    const pointer = { x: 0, y: 0, down: false, hover: false };

    const buildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = width < 480 ? 5 : 7;
      rows = width < 480 ? 4 : 5;
      const padX = width < 480 ? 34 : 52;
      const padY = width < 480 ? 32 : 44;
      const stepX = (width - padX * 2) / Math.max(1, cols - 1);
      const stepY = (height - padY * 2) / Math.max(1, rows - 1);

      points = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ox = padX + c * stepX;
          const oy = padY + r * stepY;
          const isCenterRing =
            Math.abs(c - (cols - 1) / 2) <= 1.2 && Math.abs(r - (rows - 1) / 2) <= 1.1;
          points.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            accent: isCenterRing,
          });
        }
      }
    };

    buildGrid();

    const getCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const findNearest = (x: number, y: number, maxRadius = 64): number | null => {
      let best: number | null = null;
      let bestDist = maxRadius;
      for (let i = 0; i < points.length; i++) {
        const d = Math.hypot(points[i].x - x, points[i].y - y);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    };

    const onPointerDown = (e: PointerEvent) => {
      const pos = getCoords(e.clientX, e.clientY);
      pointer.x = pos.x;
      pointer.y = pos.y;
      pointer.down = true;
      pointer.hover = true;
      const idx = findNearest(pos.x, pos.y, 75);
      if (idx !== null) {
        draggedIndex = idx;
        setHasInteracted(true);
        canvas.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pos = getCoords(e.clientX, e.clientY);
      pointer.x = pos.x;
      pointer.y = pos.y;
      pointer.hover = true;
      if (draggedIndex !== null && points[draggedIndex]) {
        points[draggedIndex].x = pos.x;
        points[draggedIndex].y = pos.y;
        points[draggedIndex].vx = 0;
        points[draggedIndex].vy = 0;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      pointer.down = false;
      draggedIndex = null;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      pointer.hover = false;
      if (!pointer.down) draggedIndex = null;
    };

    const tick = () => {
      if (!isVisible) {
        animId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Spring physics simulation
      const stiffness = 0.085;
      const neighborPull = 0.032;
      const damping = 0.84;

      for (let i = 0; i < points.length; i++) {
        if (i === draggedIndex) continue;
        const p = points[i];
        let fx = (p.ox - p.x) * stiffness;
        let fy = (p.oy - p.y) * stiffness;

        // Subtle magnetic hover ripple
        if (pointer.hover && !pointer.down) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 95 && d > 1) {
            const push = ((95 - d) / 95) * 1.4;
            fx += (dx / d) * push;
            fy += (dy / d) * push;
          }
        }

        // Elastic coupling with immediate neighbors
        const r = Math.floor(i / cols);
        const c = i % cols;
        const neighbors = [
          c > 0 ? i - 1 : -1,
          c < cols - 1 ? i + 1 : -1,
          r > 0 ? i - cols : -1,
          r < rows - 1 ? i + cols : -1,
        ];
        for (const ni of neighbors) {
          if (ni >= 0) {
            const nb = points[ni];
            const restDx = p.ox - nb.ox;
            const restDy = p.oy - nb.oy;
            fx += (nb.x + restDx - p.x) * neighborPull;
            fy += (nb.y + restDy - p.y) * neighborPull;
          }
        }

        p.vx = (p.vx + fx) * damping;
        p.vy = (p.vy + fy) * damping;
        p.x += p.vx;
        p.y += p.vy;
      }

      // Draw elastic mesh lines
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const p = points[i];

          const drawLink = (j: number) => {
            const q = points[j];
            const stretch =
              Math.hypot(p.x - p.ox, p.y - p.oy) +
              Math.hypot(q.x - q.ox, q.y - q.oy);
            const intensity = Math.min(1, stretch / 42);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              intensity > 0.12
                ? `rgba(255, 106, 26, ${0.22 + intensity * 0.65})`
                : 'rgba(237, 236, 232, 0.12)';
            ctx.lineWidth = 1 + intensity * 1.1;
            ctx.stroke();
          };

          if (c < cols - 1) drawLink(i + 1);
          if (r < rows - 1) drawLink(i + cols);
        }
      }

      // Draw interactive nodes
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const disp = Math.hypot(p.x - p.ox, p.y - p.oy);
        const active = i === draggedIndex || disp > 6;
        const radius = i === draggedIndex ? 7 : p.accent ? 4.5 : 3.2;

        if (active) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius + 6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 106, 26, 0.16)';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          active || p.accent ? '#FF6A1A' : 'rgba(237, 236, 232, 0.55)';
        ctx.fill();
      }

      animId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !animId) {
          animId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', buildGrid);

    tick();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', buildGrid);
    };
  }, []);

  return (
    <div className="relative w-full h-[280px] sm:h-[340px] rounded-2xl bg-[#0E0E0C] border border-[#2A2925] overflow-hidden select-none touch-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing"
      />

      {/* Centered floating emblem */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[1.5px] bg-gradient-to-b from-[#FF6A1A] to-[#2A2925] shadow-[0_0_40px_rgba(255,106,26,0.28)]">
          <img
            src={CABRA_IMAGES.hero}
            alt="Cabrinha das Ferramentas"
            referrerPolicy="no-referrer"
            className="w-full h-full rounded-full object-cover object-top bg-[#0E0E0C]"
          />
        </div>
      </div>

      {/* Subtle interaction prompt */}
      <div className="pointer-events-none absolute bottom-3 inset-x-0 flex justify-center">
        <span className="font-mono text-[11px] px-3 py-1 rounded-full bg-[#151513]/90 border border-[#2A2925] text-[#A3A199]">
          {hasInteracted
            ? 'Solte para sentir a física da malha'
            : 'Puxe qualquer ponto laranja com o mouse ou dedo'}
        </span>
      </div>
    </div>
  );
}
