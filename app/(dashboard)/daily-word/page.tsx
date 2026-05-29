"use client";

import { useEffect, useState } from "react";
import { speak } from "@/lib/tts";
import type { JLPTWord } from "@/lib/jlpt-words";

interface DailyData {
  words: JLPTWord[];
  date: string;
  level: string;
}

export default function DailyWordPage() {
  const [data, setData] = useState<DailyData | null>(null);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/daily-word")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  function next() {
    if (!data) return;
    setFlipped(false);
    if (current + 1 >= data.words.length) {
      setFinished(true);
    } else {
      setCurrent((c) => c + 1);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400 animate-pulse">載入今日單字中…</p>
      </div>
    );
  }

  if (!data || data.words.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <p className="text-4xl mb-4">😅</p>
        <p className="text-slate-600 dark:text-slate-300">目前等級尚無單字資料，請先在設定中確認等級。</p>
      </div>
    );
  }

  const word = data.words[current];

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">🌟</span>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">每日單字</h1>
          <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
            {data.level}
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{data.date} · 今日學習 3 個單字</p>
      </div>

      {/* Progress dots */}
      {!finished && (
        <div className="flex gap-2">
          {data.words.map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition-colors ${
                i < current
                  ? "bg-indigo-500"
                  : i === current
                  ? "bg-indigo-300"
                  : "bg-slate-200 dark:bg-slate-700"
              }`}
            />
          ))}
        </div>
      )}

      {finished ? (
        /* Completion screen */
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-10 shadow-sm border border-slate-200 dark:border-slate-700 text-center space-y-4">
          <p className="text-5xl">🎉</p>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">今日單字學習完成！</h2>
          <p className="text-slate-500 dark:text-slate-400">你今天學了 {data.words.length} 個 {data.level} 單字，繼續保持！</p>
          <div className="flex flex-col gap-2 pt-2">
            <a
              href="/level-challenge"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors text-center"
            >
              🏅 去單字闖關挑戰
            </a>
            <a
              href="/"
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-xl transition-colors text-center"
            >
              回首頁
            </a>
          </div>
        </div>
      ) : (
        /* Flashcard */
        <div>
          {/* Card */}
          <div
            onClick={() => {
              if (!flipped) speak(word.reading, { lang: "ja-JP", rate: 0.82 });
              setFlipped((f) => !f);
            }}
            className="cursor-pointer bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border-2 border-indigo-200 dark:border-indigo-700 min-h-64 flex flex-col items-center justify-center text-center gap-4 select-none"
          >
            {!flipped ? (
              <>
                <p className="text-5xl font-bold text-slate-800 dark:text-slate-100">{word.term}</p>
                <p className="text-xl text-slate-500 dark:text-slate-400">（{word.reading}）</p>
                <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">點擊卡片翻面 · 自動朗讀</p>
              </>
            ) : (
              <>
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{word.meaning}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{word.partOfSpeech}</p>
                <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl w-full text-left">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">{word.example}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{word.exampleReading}</p>
                      <p className="text-sm text-indigo-600 dark:text-indigo-400 mt-1">{word.exampleMeaning}</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); speak(word.example, { lang: "ja-JP", rate: 0.82 }); }}
                      className="shrink-0 p-1 text-slate-400 hover:text-orange-500 transition-colors"
                    >🔊</button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-3 mt-4">
            {flipped ? (
              <button
                onClick={next}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors"
              >
                {current + 1 < data.words.length ? "下一個單字 →" : "完成學習 🎉"}
              </button>
            ) : (
              <button
                onClick={() => setFlipped(true)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-xl transition-colors"
              >
                翻面查看意思
              </button>
            )}
          </div>

          <p className="text-center text-sm text-slate-400 dark:text-slate-500 mt-2">
            {current + 1} / {data.words.length}
          </p>
        </div>
      )}

      {/* Word list preview */}
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">今日單字一覽</p>
        <div className="space-y-2">
          {data.words.map((w, i) => (
            <div key={w.id} className="flex items-center gap-3">
              <span className={`w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold ${
                i < current ? "bg-indigo-500 text-white" : i === current ? "bg-indigo-200 text-indigo-700" : "bg-slate-200 dark:bg-slate-700 text-slate-500"
              }`}>{i + 1}</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">{w.term}</span>
              <span className="text-slate-400 dark:text-slate-500 text-sm">（{w.reading}）</span>
              {i < current && <span className="text-slate-500 dark:text-slate-400 text-sm ml-auto">{w.meaning}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
