/**
 * Client-side demo analysis (no network). Heuristic mood / tone detection only.
 */

import type { Locale } from "@/i18n/strings";

export type Analysis = {
  intensity: number;
  emotion: string;
  emotion_color: string;
  pattern: string;
  pattern_explanation: string;
  distortions: string[];
  reframe: string;
  reframe_action: string;
};

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function countHits(text: string, patterns: RegExp[]): number {
  let n = 0;
  for (const re of patterns) {
    const m = text.match(re);
    if (m) n += m.length;
  }
  return n;
}

export type EmotionId =
  | "joyful"
  | "excited"
  | "proud"
  | "relieved"
  | "grateful"
  | "anxious"
  | "uncertain"
  | "overwhelmed"
  | "reflective"
  | "frustrated"
  | "heavyHearted";

const EMOTION_LABEL: Record<Locale, Record<EmotionId, string>> = {
  en: {
    joyful: "Joyful",
    excited: "Excited",
    proud: "Proud",
    relieved: "Relieved",
    grateful: "Grateful",
    anxious: "Anxious",
    uncertain: "Uncertain",
    overwhelmed: "Overwhelmed",
    reflective: "Reflective",
    frustrated: "Frustrated",
    heavyHearted: "Heavy-hearted",
  },
  tr: {
    joyful: "Neşeli",
    excited: "Heyecanlı",
    proud: "Gurur duyulan",
    relieved: "Rahatlamış",
    grateful: "Minnettar",
    anxious: "Endişeli",
    uncertain: "Belirsiz",
    overwhelmed: "Bunalmış",
    reflective: "Düşünsel",
    frustrated: "Hüsranlı",
    heavyHearted: "Ağır kalpli",
  },
};

type EmotionResult = { id: EmotionId; color: string; baseIntensity: [number, number] };

const EMOTION_PRESETS: Record<string, Omit<EmotionResult, "id"> & { id: EmotionId }> = {
  joyful: { id: "joyful", color: "#fbbf24", baseIntensity: [30, 48] },
  excited: { id: "excited", color: "#38bdf8", baseIntensity: [52, 72] },
  proud: { id: "proud", color: "#a78bfa", baseIntensity: [48, 66] },
  relieved: { id: "relieved", color: "#34d399", baseIntensity: [22, 40] },
  grateful: { id: "grateful", color: "#4ade80", baseIntensity: [26, 44] },
  anxious: { id: "anxious", color: "#a855f7", baseIntensity: [58, 82] },
  uncertain: { id: "uncertain", color: "#94a3b8", baseIntensity: [42, 62] },
  overwhelmed: { id: "overwhelmed", color: "#f97316", baseIntensity: [70, 90] },
  reflective: { id: "reflective", color: "#94a3b8", baseIntensity: [34, 56] },
  frustrated: { id: "frustrated", color: "#ef4444", baseIntensity: [55, 80] },
};

const RE_OVERWHELM = [
  /\boverthink(?:ing|s)?\b/gi,
  /\boverthinking\b/gi,
  /\bspiral(?:ing|ed)?\b/gi,
  /\bruminat(?:e|ing|ion)?\b/gi,
  /\bcan't\s+stop\s+thinking/gi,
  /\bloops?\s+in\s+my\s+head/gi,
  /\bstuck\s+in\s+my\s+head/gi,
  /\bgoing\s+in\s+circles\b/gi,
];

const RE_STRESSED = [/\bstressed\b/gi, /\bstress(?:ful|ing|or)?\b/gi, /\bpressure\b/gi, /\bburnout\b/gi];

const RE_CONFUSED = [/\bconfused\b/gi, /\bconfusion\b/gi, /\bunsure\b/gi, /\bdon'?t\s+know\s+what\b/gi];

const RE_HAPPY_WORD = [/\bhappy\b/gi, /\bhappiness\b/gi, /\bso\s+happy\b/gi];

const RE_POSITIVE = [
  /\bexcited\b/gi,
  /\bthrilled\b/gi,
  /\belated\b/gi,
  /\bproud\b/gi,
  /\bgrateful\b/gi,
  /\bthankful\b/gi,
  /\brelieved\b/gi,
  /\brelief\b/gi,
  /\bjoy(ful|ous)?\b/gi,
  /\bloving\b/gi,
  /\bwonderful\b/gi,
  /\bamazing\b/gi,
  /\bgreat\s+news\b/gi,
  /\bcelebrat/gi,
  /\bwent\s+well\b/gi,
  /\bfeels?\s+good\b/gi,
];

const RE_NEGATIVE_STRESS = [
  /\bscared\b/gi,
  /\bafraid\b/gi,
  /\bworr(y|ied|ying)\b/gi,
  /\banxious\b/gi,
  /\bnervous\b/gi,
  /\bpanic\b/gi,
  /\bterrified\b/gi,
  /\bdread\b/gi,
];

const RE_SAD = [/\bsad\b/gi, /\bgrief\b/gi, /\blonely\b/gi, /\bmiss\s+(him|her|them)\b/gi, /\bheartbroken\b/gi];

const RE_ANGRY = [/\bangry\b/gi, /\bfurious\b/gi, /\brage\b/gi, /\bunfair\b/gi, /\bfrustrated\b/gi];

const RE_CALM_PEACEFUL = [
  /\bcalm\b/gi,
  /\bpeaceful\b/gi,
  /\bat\s+ease\b/gi,
  /\bokay\s+with\b/gi,
  /\bfine\s+with\b/gi,
];

type PatternId =
  | "balanced"
  | "catastrophizing"
  | "mentalFilter"
  | "emotionalReasoning"
  | "shoulds"
  | "mindReading"
  | "allOrNothing";

const PATTERN_COPY: Record<
  Locale,
  Record<PatternId, { pattern: string; explanation: string }>
> = {
  en: {
    balanced: {
      pattern: "Balanced perspective",
      explanation:
        "You are naming what is going well without forcing a sharp edge into the story — that keeps the thought proportionate.",
    },
    catastrophizing: {
      pattern: "Catastrophizing",
      explanation:
        "The mind sketches a worst-case chain and treats it as likely, even when evidence is thin.",
    },
    mentalFilter: {
      pattern: "Mental filter",
      explanation: "One difficult detail colors the whole story.",
    },
    emotionalReasoning: {
      pattern: "Emotional reasoning",
      explanation: "Because it feels true, it is taken as true — feelings treated like facts.",
    },
    shoulds: {
      pattern: "Should statements",
      explanation: "Rigid rules about how you or the world must behave.",
    },
    mindReading: {
      pattern: "Mind reading",
      explanation: "Assuming you know what others think or intend without checking.",
    },
    allOrNothing: {
      pattern: "All-or-nothing",
      explanation: "Splitting outcomes into perfect vs failed, leaving little room for nuance.",
    },
  },
  tr: {
    balanced: {
      pattern: "Dengeli bakış",
      explanation:
        "Giden iyi giden şeyleri adlandırıyorsun; hikâyeye gereksiz sert bir keskinlik eklemiyorsun — düşünce orantılı kalıyor.",
    },
    catastrophizing: {
      pattern: "Felaket senaryosu",
      explanation:
        "Zihin en kötü zinciri çiziyor ve bunu olası sanıyor; kanıt zayıf olsa bile.",
    },
    mentalFilter: {
      pattern: "Zihinsel suzgec",
      explanation: "Tek zor bir ayrıntı tüm hikâyeyi boyuyor.",
    },
    emotionalReasoning: {
      pattern: "Duygusal akıl yürütme",
      explanation: "Doğru hissedildiği için doğru sanılıyor — duygular gerçekmiş gibi.",
    },
    shoulds: {
      pattern: "Zorunluluk cümleleri",
      explanation: "Senin veya dünyanın nasıl olması gerektiğine dair katı kurallar.",
    },
    mindReading: {
      pattern: "Zihin okuma",
      explanation: "Kontrol etmeden başkalarının ne düşündüğünü bildiğini varsaymak.",
    },
    allOrNothing: {
      pattern: "Ya hep ya hiç",
      explanation: "Sonuçları kusursuz ya da başarısız diye ikiye ayırmak; ara ton yok.",
    },
  },
};

const DISTORTIONS: Record<Locale, { positive: string[]; distress: string[]; uncertain: string[] }> = {
  en: {
    positive: [
      "High standards showing up even in good moments",
      "Temptation to downplay the win with a quick 'but'",
      "Future planning sneaking in before you sit with the feeling",
    ],
    distress: [
      "Urgency without a real deadline",
      "Treating a feeling as proof",
      "Zooming to the worst plausible outcome",
      'Absolute language ("always", "never")',
    ],
    uncertain: [
      "Ambiguity treated like a personal failure",
      "Needing full clarity before any small step",
      "Discounting what you already partially know",
    ],
  },
  tr: {
    positive: [
      "İyi anlarda bile yüksek standartların devreye girmesi",
      "Zaferi küçümsemek için ardından hızlıca bir “ama” ekleme eğilimi",
      "Duygunun içinde durmadan sonraki planların devreye sızması",
    ],
    distress: [
      "Gerçek bir son tarih olmadan tetiklenen aciliyet",
      "Bir duyguyu kanıt gibi kullanmak",
      "En kötü olası sonuca tek adımda sıçramak",
      "Mutlak dil (“hep”, “hiç”)",
    ],
    uncertain: [
      "Belirsizliği kişisel başarısızlık gibi görme",
      "En küçük adımı bile tam netlik olmadan atamama",
      "Zaten kısmen bildiğin şeyi küçümseme",
    ],
  },
};

const REFRAMES: Record<
  Locale,
  Record<"positive" | "distress" | "neutral", { reframe: string; reframe_action: string }>
> = {
  en: {
    positive: {
      reframe:
        "This feeling counts as data too — let it occupy the full sentence before you plan the next one.",
      reframe_action:
        'Write one line that names only what felt good, with no "but" or "however" after it.',
    },
    distress: {
      reframe:
        "Intensity is loud, not necessarily accurate — one verifiable fact is enough to widen the frame.",
      reframe_action: "Name one thing that is true right now that does not depend on a prediction.",
    },
    neutral: {
      reframe: "You do not need the full map — a single honest inch of ground is enough to stand on.",
      reframe_action:
        'Finish: "The smallest next question I can ask myself is…" in one short phrase.',
    },
  },
  tr: {
    positive: {
      reframe:
        "Bu duygu da veri sayılır — bir sonrakini planlamadan önce tüm cümleye yer aç.",
      reframe_action:
        "Yalnızca iyi hissettirene dair tek satır yaz; ardına “ama” veya “ancak” ekleme.",
    },
    distress: {
      reframe:
        "Yoğunluk sesi yüksek çıkar, yanıltıcı olabilir — çerçeveyi açmak için tek doğrulanabilir gerçek yeter.",
      reframe_action:
        "Şu anda, bir tahmine bağlı olmadan doğru olan tek şeyi söyle.",
    },
    neutral: {
      reframe: "Tüm haritaya ihtiyacın yok — üzerinde durmak için dürüst bir karışımlık yeter.",
      reframe_action:
        'Şunu tek kısa cümlede bitir: “Kendime sorabileceğim en küçük soru…”',
    },
  },
};

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function classifyThought(raw: string): EmotionResult & { tone: "positive" | "mixed" | "distress" | "neutral" } {
  const t = raw.toLowerCase();
  const seed = hashString(raw);

  const ov = countHits(t, RE_OVERWHELM);
  const st = countHits(t, RE_STRESSED);
  const cf = countHits(t, RE_CONFUSED);
  const hp = countHits(t, RE_HAPPY_WORD);
  const pos = countHits(t, RE_POSITIVE);
  const neg = countHits(t, RE_NEGATIVE_STRESS);
  const sad = countHits(t, RE_SAD);
  const angry = countHits(t, RE_ANGRY);
  const calm = countHits(t, RE_CALM_PEACEFUL);

  if (/\bhappy\b/.test(t) && ov === 0 && neg === 0 && sad === 0) {
    const e = EMOTION_PRESETS.joyful;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
  }
  if (/\bstressed\b/.test(t) || (st >= 1 && ov < 2)) {
    const e = EMOTION_PRESETS.anxious;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "distress" };
  }
  if ((/\bconfused\b/.test(t) || cf >= 1) && hp === 0) {
    const e = EMOTION_PRESETS.uncertain;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: uncertainTone(neg, pos) };
  }
  if (ov >= 1 || /\boverthink/.test(t)) {
    const e = EMOTION_PRESETS.overwhelmed;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "distress" };
  }

  if (pos >= 2 && neg === 0 && sad === 0 && ov === 0) {
    if (/\bexcited|\belated|\bthrilled\b/.test(t)) {
      const e = EMOTION_PRESETS.excited;
      return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
    }
    if (/\bproud\b/.test(t)) {
      const e = EMOTION_PRESETS.proud;
      return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
    }
    if (/\brelieved\b|\brelief\b/.test(t)) {
      const e = EMOTION_PRESETS.relieved;
      return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
    }
    if (/\bgrateful\b|\bthankful\b/.test(t)) {
      const e = EMOTION_PRESETS.grateful;
      return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
    }
    const e = EMOTION_PRESETS.joyful;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
  }

  if (hp >= 1 && neg === 0 && sad === 0) {
    const e = EMOTION_PRESETS.joyful;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
  }

  if (pos >= 1 && neg === 0 && sad === 0 && calm >= 1) {
    const e = EMOTION_PRESETS.relieved;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "positive" };
  }

  if (neg >= 1 || sad >= 1) {
    if (sad >= 1 && angry === 0) {
      return { id: "heavyHearted", color: "#6366f1", baseIntensity: [55, 78], tone: "distress" };
    }
    if (angry >= 1) {
      const e = EMOTION_PRESETS.frustrated;
      return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "distress" };
    }
    const e = EMOTION_PRESETS.anxious;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "distress" };
  }

  if (/\bunsure\b|\blost\b/.test(t) && !/\bhappy\b/.test(t)) {
    const e = EMOTION_PRESETS.uncertain;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: mixedOrNeutral(neg, pos) };
  }

  const words = raw.trim().split(/\s+/).filter(Boolean).length;
  if (words < 8) {
    const e = EMOTION_PRESETS.reflective;
    return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: "neutral" };
  }

  const e = EMOTION_PRESETS.reflective;
  return { id: e.id, color: e.color, baseIntensity: e.baseIntensity, tone: seed % 5 === 0 ? "neutral" : "mixed" };
}

function uncertainTone(neg: number, pos: number): "positive" | "mixed" | "distress" | "neutral" {
  if (neg > pos) return "distress";
  if (pos > neg) return "mixed";
  return "neutral";
}

function mixedOrNeutral(neg: number, pos: number): "positive" | "mixed" | "distress" | "neutral" {
  if (neg > 0) return "distress";
  if (pos > 0) return "mixed";
  return "neutral";
}

function buildIntensity(
  text: string,
  base: [number, number],
  tone: "positive" | "mixed" | "distress" | "neutral",
): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const t = text.toLowerCase();
  const seed = hashString(text);

  const [lo, hi] = base;
  const span = Math.max(1, hi - lo);
  const frac = ((seed % 997) / 997 + ((words * 0.02) % 1)) / 2;
  let v = lo + frac * span + Math.min(12, Math.floor(words / 14));

  if (/\b(never|always|can't|cannot|catastrophe|terrified|panic|spiral)\b/i.test(t) && tone !== "positive") {
    v += 14;
  }
  if (tone === "positive" && /\bexcited|thrilled|elated|proud|celebrat/i.test(t)) {
    v += 8;
  }
  if (tone === "positive" && /\bcalm|peaceful|relief\b|grateful|quiet\b/i.test(t)) {
    v -= 10;
  }

  return clamp(Math.round(v), 12, 94);
}

function patternFor(tone: "positive" | "mixed" | "distress" | "neutral", emotionId: EmotionId, seed: number): PatternId {
  if (
    tone === "positive" ||
    ["joyful", "grateful", "relieved", "excited", "proud"].includes(emotionId)
  ) {
    return "balanced";
  }
  if (emotionId === "uncertain") {
    return pick(["mentalFilter", "emotionalReasoning"] as PatternId[], seed);
  }
  if (emotionId === "overwhelmed" || emotionId === "anxious") {
    return pick(["catastrophizing", "allOrNothing", "shoulds"] as PatternId[], seed + 3);
  }
  if (emotionId === "frustrated") {
    return pick(["shoulds", "mindReading"] as PatternId[], seed + 7);
  }
  return pick(["mentalFilter", "balanced"] as PatternId[], seed + 11);
}

function distortionsFor(
  tone: "positive" | "mixed" | "distress" | "neutral",
  seed: number,
  locale: Locale,
): string[] {
  const bank =
    tone === "positive" || tone === "mixed"
      ? DISTORTIONS[locale].positive
      : tone === "distress"
        ? DISTORTIONS[locale].distress
        : DISTORTIONS[locale].uncertain;
  const out = [pick(bank, seed), pick(bank, seed + 2), pick(bank, seed + 5)];
  return out.filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
}

function reframesFor(
  tone: "positive" | "mixed" | "distress" | "neutral",
  locale: Locale,
): { reframe: string; reframe_action: string } {
  if (tone === "positive") return REFRAMES[locale].positive;
  if (tone === "distress") return REFRAMES[locale].distress;
  return REFRAMES[locale].neutral;
}

export async function analyzeThought(text: string, locale: Locale = "en"): Promise<Analysis> {
  await delay(900 + (hashString(text.slice(0, 40)) % 500));

  const trimmed = text.trim();
  const seed = hashString(trimmed);
  const { id: emotionId, color, baseIntensity, tone } = classifyThought(trimmed);
  const intensity = buildIntensity(trimmed, baseIntensity, tone);
  const patternId = patternFor(tone, emotionId, seed);
  const pat = PATTERN_COPY[locale][patternId];
  const { reframe, reframe_action } = reframesFor(tone, locale);

  return {
    intensity,
    emotion: EMOTION_LABEL[locale][emotionId],
    emotion_color: color,
    pattern: pat.pattern,
    pattern_explanation: pat.explanation,
    distortions: distortionsFor(tone, seed, locale),
    reframe,
    reframe_action,
  };
}
