"use client";

// Priority voice names for each language (better voices first)
const JA_VOICE_KEYWORDS = [
  "Google 日本語", "Google Japanese",
  "Microsoft Nanami", "Microsoft Keita", "Microsoft Haruka",
  "Kyoko", "Otoya", "O-ren",
];
const EN_VOICE_KEYWORDS = [
  "Google US English", "Google UK English",
  "Microsoft Aria", "Microsoft Jenny", "Microsoft Guy",
  "Samantha", "Alex",
];

let _voiceCache: SpeechSynthesisVoice[] | null = null;

function getVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      _voiceCache = voices;
      resolve(voices);
      return;
    }
    // Voices not loaded yet — wait for event
    const handler = () => {
      const v = window.speechSynthesis.getVoices();
      _voiceCache = v;
      resolve(v);
      window.speechSynthesis.removeEventListener("voiceschanged", handler);
    };
    window.speechSynthesis.addEventListener("voiceschanged", handler);
    // Fallback timeout
    setTimeout(() => resolve(_voiceCache ?? window.speechSynthesis.getVoices()), 500);
  });
}

function pickBestVoice(voices: SpeechSynthesisVoice[], lang: "ja-JP" | "en-US"): SpeechSynthesisVoice | null {
  const keywords = lang === "ja-JP" ? JA_VOICE_KEYWORDS : EN_VOICE_KEYWORDS;
  const langPrefix = lang.slice(0, 2);

  for (const kw of keywords) {
    const found = voices.find(
      (v) => v.name.toLowerCase().includes(kw.toLowerCase()) && v.lang.startsWith(langPrefix)
    );
    if (found) return found;
  }

  // Prefer online/neural voices
  const onlineVoice = voices.find((v) => v.lang === lang && v.name.toLowerCase().includes("online"));
  if (onlineVoice) return onlineVoice;

  return voices.find((v) => v.lang === lang) ?? voices.find((v) => v.lang.startsWith(langPrefix)) ?? null;
}

export interface SpeakOptions {
  lang?: "ja-JP" | "en-US";
  rate?: number;   // 0.5 – 2.0
  pitch?: number;  // 0.0 – 2.0
}

export async function speak(text: string, options: SpeakOptions = {}): Promise<void> {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();

  const lang = options.lang ?? "ja-JP";
  const voices = await getVoices();
  const voice = pickBestVoice(voices, lang);

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = options.rate ?? 0.88;
  utter.pitch = options.pitch ?? 1.05;
  if (voice) utter.voice = voice;

  window.speechSynthesis.speak(utter);
}

export function cancel() {
  if (typeof window !== "undefined") window.speechSynthesis.cancel();
}
