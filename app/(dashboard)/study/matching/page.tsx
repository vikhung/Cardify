"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import { useSessionStore } from "@/store/sessionStore";

interface Tile {
  id: string;
  text: string;
  type: "term" | "def";
  userVocabId: string;
  matched: boolean;
}

export default function MatchingPage() {
  const router = useRouter();
  const { setSession, reset } = useSessionStore();
  const [loading, setLoading] = useState(true);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selected, setSelected] = useState<Tile | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const [sessionRes, cardsRes] = await Promise.all([
          fetch("/api/study/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "MATCHING", language: "EN" }),
          }),
          fetch("/api/study/session"),
        ]);
        const sessionData = await sessionRes.json();
        const cardsData = await cardsRes.json();

        if (cardsData.cards.length < 2) {
          toast("需要至少 2 個單字才能配對", { icon: "📚" });
          router.push("/study");
          return;
        }

        const paired = cardsData.cards.slice(0, 4);
        setSession(sessionData.id, paired, "MATCHING", "EN");
        setSessionId(sessionData.id);

        const termTiles: Tile[] = paired.map((c: { userVocabId: string; term: string }) => ({
          id: `term-${c.userVocabId}`,
          text: c.term,
          type: "term",
          userVocabId: c.userVocabId,
          matched: false,
        }));
        const defTiles: Tile[] = paired.map((c: { userVocabId: string; definition: string }) => ({
          id: `def-${c.userVocabId}`,
          text: c.definition.length > 60 ? c.definition.slice(0, 57) + "..." : c.definition,
          type: "def",
          userVocabId: c.userVocabId,
          matched: false,
        }));

        setTiles([...termTiles, ...defTiles].sort(() => Math.random() - 0.5));
        setStartTime(Date.now());
      } finally {
        setLoading(false);
      }
    }
    reset();
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Timer
  useEffect(() => {
    if (!startTime || finished) return;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(id);
  }, [startTime, finished]);

  function handleSelect(tile: Tile) {
    if (tile.matched) return;

    if (!selected) {
      setSelected(tile);
      return;
    }

    if (selected.id === tile.id) {
      setSelected(null);
      return;
    }

    // Check match
    if (
      selected.userVocabId === tile.userVocabId &&
      selected.type !== tile.type
    ) {
      setTiles((prev) =>
        prev.map((t) =>
          t.userVocabId === tile.userVocabId ? { ...t, matched: true } : t
        )
      );
      setSelected(null);

      // Submit reviews
      const rating = elapsed <= 30 ? "EASY" : "GOOD";
      if (sessionId) {
        fetch("/api/study/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, userVocabId: tile.userVocabId, rating }),
        }).catch(() => {});
      }

      const remaining = tiles.filter((t) => !t.matched && t.userVocabId !== tile.userVocabId);
      if (remaining.length === 0) {
        setFinished(true);
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        if (elapsed <= 30) toast.success("⚡ 閃電配對！");
        fetch(`/api/study/session/${sessionId}/complete`, { method: "POST" }).catch(() => {});
        setTimeout(() => router.push("/study/summary"), 2000);
      }
    } else {
      setSelected(tile);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">載入中...</div>;

  const unmatchedCount = tiles.filter((t) => !t.matched).length / 2;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">配對遊戲</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">還剩 {unmatchedCount} 對</p>
        </div>
        <div className="text-2xl font-mono font-bold text-slate-700 dark:text-slate-200">
          {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
          {String(elapsed % 60).padStart(2, "0")}
        </div>
      </div>

      {finished && (
        <div className="text-center py-4 text-2xl font-bold text-green-600 dark:text-green-400">
          🎉 全部配對完成！({elapsed}秒)
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => {
          const isSelected = selected?.id === tile.id;
          return (
            <button
              key={tile.id}
              onClick={() => handleSelect(tile)}
              disabled={tile.matched}
              className={`p-4 rounded-xl border-2 text-left transition-all text-sm font-medium min-h-16 ${
                tile.matched
                  ? "bg-green-100 dark:bg-green-900/30 border-green-400 text-green-700 dark:text-green-300 opacity-60"
                  : isSelected
                    ? "bg-indigo-100 dark:bg-indigo-900/30 border-indigo-500 text-indigo-700 dark:text-indigo-300 scale-[1.02]"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500"
              }`}
            >
              {tile.matched ? "✅ " : ""}{tile.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
