"use client";

import { speak } from "@/lib/tts";

interface Props {
  text: string;
  language: string;
  size?: "sm" | "md";
  rate?: number;
}

export default function PronunciationButton({ text, language, size = "md", rate }: Props) {
  function handleClick() {
    speak(text, {
      lang: language === "JA" ? "ja-JP" : "en-US",
      rate: rate ?? 0.88,
    });
  }

  return (
    <button
      onClick={handleClick}
      title="播放發音"
      className={`${
        size === "sm" ? "text-base p-1" : "text-xl p-2"
      } text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20`}
    >
      🔊
    </button>
  );
}
