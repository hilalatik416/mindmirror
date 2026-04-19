import { useId } from "react";

/**
 * Cinematic atmosphere for the hero only: dark luxury base, soft violet/blue radial,
 * large secondary glow, vignette, film grain. pointer-events-none.
 */
export function HeroBackdrop() {
  const gid = useId().replace(/:/g, "");

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      {/* 1 — Base: very dark (#050505 ? #0B0B0B) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-[#070707] to-[#0B0B0B]" />

      {/* 2 — Large centered radial behind headline (exact spec) */}
      <div
        className="absolute left-1/2 top-[32%] h-[min(88vh,860px)] w-[min(132vw,1240px)] max-w-[1400px] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `radial-gradient(
            ellipse 62% 58% at 50% 48%,
            rgba(88, 65, 180, 0.22) 0%,
            rgba(40, 60, 140, 0.1) 46%,
            transparent 72%
          )`,
        }}
      />

      {/* 3 — Second layer: huge blue/purple bloom, very soft (blur + low opacity) */}
      <div
        className="absolute left-1/2 top-[28%] h-[min(125vh,1320px)] w-[min(220vw,2000px)] max-w-[2200px] -translate-x-1/2 -translate-y-1/2 opacity-[0.85] max-md:opacity-100"
        style={{
          background: `radial-gradient(
            ellipse 52% 48% at 48% 44%,
            rgba(75, 62, 175, 0.16) 0%,
            rgba(42, 58, 145, 0.08) 52%,
            transparent 70%
          )`,
          filter: "blur(72px)",
        }}
      />
      <div
        className="absolute left-1/2 top-[34%] hidden h-[min(100vh,1100px)] w-[min(190vw,1900px)] max-w-[2000px] -translate-x-1/2 -translate-y-1/2 opacity-60 md:block"
        style={{
          background: `radial-gradient(
            ellipse 48% 45% at 55% 42%,
            rgba(55, 75, 160, 0.12) 0%,
            rgba(25, 40, 90, 0.05) 58%,
            transparent 75%
          )`,
          filter: "blur(100px)",
        }}
      />

      {/* 4 — Vignette: darker edges, center reads */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 95% 85% at 50% 42%, transparent 32%, rgba(0, 0, 0, 0.38) 100%),
            radial-gradient(ellipse 120% 65% at 50% 0%, rgba(0, 0, 0, 0.35) 0%, transparent 48%),
            linear-gradient(to bottom, rgba(0, 0, 0, 0.28) 0%, transparent 22%, transparent 78%, rgba(0, 0, 0, 0.42) 100%)
          `,
        }}
      />

      {/* 5 — Grain (clearly visible but still subtle) */}
      <svg
        className="absolute inset-0 h-full w-full mix-blend-soft-light opacity-[0.08] md:opacity-[0.07]"
        aria-hidden
      >
        <defs>
          <filter id={`hero-grain-${gid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" stitchTiles="stitch" result="n" />
            <feColorMatrix
              in="n"
              type="matrix"
              values="0.33 0.33 0.33 0 0
                      0.33 0.33 0.33 0 0
                      0.33 0.33 0.33 0 0
                      0 0 0 1 0"
            />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#hero-grain-${gid})`} />
      </svg>
    </div>
  );
}
