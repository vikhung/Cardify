"use client";

interface Props {
  text: string;
  language: string;
  size?: "sm" | "md";
}

export default function PronunciationButton({
  text,
  language,
  size = "md",
}: Props) {
  function speak() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "JA" ? "ja-JP" : "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      onClick={speak}
      title="播放發音"
      className={`${
        size === "sm" ? "text-base p-1" : "text-xl p-2"
      } text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20`}
    >
      🔊
    </button>
  );
}
