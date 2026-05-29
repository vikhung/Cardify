"use client";

import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { speak, cancel } from "@/lib/tts";
import type { ChallengeQuestion } from "@/app/api/level-challenge/route";

interface ChallengeData {
  questions: ChallengeQuestion[];
  level: string;
}

type AnswerState = "unanswered" | "correct" | "wrong" | "skipped";

const LEVEL_NEXT: Record<string, string | null> = {
  N5: "N4", N4: "N3", N3: "N2", N2: "N1", N1: null,
};

export default function LevelChallengePage() {
  const [data, setData] = useState<ChallengeData | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [answerStates, setAnswerStates] = useState<Record<string, AnswerState>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [upgrading, setUpgrading] = useState(false);
  const [showingFeedback, setShowingFeedback] = useState(false);

  const loadQuestions = useCallback(() => {
    setLoading(true);
    fetch("/api/level-challenge")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  useEffect(() => { loadQuestions(); }, [loadQuestions]);

  function playAudio(text: string) {
    speak(text, { lang: "ja-JP", rate: 0.82 });
  }

  function revealAnswer(userAnswer: string, state: AnswerState) {
    if (!data || showingFeedback) return;
    const q = data.questions[current];
    setAnswers((prev) => ({ ...prev, [q.id]: userAnswer }));
    setAnswerStates((prev) => ({ ...prev, [q.id]: state }));
    setShowingFeedback(true);
  }

  function handleOptionSelect(opt: string) {
    if (!data || showingFeedback) return;
    const q = data.questions[current];
    const state: AnswerState = opt === q.correctAnswer ? "correct" : "wrong";
    revealAnswer(opt, state);
    if (state === "correct") {
      speak(q.audioText ?? q.correctAnswer, { lang: "ja-JP", rate: 0.82 });
    }
  }

  function handleSkip() {
    if (!data || showingFeedback) return;
    const q = data.questions[current];
    revealAnswer("（跳過）", "skipped");
    speak(q.audioText ?? q.correctAnswer, { lang: "ja-JP", rate: 0.8 });
  }

  function handleFillBlankSubmit() {
    if (!data || !input.trim() || showingFeedback) return;
    const q = data.questions[current];
    const trimmed = input.trim();
    const isCorrect =
      trimmed === q.correctAnswer ||
      trimmed.replace(/\s/g, "") === q.correctAnswer.replace(/\s/g, "");
    revealAnswer(trimmed, isCorrect ? "correct" : "wrong");
    speak(q.audioText ?? q.correctAnswer, { lang: "ja-JP", rate: 0.82 });
    setInput("");
  }

  function goNext() {
    if (!data) return;
    cancel();
    setShowingFeedback(false);
    if (current + 1 >= data.questions.length) {
      setSubmitted(true);
    } else {
      setCurrent((c) => c + 1);
    }
  }

  async function upgradeLevel() {
    if (!data) return;
    const next = LEVEL_NEXT[data.level];
    if (!next) return;
    setUpgrading(true);
    try {
      await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jlptLevel: next }),
      });
      toast.success(`🎉 恭喜升級到 ${next}！`);
      window.location.href = "/";
    } catch {
      toast.error("升級失敗，請重試");
    } finally {
      setUpgrading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-400 animate-pulse">準備闖關題目中…</p>
      </div>
    );
  }

  if (!data || data.questions.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <p className="text-4xl mb-4">😅</p>
        <p className="text-slate-600 dark:text-slate-300">目前等級單字不足，無法產生題目。</p>
      </div>
    );
  }

  // ── Results screen ─────────────────────────────────────────────────────────
  if (submitted) {
    const total = data.questions.length;
    const correct = data.questions.filter((q) => answerStates[q.id] === "correct").length;
    const pct = Math.round((correct / total) * 100);
    const passed = pct >= 90;
    const nextLevel = LEVEL_NEXT[data.level];

    return (
      <div className="max-w-lg mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">🏅 闖關結果</h1>

        <div className={`rounded-2xl p-8 text-center border-2 ${passed ? "border-green-400 bg-green-50 dark:bg-green-900/20" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"}`}>
          <p className="text-6xl font-black mb-2 text-slate-800 dark:text-slate-100">{pct}%</p>
          <p className="text-lg font-semibold text-slate-600 dark:text-slate-300">{correct} / {total} 題答對</p>
          {passed ? (
            <p className="text-green-600 dark:text-green-400 font-bold mt-2">🎉 過關！達到 90% 門檻！</p>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 mt-2">需要 90% 以上才能升級，繼續加油！</p>
          )}
        </div>

        {/* Answer review */}
        <div className="space-y-3">
          {data.questions.map((q, i) => {
            const state = answerStates[q.id] ?? "unanswered";
            const isCorrect = state === "correct";
            const wasSkipped = state === "skipped";
            return (
              <div key={q.id} className={`rounded-xl p-4 border ${
                isCorrect ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800" :
                wasSkipped ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" :
                "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800"
              }`}>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  第 {i + 1} 題 · {q.type === "fill-blank" ? "填空" : q.type === "listening" ? "聽力" : "選擇"}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">{q.prompt}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span>{isCorrect ? "✅" : wasSkipped ? "⏭️" : "❌"}</span>
                  <span className={`text-sm ${isCorrect ? "text-green-700 dark:text-green-300" : wasSkipped ? "text-slate-500 dark:text-slate-400" : "text-red-600 dark:text-red-400"}`}>
                    你的答案：{answers[q.id] || "（未作答）"}
                  </span>
                </div>
                {!isCorrect && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    正確答案：<span className="font-semibold text-indigo-600 dark:text-indigo-400">{q.correctAnswer}</span>
                    {q.hint && <span className="text-slate-400 dark:text-slate-500 ml-1">（{q.hint}）</span>}
                  </p>
                )}
                {q.audioText && (
                  <button onClick={() => playAudio(q.audioText!)} className="mt-1 text-xs text-orange-500 hover:text-orange-600">
                    🔊 再聽一次
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {passed && nextLevel && (
            <button onClick={upgradeLevel} disabled={upgrading} className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold rounded-xl transition-colors">
              {upgrading ? "升級中…" : `🚀 升級到 ${nextLevel}！`}
            </button>
          )}
          <button
            onClick={() => { setSubmitted(false); setCurrent(0); setAnswers({}); setAnswerStates({}); setShowingFeedback(false); loadQuestions(); }}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors"
          >
            再挑戰一次
          </button>
          <a href="/" className="w-full py-3 text-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-xl transition-colors block">
            回首頁
          </a>
        </div>
      </div>
    );
  }

  // ── Exam screen ────────────────────────────────────────────────────────────
  const q = data.questions[current];
  const currentState = answerStates[q.id];
  const isAnswered = !!currentState;
  const isCorrect = currentState === "correct";
  const progress = Math.round((current / data.questions.length) * 100);

  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">🏅 單字闖關</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">等級 {data.level} · 答對 90% 即可升級</p>
        </div>
        <span className="text-lg font-bold text-slate-600 dark:text-slate-300">{current + 1}/{data.questions.length}</span>
      </div>

      {/* Progress */}
      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full">
        <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
      </div>

      {/* Question card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 space-y-5">
        {/* Type badge */}
        <div className="flex items-center justify-between">
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${
            q.type === "multiple-choice" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" :
            q.type === "fill-blank" ? "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300" :
            "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
          }`}>
            {q.type === "multiple-choice" ? "選擇題" : q.type === "fill-blank" ? "填空題" : "聽力題"}
          </span>
          {/* Skip button — only when not yet answered */}
          {!isAnswered && (
            <button
              onClick={handleSkip}
              className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 underline"
            >
              跳過此題
            </button>
          )}
        </div>

        {/* Listening play button */}
        {q.type === "listening" && q.audioText && (
          <button
            onClick={() => playAudio(q.audioText!)}
            className="w-full py-4 bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200 dark:border-orange-700 rounded-xl text-orange-700 dark:text-orange-300 font-bold text-lg hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors"
          >
            🔊 點擊播放音頻
          </button>
        )}

        <p className="text-base font-semibold text-slate-800 dark:text-slate-100">{q.prompt}</p>

        {/* Feedback panel — shown after answering */}
        {isAnswered && (
          <div className={`rounded-xl p-4 border-2 ${
            isCorrect ? "border-green-400 bg-green-50 dark:bg-green-900/20" :
            currentState === "skipped" ? "border-slate-300 bg-slate-50 dark:bg-slate-700/50" :
            "border-red-400 bg-red-50 dark:bg-red-900/20"
          }`}>
            <p className="font-bold text-base mb-1">
              {isCorrect ? "✅ 答對了！" : currentState === "skipped" ? "⏭️ 已跳過" : "❌ 答錯了"}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              正確答案：<span className="font-bold text-indigo-600 dark:text-indigo-400">{q.correctAnswer}</span>
              {q.hint && <span className="text-slate-500 dark:text-slate-400 ml-2 text-xs">（{q.hint}）</span>}
            </p>
            {q.audioText && (
              <button onClick={() => playAudio(q.audioText!)} className="mt-2 text-xs text-orange-500 hover:text-orange-600 font-medium">
                🔊 聽發音
              </button>
            )}
          </div>
        )}

        {/* Multiple choice options */}
        {(q.type === "multiple-choice" || q.type === "listening") && q.options && !isAnswered && (
          <div className="grid grid-cols-1 gap-3">
            {q.options.map((opt) => (
              <button
                key={opt}
                onClick={() => handleOptionSelect(opt)}
                className="w-full text-left px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {/* Options after answering — show correct/wrong highlight */}
        {(q.type === "multiple-choice" || q.type === "listening") && q.options && isAnswered && (
          <div className="grid grid-cols-1 gap-2">
            {q.options.map((opt) => (
              <div
                key={opt}
                className={`px-4 py-2.5 rounded-xl border-2 text-sm font-medium ${
                  opt === q.correctAnswer
                    ? "border-green-400 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300"
                    : opt === answers[q.id]
                    ? "border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                    : "border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500"
                }`}
              >
                {opt}
              </div>
            ))}
          </div>
        )}

        {/* Fill blank input */}
        {q.type === "fill-blank" && !isAnswered && (
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFillBlankSubmit()}
              placeholder="輸入平假名讀音…"
              className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-400"
              autoFocus
            />
            <button
              onClick={handleFillBlankSubmit}
              disabled={!input.trim()}
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl transition-colors"
            >
              確認
            </button>
          </div>
        )}
      </div>

      {/* Next button — shown after answering */}
      {isAnswered && (
        <button
          onClick={goNext}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors"
        >
          {current + 1 < data.questions.length ? "下一題 →" : "查看結果 🏁"}
        </button>
      )}
    </div>
  );
}
