import { useEffect, useRef } from "react";

type Props = {
  intensity: number;
  calm: boolean;
  overthink: boolean;
  hue: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
};

function hsla(h: number, s: number, l: number, a: number) {
  return `hsla(${h}, ${s}%, ${l}%, ${a})`;
}

export function ParticleCanvas({ intensity, calm, overthink, hue }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[] | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particlesRef.current = null;
    };

    const initParticles = () => {
      const n = calm ? 90 : overthink ? 220 : 120 + Math.round((intensity / 100) * 140);
      const list: Particle[] = [];
      for (let i = 0; i < n; i++) {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * (calm ? 0.25 : overthink ? 2.2 : 0.9),
          vy: (Math.random() - 0.5) * (calm ? 0.25 : overthink ? 2.2 : 0.9),
          r: calm ? 1.2 + Math.random() * 2.2 : 0.6 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
        });
      }
      particlesRef.current = list;
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(canvas);

    let t0 = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;

      const parts = particlesRef.current;
      if (!parts) initParticles();

      const list = particlesRef.current!;
      const speedMul = calm ? 0.35 : overthink ? 1.85 : 0.55 + (intensity / 100) * 1.15;
      const jitter = overthink ? 26 + intensity * 0.35 : 0;
      const baseHue = overthink ? 0 : ((hue % 360) + 360) % 360;

      ctx.fillStyle = "rgba(5,5,5,0.35)";
      ctx.fillRect(0, 0, w, h);

      for (const p of list) {
        if (overthink) {
          p.vx += ((Math.random() - 0.5) * jitter * dt) / 10;
          p.vy += ((Math.random() - 0.5) * jitter * dt) / 10;
        } else if (calm) {
          p.phase += dt * 0.7;
          p.vx += Math.cos(p.phase) * 0.02;
          p.vy += Math.sin(p.phase * 1.1) * 0.02;
        }

        const maxV = calm ? 0.55 : overthink ? 3.2 : 1.1 + (intensity / 100) * 1.6;
        p.vx = Math.max(-maxV, Math.min(maxV, p.vx));
        p.vy = Math.max(-maxV, Math.min(maxV, p.vy));

        p.x += p.vx * speedMul * dt * 60;
        p.y += p.vy * speedMul * dt * 60;

        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        const dist = Math.hypot(p.x - w * 0.5, p.y - h * 0.5);
        const focus = 1 - Math.min(1, dist / (Math.min(w, h) * 0.55));
        const a = calm ? 0.08 + focus * 0.16 : overthink ? 0.06 + focus * 0.22 : 0.05 + focus * (0.08 + (intensity / 100) * 0.14);

        const sat = overthink ? 82 : calm ? 42 : 62;
        const light = calm ? 72 : overthink ? 58 : 58;
        ctx.beginPath();
        ctx.fillStyle = hsla(baseHue + p.phase * 4, sat, light, a);
        ctx.arc(p.x, p.y, p.r * (calm ? 1.45 : 1), 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [intensity, calm, overthink, hue]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}
