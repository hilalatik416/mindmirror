import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Sparkles, Activity, Brain, Wind, AlertCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analyzeThought, type Analysis } from "@/lib/analyze";
import { AmbientBackground } from "@/components/AmbientBackground";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { ParticleCanvas } from "@/components/ParticleCanvas";
import { useLocale } from "@/i18n/LocaleContext";
import type {  } from "@/i18n/strings";
import { toast } from "sonner";

const Index = () => {
  const { locale, setLocale, t } = useLocale();

  const navLinks = useMemo(
    () => [
      { id: "demo" as const, label: t("navDemo") },
      { id: "how" as const, label: t("navHow") },
      { id: "why" as const, label: t("navWhy") },
    ],
    [locale, t],
  );
  const [thought, setThought] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [calm, setCalm] = useState(false);
  const [overthink, setOverthink] = useState(false);
  const demoRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAnalyze = async () => {
    if (!thought.trim()) return;
    setAnalyzing(true);
    setAnalysis(null);
    setCalm(false);
    setOverthink(false);
    try {
      const result = await analyzeThought(thought, locale);
      setAnalysis(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("toastAnalysisFailed");
      toast.error(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    if (analysis && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [analysis]);

  const intensity = analysis?.intensity ?? 0;
  const displayIntensity = calm
    ? Math.round(intensity * 0.4)
    : overthink
      ? Math.min(100, Math.round(intensity * 1.3 + 20))
      : intensity;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0B0B0B]">
      <AmbientBackground />
      <div className="relative z-[1]">
      {/* Nav */}
      <header className="fixed top-0 z-50 w-full border-b border-white/[0.06] bg-[hsl(0_0%_4%/0.82)] backdrop-blur-xl supports-[backdrop-filter]:bg-[hsl(0_0%_4%/0.72)]">
        <div className="container flex h-14 items-center justify-between md:h-16">
          <a href="#" className="flex items-center gap-2.5">
            <div className="relative h-6 w-6">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple opacity-80 blur-sm" />
              <div className="relative h-full w-full rounded-full border border-primary/40 bg-background" />
            </div>
            <span className="text-sm font-medium tracking-tight text-foreground/95">MindMirror</span>
          </a>
          <nav className="hidden items-center gap-9 md:flex">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="flex shrink-0 items-center rounded-md border border-white/[0.1] bg-black/20 p-0.5"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`rounded px-2 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                  locale === "en" ? "bg-white/12 text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("langEn")}
              </button>
              <button
                type="button"
                onClick={() => setLocale("tr")}
                className={`rounded px-2 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                  locale === "tr" ? "bg-white/12 text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("langTr")}
              </button>
            </div>
            <Button
              size="sm"
              onClick={() => scrollTo("demo")}
              className="border border-white/10 bg-foreground text-background shadow-[0_6px_24px_-8px_hsl(0_0%_0%/0.65),0_0_0_1px_hsl(0_0%_100%/0.06)] hover:bg-foreground/92"
            >
              {t("navTryDemo")}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden px-5 pt-14 sm:px-8 sm:pt-16">
        <HeroBackdrop />
        <div className="relative z-10 mx-auto w-full max-w-[40rem] animate-fade-up text-center md:max-w-[46rem]">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[hsl(0_0%_5%/0.85)] px-4 py-1.5 text-xs font-medium text-[hsl(0_0%_88%)] shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.05)] backdrop-blur-md md:mb-9">
            <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.65)]" />
            {t("heroBadge")}
          </div>
          <h1 className="hero-headline text-[2.7rem] leading-[1.05] sm:text-6xl sm:leading-[1.04] md:text-7xl md:leading-[1.03] lg:text-[5rem] lg:leading-[1.02]">
            {t("heroTitle1")}
            <br />
            <em>{t("heroTitle2")}</em>
          </h1>
          <p className="mx-auto mt-8 max-w-lg text-[0.97rem] leading-relaxed text-muted-foreground sm:mt-9 sm:max-w-xl sm:text-[1.05rem] sm:leading-relaxed">
            {t("heroLead")}
          </p>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:mt-12 sm:flex-row sm:items-center sm:justify-center sm:gap-3">
            <Button
              size="lg"
              onClick={() => scrollTo("demo")}
              className="group h-12 min-w-[11.5rem] border border-white/12 bg-foreground px-7 text-[15px] font-medium text-[hsl(0_0%_5%)] shadow-[0_1px_0_0_hsl(0_0%_100%/0.2),0_20px_56px_-16px_hsl(0_0%_0%/0.85),0_0_0_1px_hsl(0_0%_0%/0.35)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[hsl(0_0%_97%)] hover:shadow-[0_1px_0_0_hsl(0_0%_100%/0.28),0_24px_64px_-16px_hsl(0_0%_0%/0.78)]"
            >
              {t("heroCtaPrimary")}
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() => scrollTo("how")}
              className="h-12 min-w-[11rem] border border-white/[0.11] bg-white/[0.04] px-7 text-[15px] font-medium text-[hsl(0_0%_94%)] shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.05)] backdrop-blur-sm transition-colors hover:border-white/[0.16] hover:bg-white/[0.07] hover:text-[hsl(0_0%_100%)]"
            >
              {t("heroCtaSecondary")}
            </Button>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section
        id="demo"
        ref={demoRef}
        className="relative border-t border-white/[0.06] bg-[radial-gradient(ellipse_110%_70%_at_50%_-8%,hsl(268_32%_18%/0.14),transparent_58%)] px-5 py-28 sm:px-8 md:py-36"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
          aria-hidden
        />
        <div className="mx-auto w-full max-w-6xl">
          <div className="relative mx-auto mb-14 max-w-2xl text-center md:mb-16">
            <div
              className="pointer-events-none absolute -inset-x-6 -top-8 bottom-0 -z-10 mx-auto max-w-lg rounded-[2rem] bg-gradient-to-b from-primary/[0.05] via-transparent to-transparent opacity-90 blur-2xl md:-inset-x-12"
              aria-hidden
            />
            <p className="eyebrow-strong mb-4 text-primary">{t("demoEyebrow")}</p>
            <h2 className="font-display text-[1.95rem] font-light leading-[1.14] tracking-[-0.02em] sm:text-4xl md:text-[2.5rem] md:leading-[1.1]">
              <span className="bg-gradient-to-b from-[hsl(0_0%_100%)] via-[hsl(0_0%_97%)] to-[hsl(0_0%_76%)] bg-clip-text text-transparent">
                {t("demoTitle")}
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {t("demoSubtitle")}
            </p>
          </div>

          <div className="surface-demo relative z-[1] mx-auto max-w-2xl rounded-[1.35rem] p-2 transition-shadow md:rounded-2xl md:p-2.5">
            <Textarea
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              placeholder={t("demoPlaceholder")}
              maxLength={2000}
              className="min-h-[140px] resize-none border-0 bg-transparent text-lg leading-relaxed text-foreground placeholder:text-muted-foreground/75 focus-visible:ring-0 md:text-xl"
            />
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-3 pb-0.5 pt-3">
              <span className="tabular-nums text-xs text-muted-foreground/90">{thought.length} / 2000</span>
              <Button
                onClick={handleAnalyze}
                disabled={!thought.trim() || analyzing}
                className="bg-gradient-to-r from-accent-blue to-accent-purple font-medium text-primary-foreground shadow-[0_12px_40px_-16px_hsl(var(--primary)/0.55)] transition-[opacity,transform] hover:opacity-95 hover:shadow-[0_14px_44px_-14px_hsl(var(--primary)/0.5)] active:scale-[0.99]"
              >
                <Sparkles className="h-4 w-4" />
                {analyzing ? t("analyzing") : t("analyze")}
              </Button>
            </div>
          </div>

          {/* Loading */}
          {analyzing && (
            <div className="mt-14 flex flex-col items-center gap-3.5 animate-fade-in">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-primary"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground/95">{t("analyzingSub")}</p>
            </div>
          )}

          {/* Result */}
          {analysis && (
            <div ref={resultRef} className="mt-16 space-y-12 animate-fade-up md:mt-20 md:space-y-14">
              {/* Section label */}
              <div className="mx-auto flex max-w-5xl items-center justify-between px-1 xl:max-w-6xl">
                <p className="eyebrow">{t("resultAnalysis")}</p>
                <p className="text-[11px] text-muted-foreground/80 sm:text-xs">{t("resultAi")}</p>
              </div>

              {/* Visualization — main focus */}
              <div
                className={`relative mx-auto w-full max-w-5xl overflow-hidden rounded-[1.35rem] border bg-[#050505] shadow-2xl transition-all duration-700 xl:max-w-6xl ${
                  overthink
                    ? "min-h-[min(70vh,640px)] border-destructive/40 shadow-[0_0_100px_-28px_hsl(0_70%_45%/0.22)] md:min-h-[min(74vh,720px)] lg:min-h-[min(76vh,780px)]"
                    : "min-h-[min(70vh,640px)] border-white/[0.08] shadow-[0_0_80px_-32px_hsl(var(--primary)/0.18)] md:min-h-[min(74vh,720px)] lg:min-h-[min(76vh,780px)]"
                }`}
              >
                <ParticleCanvas
                  intensity={displayIntensity}
                  calm={calm}
                  overthink={overthink}
                  hue={overthink ? 0 : hexToHue(analysis.emotion_color)}
                />

                {/* Top status bar */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
                  <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground/90 sm:text-xs">
                    <span className={`h-1.5 w-1.5 rounded-full animate-pulse-soft ${overthink ? "bg-destructive" : "bg-primary"}`} />
                    {overthink
                      ? t("vizOverthinking")
                      : calm
                        ? t("vizCalmFlow")
                        : displayIntensity > 65
                          ? t("vizHighIntensity")
                          : displayIntensity > 35
                            ? t("vizActive")
                            : t("vizSettled")}
                  </div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground/85 sm:text-xs">
                    {overthink ? t("vizSpiraling") : t("vizLive")}
                  </div>
                </div>

                {/* Center focal info */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  {calm ? (
                    <div className="flex flex-col items-center animate-fade-in">
                      <div className="relative h-44 w-44 md:h-48 md:w-48">
                        <div className="absolute inset-0 animate-breathe rounded-full bg-gradient-to-br from-accent-blue/40 to-accent-purple/40 blur-2xl" />
                        <div className="absolute inset-6 animate-breathe rounded-full border border-primary/50" style={{ animationDelay: "0.5s" }} />
                        <div className="absolute inset-12 animate-breathe rounded-full border border-primary/30" style={{ animationDelay: "1s" }} />
                      </div>
                      <p className="mt-9 text-xs font-medium tracking-[0.28em] text-muted-foreground/90 sm:text-sm sm:tracking-[0.3em]">{t("vizBreathe")}</p>
                    </div>
                  ) : (
                    <>
                      <p className="eyebrow mb-3 text-muted-foreground/85">{t("vizDominant")}</p>
                      <h3
                        className="font-display text-[2.75rem] font-light leading-none tracking-[-0.02em] sm:text-6xl md:text-7xl"
                        style={{
                          color: /^#[0-9a-fA-F]{6}$/.test(analysis.emotion_color)
                            ? analysis.emotion_color
                            : undefined,
                          textShadow: `0 0 40px ${analysis.emotion_color}66`,
                        }}
                      >
                        {analysis.emotion}
                      </h3>
                      <div className="mt-7 flex items-baseline justify-center gap-1.5 sm:mt-8">
                        <span className="font-display text-3xl font-light tabular-nums text-foreground sm:text-4xl">{displayIntensity}</span>
                        <span className="pb-0.5 text-[11px] text-muted-foreground/85 sm:text-xs">{t("vizIntensityLabel")}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Bottom intensity track */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 py-5 sm:px-8 sm:py-6">
                  <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground/85 sm:text-[11px]">
                    <span>{t("vizCalm")}</span>
                    <span>{t("vizActiveBar")}</span>
                    <span>{t("vizCharged")}</span>
                  </div>
                  <div className="mt-2.5 h-0.5 w-full overflow-hidden rounded-full bg-border/80">
                    <div
                      className="h-full bg-gradient-to-r from-accent-blue via-primary to-accent-purple transition-all duration-700"
                      style={{ width: `${displayIntensity}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Detail panels below visualization */}
              <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2 md:gap-6 xl:max-w-6xl">
                <EmotionPanel emotion={analysis.emotion} color={analysis.emotion_color} t={t} />
                <IntensityPanel intensity={displayIntensity} t={t} />
              </div>

              {/* Cognitive pattern */}
              <PatternPanel
                pattern={analysis.pattern}
                explanation={analysis.pattern_explanation}
                distortions={analysis.distortions}
                t={t}
              />

              {/* Reframe */}
              <div className="surface mx-auto max-w-5xl rounded-2xl p-8 md:p-11 xl:max-w-6xl">
                <p className="eyebrow mb-4">{t("reframeEyebrow")}</p>
                <p className="font-display text-[1.4rem] font-light leading-snug text-gradient sm:text-2xl md:text-[1.75rem] md:leading-snug">
                  "{analysis.reframe}"
                </p>
                <div className="mt-7 flex items-start gap-3.5 rounded-xl border border-white/[0.07] bg-[hsl(0_0%_5%/0.9)] p-5 shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.04)]">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground/90">{t("reframeNext")}</p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/95">{analysis.reframe_action}</p>
                  </div>
                </div>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Button
                    onClick={() => {
                      setCalm((c) => !c);
                      if (!calm) setOverthink(false);
                    }}
                    variant={calm ? "secondary" : "default"}
                    className={calm ? "" : "bg-foreground text-background hover:bg-foreground/90"}
                  >
                    <Wind className="h-4 w-4" />
                    {calm ? t("btnCalmExit") : t("btnCalm")}
                  </Button>
                  <Button
                    onClick={() => {
                      setOverthink((o) => !o);
                      if (!overthink) setCalm(false);
                    }}
                    variant={overthink ? "secondary" : "outline"}
                    className={
                      overthink
                        ? "border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20"
                        : "border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    }
                  >
                    <Zap className="h-4 w-4" />
                    {overthink ? t("btnOverthinkExit") : t("btnOverthink")}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setAnalysis(null);
                      setThought("");
                      setCalm(false);
                      setOverthink(false);
                      scrollTo("demo");
                    }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {t("btnAnother")}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-white/[0.06] px-5 py-28 sm:px-8 md:py-36">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 max-w-xl md:mb-16">
            <p className="eyebrow mb-3">{t("howEyebrow")}</p>
            <h2 className="font-display text-[1.85rem] font-light leading-[1.14] tracking-tight text-gradient sm:text-4xl md:text-[2.35rem] md:leading-[1.1]">
              {t("howTitle1")}
              <br />
              {t("howTitle2")}
            </h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-border/90 bg-border md:grid-cols-2">
            {[
              { n: "01", title: t("how01t"), d: t("how01d") },
              { n: "02", title: t("how02t"), d: t("how02d") },
              { n: "03", title: t("how03t"), d: t("how03d") },
              { n: "04", title: t("how04t"), d: t("how04d") },
            ].map((s) => (
              <div key={s.n} className="bg-background p-8 md:p-11">
                <div className="mb-5 text-xs font-semibold tracking-[0.2em] text-primary">{s.n}</div>
                <h3 className="mb-2.5 text-lg font-medium tracking-tight text-foreground md:text-xl">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground/95">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why it matters */}
      <section id="why" className="border-t border-white/[0.06] px-5 py-28 sm:px-8 md:py-36">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow mb-3">{t("whyEyebrow")}</p>
          <h2 className="font-display text-[1.85rem] font-light leading-[1.18] tracking-tight text-gradient sm:text-4xl md:text-[2.35rem] md:leading-[1.12]">
            {t("whyTitle")}
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground/95 sm:mt-8 md:text-lg md:leading-relaxed">
            {t("whyLead")}
          </p>
          <div className="mt-14 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border/90 bg-border">
            {[
              { v: t("stat1v"), l: t("stat1l") },
              { v: t("stat2v"), l: t("stat2l") },
              { v: t("stat3v"), l: t("stat3l") },
            ].map((s) => (
              <div key={s.l} className="bg-background px-3 py-7 sm:p-8">
                <div className="font-display text-2xl font-light leading-none text-gradient sm:text-3xl">{s.v}</div>
                <div className="mt-2 text-[11px] leading-snug text-muted-foreground/90 sm:text-xs">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative border-t border-white/[0.06] px-5 py-28 sm:px-8 md:py-36">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(70vw,420px)] w-[min(92vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-primary/[0.07] to-accent-blue/[0.05] blur-[130px]" />
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-[2.35rem] font-light leading-[1.08] tracking-tight text-gradient sm:text-5xl md:text-6xl">
            {t("ctaTitle1")}
            <br />
            <em className="italic">{t("ctaTitle2")}</em>
          </h2>
          <p className="mx-auto mt-7 max-w-md text-[0.95rem] leading-relaxed text-muted-foreground/95 sm:text-base">
            {t("ctaLead")}
          </p>
          <Button
            size="lg"
            onClick={() => scrollTo("demo")}
            className="group mt-11 h-12 border border-white/12 bg-foreground px-7 text-[hsl(0_0%_5%)] shadow-[0_1px_0_0_hsl(0_0%_100%/0.18),0_18px_48px_-14px_hsl(0_0%_0%/0.75)] hover:bg-foreground/93"
          >
            {t("ctaButton")}
            <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] px-5 py-12 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-center text-[11px] leading-relaxed text-muted-foreground/90 sm:flex-row sm:text-left sm:text-xs">
          <p>
            © {new Date().getFullYear()} MindMirror. {t("footerDisclaimer")}
          </p>
          <p>{t("footerTagline")}</p>
        </div>
      </footer>
      </div>
    </div>
  );
};

/* ---------- Helpers ---------- */

const hexToHue = (hex: string): number => {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return 252;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 252;
  let h = 0;
  switch (max) {
    case r: h = ((g - b) / d) % 6; break;
    case g: h = (b - r) / d + 2; break;
    case b: h = (r - g) / d + 4; break;
  }
  h = Math.round(h * 60);
  return h < 0 ? h + 360 : h;
};

/* ---------- Sub-components ---------- */

const EmotionPanel = ({
  emotion,
  color,
  t,
}: {
  emotion: string;
  color: string;
  t: (key: string) => string;}) => {
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#8b5cf6";
  return (
    <div className="surface relative overflow-hidden rounded-2xl p-7 md:p-8">
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
        style={{ backgroundColor: safeColor }}
      />
      <div className="eyebrow mb-5 flex items-center gap-2">
        <Brain className="h-3.5 w-3.5 opacity-80" />
        {t("panelEmotion")}
      </div>
      <div className="flex items-center gap-5">
        <div className="relative shrink-0">
          <div
            className="h-16 w-16 rounded-full"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${safeColor}, ${safeColor}80 60%, transparent 100%)`,
              boxShadow: `0 0 32px ${safeColor}66`,
            }}
          />
          <div
            className="absolute inset-0 rounded-full border animate-pulse-soft"
            style={{ borderColor: `${safeColor}80` }}
          />
        </div>
        <div className="min-w-0">
          <div className="font-display text-[1.65rem] font-light leading-tight tracking-tight md:text-3xl">{emotion}</div>
          <div className="mt-1.5 text-xs text-muted-foreground/90">{t("panelEmotionSub")}</div>
        </div>
      </div>
    </div>
  );
};

const IntensityPanel = () => {
  return null;
};

const PatternPanel = ({
  pattern,
  explanation,
  distortions,
  t,
}: {
  pattern: string;
  explanation: string;
  distortions: string[];
  t: (key: string) => string;}) => (
  <div className="surface rounded-2xl p-7 md:p-10">
    <div className="eyebrow mb-6 flex items-center gap-2">
      <AlertCircle className="h-3.5 w-3.5 opacity-80" />
      {t("patternEyebrow")}
    </div>
    <div className="grid gap-10 md:grid-cols-[1fr,1.35fr] md:gap-12">
      <div>
        <div className="font-display text-[1.35rem] font-light leading-snug tracking-tight text-foreground sm:text-2xl md:text-[1.65rem]">
          {pattern}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground/95">{explanation}</p>
      </div>
      <div className="border-t border-white/[0.08] pt-8 md:border-l md:border-t-0 md:pl-11 md:pt-0">
        <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground/90">{t("patternSignals")}</p>
        <ul className="space-y-3">
          {distortions.map((d, i) => (
            <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-foreground/92">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary/90" />
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

export default Index;
