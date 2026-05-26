"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useSessionStore, type StudyCard } from "@/store/sessionStore";
import { normalizeAnswer, levenshtein } from "@/lib/utils";

export default function TypingPage() {
  const router = useRouter();
  const { sessionId, cards, currentIndex, setSession, nextCard, recordResult, reset } = useSessionStore();
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"correct" | "hard" | "wrong" | "">("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const card: StudyCard | undefined = cards[currentIndex];
  const isLast = currentIndex >= cards.length - 1;
  const progress = cards.length > 0 ? Math.round((currentIndex / cards.length) * 100) : 0;

  useEffect(() => {
    async function init() {
      try {
        const [sessionRes, cardsRes] = await Promise.all([
          fetch("/api/study/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "TYPING", language: "EN" }),
          }),
          fetch("/api/study/session"),
        ]);
        const sessionData = await sessionRes.json();
        const cardsData = await cardsRes.json();
        if (cardsData.cards.length === 0) {
          toast("沒有待複習卡片", { icon: "😴" });
          router.push("/study");
          return;
        }
        setSession(sessionData.id, cardsData.cards, "TYPING", "EN");
      } finally {
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
    reset();
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!card || !sessionId || submitting || result !== "") return;
    setSubmitting(true);

    const normalized = normalizeAnswer(input);
    const target = normalizeAnswer(card.term);
    const dist = levenshtein(normalized, target);

    let rating: "AGAIN" | "HARD" | "GOOD";
    let resultLabel: "correct" | "hard" | "wrong";

    if (normalized === target) {
      rating = "GOOD";
      resultLabel = "correct";
    } else if (dist <= 1) {
      rating = "HARD";
      resultLabel = "hard";
    } else {
      rating = "AGAIN";
      resultLabel = "wrong";
    }

    setResult(resultLabel);

    try {
      const res = await fetch("/api/study/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userVocabId: card.userVocabId, rating }),
      });
      const data = await res.json();
      if (res.ok) recordResult(rating !== "AGAIN", data.xpEarned, data.unlockedAchievements ?? []);
    } finally {
      setSubmitting(false);
    }

    setTimeout(() => {
      setResult("");
      setInput("");
      if (isLast) {
        fetch(`/api/study/session/${sessionId}/complete`, { method: "POST" }).catch(() => {});
        router.push("/study/summary");
      } else {
        nextCard();
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }, 1500);
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">載入中...</div>;
  if (!card) return null;

  const resultColors = {
    correct: "text-green-600 dark:text-green-400",
    hard: "text-yellow-600 dark:text-yellow-400",
    wrong: "text-red-600 dark:text-red-400",
  };
  const resultLabels = { correct: "✅ 正確！", hard: "⚠️ 接近了（微拼錯）", wrong: "❌ 答錯" };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>{currentIndex}/{cards.length} 題</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-purple-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">請打出以下定義的單字：</p>
        <p className="text-lg text-slate-800 dark:text-slate-100 font-medium">{card.definition}</p>
        {card.examples[0] && (
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-3 italic">
            例：{card.examples[0].sentence.replace(new RegExp(card.term, "gi"), "_____")}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={result !== ""}
          placeholder={card.language === "JA" ? "輸入日文單字..." : "Type the word..."}
          className="w-full px-4 py-4 text-xl rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        {result !== "" && (
          <div className={`text-center font-semibold ${resultColors[result]}`}>
            {resultLabels[result]}
            {result !== "correct" && (
              <span className="block text-slate-500 dark:text-slate-400 font-normal text-sm mt-1">
                正確答案：{card.term}
              </span>
            )}
          </div>
        )}
        {result === "" && (
          <button
            type="submit"
            disabled={!input || submitting}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
          >
            送出答案
          </button>
        )}
      </form>
    </div>
  );
}
