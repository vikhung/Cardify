"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PronunciationButton from "@/components/pronunciation/PronunciationButton";
import { useSessionStore, type StudyCard } from "@/store/sessionStore";

interface QuizCard extends StudyCard {
  options: string[];
  correct: string;
}

function buildOptions(card: StudyCard, allCards: StudyCard[]): string[] {
  const correct = card.definition;
  const distractors = allCards
    .filter((c) => c.userVocabId !== card.userVocabId)
    .map((c) => c.definition)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  return [...distractors, correct].sort(() => Math.random() - 0.5);
}

export default function QuizPage() {
  const router = useRouter();
  const { sessionId, cards, currentIndex, setSession, nextCard, recordResult, reset } =
    useSessionStore();
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [quizCards, setQuizCards] = useState<QuizCard[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const quizCard = quizCards[currentIndex];
  const isLast = currentIndex >= quizCards.length - 1;
  const progress = quizCards.length > 0 ? Math.round((currentIndex / quizCards.length) * 100) : 0;

  useEffect(() => {
    async function init() {
      try {
        const [sessionRes, cardsRes] = await Promise.all([
          fetch("/api/study/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "MULTIPLE_CHOICE", language: "EN" }),
          }),
          fetch("/api/study/session"),
        ]);
        const sessionData = await sessionRes.json();
        const cardsData = await cardsRes.json();

        if (cardsData.cards.length < 2) {
          toast("需要至少 2 個單字才能進行選擇題", { icon: "📚" });
          router.push("/study");
          return;
        }

        setSession(sessionData.id, cardsData.cards, "MULTIPLE_CHOICE", "EN");
        setQuizCards(
          cardsData.cards.map((c: StudyCard) => ({
            ...c,
            options: buildOptions(c, cardsData.cards),
            correct: c.definition,
          }))
        );
      } finally {
        setLoading(false);
      }
    }
    reset();
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSelect(option: string) {
    if (selected || !quizCard || !sessionId || submitting) return;
    setSelected(option);
    setSubmitting(true);
    const correct = option === quizCard.correct;
    const rating = correct ? "GOOD" : "AGAIN";

    try {
      const res = await fetch("/api/study/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userVocabId: quizCard.userVocabId, rating }),
      });
      const data = await res.json();
      if (res.ok) recordResult(correct, data.xpEarned, data.unlockedAchievements ?? []);
    } finally {
      setSubmitting(false);
    }

    setTimeout(() => {
      setSelected(null);
      if (isLast) {
        fetch(`/api/study/session/${sessionId}/complete`, { method: "POST" }).catch(() => {});
        router.push("/study/summary");
      } else {
        nextCard();
      }
    }, 1200);
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">載入中...</div>;
  if (!quizCard) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>{currentIndex}/{quizCards.length} 題</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 text-center shadow-sm">
        <div className="flex items-center justify-center gap-2">
          <span className="text-3xl font-bold text-slate-800 dark:text-slate-100">{quizCard.term}</span>
          <PronunciationButton text={quizCard.term} language={quizCard.language} />
        </div>
        {quizCard.reading && (
          <p className="text-slate-500 dark:text-slate-400 mt-1">{quizCard.reading}</p>
        )}
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-4">這個單字的意思是？</p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {quizCard.options.map((opt) => {
          const isSelected = selected === opt;
          const isCorrect = opt === quizCard.correct;
          let cls = "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500";
          if (selected) {
            if (isCorrect) cls = "bg-green-100 dark:bg-green-900/30 border-green-400 text-green-800 dark:text-green-300";
            else if (isSelected) cls = "bg-red-100 dark:bg-red-900/30 border-red-400 text-red-800 dark:text-red-300";
          }
          return (
            <button
              key={opt}
              onClick={() => handleSelect(opt)}
              className={`${cls} w-full text-left px-5 py-4 rounded-xl border-2 transition-colors font-medium`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
