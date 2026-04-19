import { useEffect, useId, useRef } from "react";

const BASE = "#0B0B0B";

/** Film grain ù static fractal noise, desaturated, very low opacity. */
function FilmGrain({ opacity = 0.045 }: { opacity?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className="absolute inset-0 h-full w-full mix-blend-soft-light"
      style={{ opacity }}
      aria-hidden
    >
      <defs>
        <filter id={`grain-${id}`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0 0 0 1 0"
            result="mono"
          />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter={`url(#grain-${id})`} />
    </svg>
  );
}

/** Viewport-fixed depth: lifted center, headline bloom, grain, barely-there motion. */
export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const targetRef = useRef({ x: 0.5, y: 0.5 });
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dots = Array.from({ length: 56 }, () => ({
      nx: Math.random(),
      ny: Math.random(),
      phase: Math.random() * Math.PI * 2,
      r: 0.3 + Math.random() * 0.75,
      spd: 0.1 + Math.random() * 0.18,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      targetRef.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let t = 0;
    const tick = () => {
      if (reduceMotion) return;
      t += 0.0038;
      mouseRef.current.x += (targetRef.current.x - mouseRef.current.x) * 0.04;
      mouseRef.current.y += (targetRef.current.y - mouseRef.current.y) * 0.04;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const mx = (mouseRef.current.x - 0.5) * 14;
      const my = (mouseRef.current.y - 0.5) * 14;

      ctx.clearRect(0, 0, w, h);

      for (const d of dots) {
        d.nx += Math.sin(t * d.spd + d.phase) * 0.00032;
        d.ny += Math.cos(t * d.spd * 0.82 + d.phase * 1.07) * 0.00026;
        d.nx = ((d.nx % 1) + 1) % 1;
        d.ny = ((d.ny % 1) + 1) % 1;

        const px = d.nx * w + mx * 0.45;
        const py = d.ny * h + my * 0.45;
        const a = 0.02 + Math.sin(t * 1.6 + d.phase) * 0.008;
        ctx.beginPath();
        ctx.arc(px, py, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(175, 188, 215, ${a})`;
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    if (reduceMotion) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (const d of dots) {
        ctx.beginPath();
        ctx.arc(d.nx * w, d.ny * h, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(175, 188, 215, 0.024)";
        ctx.fill();
      }
    } else {
      tick();
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {/* Base */}
      <div className="absolute inset-0" style={{ backgroundColor: BASE }} />

      {/* Center lift: soft multi-stop radial (slightly lighter core, cool-neutral, no hard ring) */}
      <div
        className="absolute inset-0 animate-ambient-haze motion-reduce:animate-none"
        style={{
          background: `
            radial-gradient(ellipse 88% 72% at 50% 34%,
              hsl(250 6% 11% / 0.42) 0%,
              hsl(0 0% 9% / 0.35) 28%,
              hsl(0 0% 6.5% / 0.18) 52%,
              transparent 72%
            ),
            radial-gradient(ellipse 120% 95% at 50% 108%,
              hsl(0 0% 0% / 0.5) 0%,
              transparent 55%
            )
          `,
        }}
      />

      {/* Gentle side depth (cinematic falloff) */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 140% 80% at 100% 40%, hsl(0 0% 0% / 0.28) 0%, transparent 42%),
            radial-gradient(ellipse 140% 80% at 0% 60%, hsl(0 0% 0% / 0.26) 0%, transparent 42%)
          `,
        }}
      />

      {/* Bottom blend into base ù long smooth fade */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42vh] max-h-[480px]"
        style={{
          background: `linear-gradient(to top, ${BASE} 0%, ${BASE} 18%, transparent 100%)`,
        }}
      />

      {/* Headline band: muted violet bloom */}
      <div className="absolute left-1/2 top-[14%] h-[min(48vh,440px)] w-[min(96vw,920px)] -translate-x-1/2">
        <div
          className="absolute inset-0 animate-ambient-orb rounded-full opacity-[0.32] blur-[120px] motion-reduce:animate-none"
          style={{
            background: `radial-gradient(ellipse 56% 52% at 50% 48%, hsl(265 20% 15% / 0.55) 0%, transparent 72%)`,
          }}
        />
      </div>
      {/* Cool blue secondary (behind headline, offset for blend) */}
      <div className="absolute left-[44%] top-[19%] h-[min(40vh,380px)] w-[min(82vw,680px)] -translate-x-1/2">
        <div
          className="absolute inset-0 animate-ambient-orb-alt rounded-full opacity-[0.2] blur-[108px] motion-reduce:animate-none"
          style={{
            background: `radial-gradient(ellipse 62% 55% at 46% 50%, hsl(220 22% 14% / 0.5) 0%, transparent 75%)`,
          }}
        />
      </div>

      {/* Ultra-slow light shift (single pass ù ~2 min loop, barely visible) */}
      <div
        className="absolute inset-0 animate-ambient-sheen motion-reduce:animate-none"
        style={{
          background: `linear-gradient(
            125deg,
            transparent 0%,
            hsl(265 12% 9% / 0.05) 38%,
            hsl(220 12% 9% / 0.04) 62%,
            transparent 100%
          )`,
          backgroundSize: "240% 240%",
          backgroundPosition: "10% 50%",
        }}
      />

      {/* Breathing haze on top of noise prep ù micro opacity pulse */}
      <div
        className="absolute inset-0 animate-ambient-bloom motion-reduce:animate-none"
        style={{
          background: `radial-gradient(ellipse 100% 70% at 48% 28%, transparent 30%, hsl(0 0% 4% / 0.15) 100%)`,
        }}
      />

      {/* Texture: film grain */}
      <FilmGrain opacity={0.052} />

      {/* Micro specks (above grain for life) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-[0.7] motion-reduce:opacity-40"
      />
    </div>
  );
}
