"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useSessionStore, type StudyCard } from "@/store/sessionStore";
import { normalizeAnswer, levenshtein } from "@/lib/utils";
import PronunciationButton from "@/components/pronunciation/PronunciationButton";

interface FillCard extends StudyCard {
  sentence: string;
  sentenceTranslation: string | null;
  blankedSentence: string;
}

export default function FillBlankPage() {
  const router = useRouter();
  const { sessionId, cards, currentIndex, setSession, nextCard, recordResult, reset } = useSessionStore();
  const [loading, setLoading] = useState(true);
  const [fillCards, setFillCards] = useState<FillCard[]>([]);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"correct" | "hard" | "wrong" | "">("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fillCard = fillCards[currentIndex];
  const isLast = currentIndex >= fillCards.length - 1;
  const progress = fillCards.length > 0 ? Math.round((currentIndex / fillCards.length) * 100) : 0;

  useEffect(() => {
    async function init() {
      try {
        const [sessionRes, cardsRes] = await Promise.all([
          fetch("/api/study/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "FILL_BLANK", language: "EN" }),
          }),
          fetch("/api/study/session"),
        ]);
        const sessionData = await sessionRes.json();
        const cardsData = await cardsRes.json();

        const validCards: FillCard[] = (cardsData.cards as StudyCard[])
          .filter((c) => c.examples && c.examples.length > 0)
          .map((c) => ({
            ...c,
            sentence: c.examples[0].sentence,
            sentenceTranslation: c.examples[0].translation ?? null,
            blankedSentence: c.examples[0].sentence.replace(
              new RegExp(c.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
              "_____"
            ),
          }));

        if (validCards.length === 0) {
          toast("沒有含例句的卡片可練習", { icon: "📚" });
          router.push("/study");
          return;
        }

        setSession(sessionData.id, validCards, "FILL_BLANK", "EN");
        setFillCards(validCards);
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
    if (!fillCard || !sessionId || submitting || result !== "") return;
    setSubmitting(true);

    const dist = levenshtein(normalizeAnswer(input), normalizeAnswer(fillCard.term));
    let rating: "AGAIN" | "HARD" | "GOOD";
    let resultLabel: "correct" | "hard" | "wrong";

    if (dist === 0) { rating = "GOOD"; resultLabel = "correct"; }
    else if (dist <= 1) { rating = "HARD"; resultLabel = "hard"; }
    else { rating = "AGAIN"; resultLabel = "wrong"; }

    setResult(resultLabel);

    try {
      const res = await fetch("/api/study/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userVocabId: fillCard.userVocabId, rating }),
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
    }, 1800);
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">載入中...</div>;
  if (!fillCard) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>{currentIndex}/{fillCards.length} 題</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-pink-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">填入缺少的單字：</p>
        <div className="flex items-start gap-2">
          <PronunciationButton text={fillCard.sentence} language={fillCard.language} size="sm" />
          <p className="text-xl text-slate-800 dark:text-slate-100 leading-relaxed">
            {fillCard.blankedSentence}
          </p>
        </div>
        {fillCard.sentenceTranslation && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 ml-8">
            {fillCard.sentenceTranslation}
          </p>
        )}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
          <p className="text-sm text-slate-400 dark:text-slate-500">定義：{fillCard.definition}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!!result}
          placeholder="輸入缺少的單字..."
          className="w-full px-4 py-4 text-xl rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
        {result && (
          <div className={`text-center font-semibold ${
            result === "correct" ? "text-green-600 dark:text-green-400"
            : result === "hard" ? "text-yellow-600 dark:text-yellow-400"
            : "text-red-600 dark:text-red-400"
          }`}>
            {result === "correct" ? "✅ 正確！" : result === "hard" ? "⚠️ 接近了！" : `❌ 正確答案：${fillCard.term}`}
          </div>
        )}
        {!result && (
          <button type="submit" disabled={!input || submitting}
            className="w-full py-3 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
            確認
          </button>
        )}
      </form>
    </div>
  );
}
