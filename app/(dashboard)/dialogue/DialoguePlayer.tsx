"use client";

import { useState } from "react";
import { speak, cancel } from "@/lib/tts";
import type { Dialogue } from "@/lib/jlpt-dialogues";

interface Props {
  dialogues: Dialogue[];
}

const SPEEDS = [
  { label: "慢速", value: 0.6 },
  { label: "正常", value: 0.88 },
  { label: "快速", value: 1.15 },
];

export default function DialoguePlayer({ dialogues }: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showVocab, setShowVocab] = useState(false);
  const [speed, setSpeed] = useState(0.88);

  const dialogue = dialogues[activeIdx];

  function speakLine(text: string) {
    speak(text, { lang: "ja-JP", rate: speed });
  }

  function speakAll() {
    cancel();
    // Speak lines with a slight pause between them via sequential utterances
    let delay = 0;
    dialogue.lines.forEach((line) => {
      setTimeout(() => {
        speak(line.japanese, { lang: "ja-JP", rate: speed });
      }, delay);
      // Rough estimate: each character takes ~180ms at speed 1.0
      delay += Math.max(1200, (line.japanese.length * 180) / speed);
    });
  }

  return (
    <div className="space-y-4">
      {/* Dialogue selector tabs */}
      <div className="flex gap-2 flex-wrap">
        {dialogues.map((d, i) => (
          <button
            key={d.id}
            onClick={() => {
              cancel();
              setActiveIdx(i);
              setShowTranslation(false);
              setShowVocab(false);
            }}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
              i === activeIdx
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            {d.title}
          </button>
        ))}
      </div>

      {/* Main dialogue card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-800 dark:text-slate-100">{dialogue.title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{dialogue.situation}</p>
            </div>
            <button
              onClick={speakAll}
              className="shrink-0 flex items-center gap-2 px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-xl text-sm font-medium hover:bg-orange-200 dark:hover:bg-orange-900/50 transition-colors"
            >
              🔊 朗讀全文
            </button>
          </div>

          {/* Speed control */}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">語速：</span>
            <div className="flex gap-1.5">
              {SPEEDS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSpeed(s.value)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    speed === s.value
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dialogue lines */}
        <div className="p-6 space-y-5">
          {dialogue.lines.map((line, i) => {
            const isLeftSpeaker = line.speaker === "A" || line.speaker === "店員";
            return (
              <div key={i} className="flex gap-3">
                {/* Speaker badge */}
                <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  isLeftSpeaker
                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                    : "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
                }`}>
                  {line.speaker.slice(0, 2)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                        {line.japanese}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">
                        {line.reading}
                      </p>
                      {showTranslation && (
                        <p className="text-sm text-indigo-600 dark:text-indigo-400 mt-1">{line.translation}</p>
                      )}
                    </div>
                    <button
                      onClick={() => speakLine(line.japanese)}
                      className="shrink-0 p-1.5 text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20"
                      title="朗讀此句"
                    >
                      🔊
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer controls */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 flex gap-3">
          <button
            onClick={() => setShowTranslation((s) => !s)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors ${
              showTranslation
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            {showTranslation ? "隱藏翻譯" : "顯示中文翻譯"}
          </button>
          <button
            onClick={() => setShowVocab((s) => !s)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors ${
              showVocab
                ? "bg-purple-600 text-white"
                : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            {showVocab ? "收起重點單字" : "查看重點單字"}
          </button>
        </div>
      </div>

      {/* Vocabulary panel */}
      {showVocab && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
          <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-3">📌 重點單字</h3>
          <div className="grid grid-cols-1 gap-2">
            {dialogue.vocabulary.map((v, i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                <div className="flex-1">
                  <span className="font-bold text-slate-800 dark:text-slate-100">{v.term}</span>
                  <span className="text-slate-400 dark:text-slate-500 text-sm ml-2">（{v.reading}）</span>
                </div>
                <span className="text-indigo-600 dark:text-indigo-400 font-medium text-sm">{v.meaning}</span>
                <button
                  onClick={() => speak(v.term, { lang: "ja-JP", rate: speed })}
                  className="text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                >
                  🔊
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
