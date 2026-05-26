"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PronunciationButton from "@/components/pronunciation/PronunciationButton";
import { useSessionStore, type StudyCard } from "@/store/sessionStore";
import confetti from "canvas-confetti";

type Rating = "AGAIN" | "HARD" | "GOOD" | "EASY";

export default function FlashcardPage() {
  const router = useRouter();
  const { sessionId, cards, currentIndex, setSession, nextCard, recordResult, reset } = useSessionStore();
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showMnemonic, setShowMnemonic] = useState(false);

  const card: StudyCard | undefined = cards[currentIndex];
  const isLast = currentIndex >= cards.length - 1;
  const progress = cards.length > 0 ? Math.round(((currentIndex) / cards.length) * 100) : 0;

  useEffect(() => {
    async function init() {
      try {
        // Create session
        const sessionRes = await fetch("/api/study/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "FLASHCARD", language: "EN" }),
        });
        const sessionData = await sessionRes.json();

        // Get cards
        const cardsRes = await fetch("/api/study/session");
        const cardsData = await cardsRes.json();

        if (cardsData.cards.length === 0) {
          toast("目前沒有待複習的卡片", { icon: "😴" });
          router.push("/study");
          return;
        }

        setSession(sessionData.id, cardsData.cards, "FLASHCARD", "EN");
      } catch {
        toast.error("載入失敗");
        router.push("/study");
      } finally {
        setLoading(false);
      }
    }

    reset();
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRate = useCallback(
    async (rating: Rating) => {
      if (!card || !sessionId || submitting) return;
      setSubmitting(true);

      try {
        const res = await fetch("/api/study/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            userVocabId: card.userVocabId,
            rating,
          }),
        });
        const data = await res.json();

        if (res.ok) {
          const correct = rating === "GOOD" || rating === "EASY";
          recordResult(correct, data.xpEarned, data.unlockedAchievements ?? []);

          if (data.unlockedAchievements?.length > 0) {
            toast(`🏆 解鎖成就：${data.unlockedAchievements.join(", ")}`, {
              duration: 3000,
            });
          }

          if (isLast) {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            await fetch(`/api/study/session/${sessionId}/complete`, { method: "POST" }).catch(() => {});
            router.push("/study/summary");
          } else {
            setFlipped(false);
            setShowMnemonic(false);
            nextCard();
          }
        }
      } finally {
        setSubmitting(false);
      }
    },
    [card, sessionId, submitting, isLast, nextCard, recordResult, router]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === " " && !flipped) {
        e.preventDefault();
        setFlipped(true);
        return;
      }
      if (!flipped) return;
      if (e.key === "1") handleRate("AGAIN");
      if (e.key === "2") handleRate("HARD");
      if (e.key === "3") handleRate("GOOD");
      if (e.key === "4") handleRate("EASY");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, handleRate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500 dark:text-slate-400">載入中...</div>
      </div>
    );
  }

  if (!card) return null;

  const RATINGS: { rating: Rating; label: string; color: string; key: string }[] = [
    { rating: "AGAIN", label: "再一次", color: "bg-red-500 hover:bg-red-600", key: "1" },
    { rating: "HARD", label: "困難", color: "bg-orange-500 hover:bg-orange-600", key: "2" },
    { rating: "GOOD", label: "良好", color: "bg-green-500 hover:bg-green-600", key: "3" },
    { rating: "EASY", label: "簡單", color: "bg-blue-500 hover:bg-blue-600", key: "4" },
  ];

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>{currentIndex}/{cards.length} 張</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Card */}
      <div className="card-flip-container h-64" onClick={() => !flipped && setFlipped(true)}>
        <div className={`card-flip-inner relative w-full h-full ${flipped ? "flipped" : ""}`}>
          {/* Front */}
          <div className="card-face absolute inset-0 bg-white dark:bg-slate-800 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-6 shadow-lg cursor-pointer">
            <div className="flex items-center gap-2">
              <span className="text-4xl font-bold text-slate-800 dark:text-slate-100">
                {card.term}
              </span>
              <PronunciationButton text={card.term} language={card.language} />
            </div>
            {card.reading && (
              <p className="text-slate-500 dark:text-slate-400 mt-2">{card.reading}</p>
            )}
            {card.isNew && (
              <span className="mt-3 text-xs px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-full">
                新單字
              </span>
            )}
            <p className="text-slate-400 dark:text-slate-500 text-sm mt-4">
              點擊翻轉 (Space)
            </p>
          </div>

          {/* Back */}
          <div className="card-back card-face absolute inset-0 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border-2 border-indigo-200 dark:border-indigo-700 flex flex-col items-start justify-center p-6 shadow-lg overflow-y-auto">
            <p className="text-slate-700 dark:text-slate-200 text-lg font-medium">
              {card.definition}
            </p>
            {card.examples[0] && (
              <div className="mt-3 border-t border-indigo-200 dark:border-indigo-700 pt-3 w-full">
                <div className="flex items-start gap-1">
                  <PronunciationButton
                    text={card.examples[0].sentence}
                    language={card.language}
                    size="sm"
                  />
                  <p className="text-sm text-slate-600 dark:text-slate-300 italic">
                    {card.examples[0].sentence}
                  </p>
                </div>
                {card.examples[0].translation && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 ml-7">
                    {card.examples[0].translation}
                  </p>
                )}
              </div>
            )}
            {card.mnemonic && (
              <div className="mt-2 text-xs text-yellow-700 dark:text-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg px-3 py-2 w-full">
                💡 {card.mnemonic}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mnemonic prompt (for new or difficult words) */}
      {!flipped && card.isNew && (
        <div className="text-center">
          <button
            onClick={(e) => { e.stopPropagation(); setShowMnemonic(!showMnemonic); }}
            className="text-sm text-slate-400 hover:text-indigo-500 dark:text-slate-500 dark:hover:text-indigo-400"
          >
            💡 加入記憶口訣
          </button>
        </div>
      )}

      {/* Rating buttons */}
      {flipped && (
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map(({ rating, label, color, key }) => (
            <button
              key={rating}
              onClick={() => handleRate(rating)}
              disabled={submitting}
              className={`${color} text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50`}
            >
              <span className="block text-sm">{label}</span>
              <span className="block text-xs opacity-70">[{key}]</span>
            </button>
          ))}
        </div>
      )}

      {/* Keyboard hint */}
      <p className="text-center text-xs text-slate-400 dark:text-slate-500">
        {flipped
          ? "按 1/2/3/4 評分"
          : "按 Space 翻轉"}
      </p>
    </div>
  );
}
