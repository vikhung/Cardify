"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PronunciationButton from "@/components/pronunciation/PronunciationButton";
import confetti from "canvas-confetti";

interface ChallengeCard {
  userVocabId: string;
  wordId?: string;
  term: string;
  reading: string | null;
  definition: string;
  language: string;
  examples: { sentence: string; translation: string | null }[];
  isChallenge: boolean;
}

export default function ChallengePage() {
  const router = useRouter();
  const [deck, setDeck] = useState<ChallengeCard[]>([]);
  const [unknownWordIds, setUnknownWordIds] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    async function init() {
      try {
        const [challengeRes, sessionRes] = await Promise.all([
          fetch("/api/challenge", { method: "POST" }),
          fetch("/api/study/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "CHALLENGE", language: "EN" }),
          }),
        ]);
        const challengeData = await challengeRes.json();
        const sessionData = await sessionRes.json();

        if (!challengeRes.ok) {
          toast.error(challengeData.error || "無法生成挑戰");
          router.push("/");
          return;
        }

        setDeck(challengeData.deck);
        setUnknownWordIds(challengeData.unknownWordIds);
        setSessionId(sessionData.id);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const card = deck[currentIndex];
  const isLast = currentIndex >= deck.length - 1;

  async function handleRate(correct: boolean) {
    if (!card || !sessionId) return;

    const rating = correct ? "GOOD" : "AGAIN";

    if (!card.isChallenge) {
      await fetch("/api/study/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userVocabId: card.userVocabId, rating }),
      }).catch(() => {});
    }

    if (correct) setCorrectCount((c) => c + 1);

    setFlipped(false);
    if (isLast) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  async function handleAddToVocab() {
    let added = 0;
    for (const wordId of unknownWordIds) {
      const word = deck.find((c) => c.wordId === wordId);
      if (!word) continue;
      const res = await fetch("/api/vocabulary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wordId, language: word.language }),
      });
      if (res.ok) added++;
    }
    toast.success(`已加入 ${added} 個新單字到詞庫`);
    router.push("/vocabulary");
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">生成挑戰中...</div>;

  if (finished) {
    return (
      <div className="max-w-md mx-auto space-y-6 text-center">
        <div className="text-6xl">🏆</div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">挑戰完成！</h1>
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            {correctCount}/{deck.length}
          </p>
          <p className="text-slate-500 dark:text-slate-400 mt-1">答題正確</p>
        </div>
        {unknownWordIds.length > 0 && (
          <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl p-4 border border-indigo-200 dark:border-indigo-700">
            <p className="text-slate-700 dark:text-slate-200 mb-3">
              發現 {unknownWordIds.length} 個新相關單字，要加入詞庫嗎？
            </p>
            <button
              onClick={handleAddToVocab}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
            >
              加入詞庫
            </button>
          </div>
        )}
        <div className="flex gap-3">
          <button
            onClick={() => { setDeck([]); setCurrentIndex(0); setFinished(false); setLoading(true); router.refresh(); }}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl"
          >
            再挑戰
          </button>
          <button
            onClick={() => router.push("/")}
            className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl"
          >
            回首頁
          </button>
        </div>
      </div>
    );
  }

  if (!card) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">⚔️ 挑戰模式</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {currentIndex + 1}/{deck.length} 張
          </p>
        </div>
        {card.isChallenge && (
          <span className="text-xs px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full font-medium">
            新單字！
          </span>
        )}
      </div>

      <div className="card-flip-container h-64" onClick={() => !flipped && setFlipped(true)}>
        <div className={`card-flip-inner relative w-full h-full ${flipped ? "flipped" : ""}`}>
          <div className="card-face absolute inset-0 bg-white dark:bg-slate-800 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center p-6 shadow-lg cursor-pointer">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-slate-800 dark:text-slate-100">{card.term}</span>
              <PronunciationButton text={card.term} language={card.language} />
            </div>
            {card.reading && <p className="text-slate-500 dark:text-slate-400 mt-1">{card.reading}</p>}
            <p className="text-slate-400 dark:text-slate-500 text-sm mt-4">點擊翻轉</p>
          </div>
          <div className="card-back card-face absolute inset-0 bg-orange-50 dark:bg-orange-900/20 rounded-2xl border-2 border-orange-200 dark:border-orange-700 flex flex-col items-start justify-center p-6 shadow-lg">
            <p className="text-slate-700 dark:text-slate-200 text-lg">{card.definition}</p>
            {card.examples[0] && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 italic">
                {card.examples[0].sentence}
              </p>
            )}
          </div>
        </div>
      </div>

      {flipped && (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => handleRate(false)}
            className="py-4 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl transition-colors">
            ❌ 不記得
          </button>
          <button onClick={() => handleRate(true)}
            className="py-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors">
            ✅ 記得了
          </button>
        </div>
      )}
    </div>
  );
}
