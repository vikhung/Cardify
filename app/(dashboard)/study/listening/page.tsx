"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useSessionStore, type StudyCard } from "@/store/sessionStore";
import { normalizeAnswer, levenshtein } from "@/lib/utils";

export default function ListeningPage() {
  const router = useRouter();
  const { sessionId, cards, currentIndex, setSession, nextCard, recordResult, reset } = useSessionStore();
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const card: StudyCard | undefined = cards[currentIndex];
  const isLast = currentIndex >= cards.length - 1;
  const progress = cards.length > 0 ? Math.round((currentIndex / cards.length) * 100) : 0;

  const speak = useCallback((text: string, lang: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "JA" ? "ja-JP" : "en-US";
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const [sessionRes, cardsRes] = await Promise.all([
          fetch("/api/study/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "LISTENING", language: "EN" }),
          }),
          fetch("/api/study/session"),
        ]);
        const sessionData = await sessionRes.json();
        const cardsData = await cardsRes.json();
        if (cardsData.cards.length === 0) { router.push("/study"); return; }
        setSession(sessionData.id, cardsData.cards, "LISTENING", "EN");
        setTimeout(() => speak(cardsData.cards[0].term, cardsData.cards[0].language), 300);
      } finally {
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 400);
      }
    }
    reset();
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loading && card) {
      speak(card.term, card.language);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [currentIndex, loading, card, speak]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!card || !sessionId || submitting || result) return;
    setSubmitting(true);

    const dist = levenshtein(normalizeAnswer(input), normalizeAnswer(card.term));
    const correct = dist <= 1;
    const rating = dist === 0 ? "GOOD" : dist === 1 ? "HARD" : "AGAIN";
    setResult(correct ? "correct" : "wrong");

    try {
      const res = await fetch("/api/study/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userVocabId: card.userVocabId, rating }),
      });
      const data = await res.json();
      if (res.ok) recordResult(correct, data.xpEarned, data.unlockedAchievements ?? []);
    } finally {
      setSubmitting(false);
    }

    setTimeout(() => {
      setResult(null);
      setInput("");
      if (isLast) {
        fetch(`/api/study/session/${sessionId}/complete`, { method: "POST" }).catch(() => {});
        router.push("/study/summary");
      } else { nextCard(); }
    }, 1800);
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">載入中...</div>;
  if (!card) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>{currentIndex}/{cards.length} 題</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-yellow-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center shadow-sm">
        <p className="text-slate-500 dark:text-slate-400 mb-6">聽聲音，打出這個單字</p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => speak(card.term, card.language)}
            className="text-5xl hover:scale-110 transition-transform"
            title="播放聲音"
          >
            🔊
          </button>
          <button
            onClick={() => speak(card.term, card.language)}
            className="text-2xl text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
            title="重播"
          >
            🔁
          </button>
        </div>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-4">
          語言：{card.language === "JA" ? "日文" : "英文"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!!result}
          placeholder="輸入你聽到的單字..."
          className="w-full px-4 py-4 text-xl rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-yellow-500"
        />
        {result && (
          <div className={`text-center font-semibold ${result === "correct" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
            {result === "correct" ? "✅ 正確！" : `❌ 答錯，正確答案：${card.term}`}
          </div>
        )}
        {!result && (
          <button type="submit" disabled={!input || submitting}
            className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
            確認
          </button>
        )}
      </form>
    </div>
  );
}
