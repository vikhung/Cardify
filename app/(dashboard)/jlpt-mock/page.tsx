"use client";

import { useState } from "react";
import { speak } from "@/lib/tts";

type Section = "vocab" | "grammar" | "reading";

interface Question {
  id: string;
  section: Section;
  text: string;
  options: string[];
  answer: string;
  explanation?: string;
}

const N5_EXAM: Question[] = [
  // 文字・語彙 (Vocabulary)
  { id: "v1", section: "vocab", text: "「山」の読み方はどれですか。", options: ["やま", "かわ", "うみ", "そら"], answer: "やま", explanation: "山（やま）= 山、山脈" },
  { id: "v2", section: "vocab", text: "「食べる」の意味はどれですか。", options: ["食事をする", "飲む", "見る", "書く"], answer: "食事をする", explanation: "食べる = 吃東西" },
  { id: "v3", section: "vocab", text: "「大きい」の反対語は？", options: ["小さい", "高い", "安い", "古い"], answer: "小さい", explanation: "大きい（大）↔ 小さい（小）" },
  { id: "v4", section: "vocab", text: "「友達」の読み方は？", options: ["ともだち", "せんせい", "がくせい", "おかあさん"], answer: "ともだち", explanation: "友達（ともだち）= 朋友" },
  { id: "v5", section: "vocab", text: "「毎日」の意味は？", options: ["每天", "每週", "每月", "每年"], answer: "每天", explanation: "毎日（まいにち）= 每天" },
  // 文法 (Grammar)
  { id: "g1", section: "grammar", text: "私（　）学生です。", options: ["は", "が", "を", "に"], answer: "は", explanation: "「私は」表示話題主語，用助詞「は」" },
  { id: "g2", section: "grammar", text: "学校（　）行きます。", options: ["に", "で", "が", "を"], answer: "に", explanation: "表示移動目的地用「に」" },
  { id: "g3", section: "grammar", text: "図書館（　）本を読みます。", options: ["で", "に", "が", "は"], answer: "で", explanation: "表示行為場所用「で」" },
  { id: "g4", section: "grammar", text: "友達（　）手紙を書きました。", options: ["に", "で", "が", "を"], answer: "に", explanation: "表示動作對象（收信人）用「に」" },
  { id: "g5", section: "grammar", text: "昨日、映画（　）見ました。", options: ["を", "に", "で", "は"], answer: "を", explanation: "表示動作的直接受詞用「を」" },
  // 読解 (Reading)
  { id: "r1", section: "reading", text: "【文章】私は田中ゆかです。毎朝七時に起きます。電車で学校に行きます。放課後は図書館で本を読みます。\n\nゆかさんは何時に起きますか。", options: ["六時", "七時", "八時", "九時"], answer: "七時", explanation: "文中說「毎朝七時に起きます」" },
  { id: "r2", section: "reading", text: "（承上題）ゆかさんはどうやって学校に行きますか。", options: ["電車で", "バスで", "自転車で", "歩いて"], answer: "電車で", explanation: "文中說「電車で学校に行きます」" },
  { id: "r3", section: "reading", text: "（承上題）放課後、ゆかさんはどこで何をしますか。", options: ["図書館で本を読む", "家でテレビを見る", "学校で勉強する", "公園で遊ぶ"], answer: "図書館で本を読む", explanation: "文中說「放課後は図書館で本を読みます」" },
];

const SECTION_LABELS: Record<Section, string> = {
  vocab: "文字・語彙",
  grammar: "文法",
  reading: "読解",
};

const SECTION_COLORS: Record<Section, string> = {
  vocab: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  grammar: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  reading: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
};

export default function JLPTMockPage() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [currentSection, setCurrentSection] = useState<Section>("vocab");

  const sectionQuestions = N5_EXAM.filter((q) => q.section === currentSection);
  const sections: Section[] = ["vocab", "grammar", "reading"];
  const currentIdx = sections.indexOf(currentSection);

  function pickAnswer(qId: string, option: string) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: option }));
  }

  function allAnswered(section: Section) {
    return N5_EXAM.filter((q) => q.section === section).every((q) => answers[q.id]);
  }

  function submit() {
    setSubmitted(true);
    setCurrentSection("vocab");
  }

  function reset() {
    setAnswers({});
    setSubmitted(false);
    setCurrentSection("vocab");
  }

  if (submitted) {
    const correct = N5_EXAM.filter((q) => answers[q.id] === q.answer).length;
    const total = N5_EXAM.length;
    const pct = Math.round((correct / total) * 100);

    const sectionScores = sections.map((sec) => {
      const qs = N5_EXAM.filter((q) => q.section === sec);
      const c = qs.filter((q) => answers[q.id] === q.answer).length;
      return { section: sec, correct: c, total: qs.length };
    });

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">📜 模擬考試結果</h1>

        <div className={`rounded-2xl p-8 text-center border-2 ${pct >= 60 ? "border-green-400 bg-green-50 dark:bg-green-900/20" : "border-orange-300 bg-orange-50 dark:bg-orange-900/20"}`}>
          <p className="text-6xl font-black mb-2 text-slate-800 dark:text-slate-100">{pct}%</p>
          <p className="text-lg font-semibold text-slate-600 dark:text-slate-300">{correct} / {total} 題正確</p>
          <p className={`font-bold mt-2 ${pct >= 60 ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"}`}>
            {pct >= 60 ? "🎉 通過！JLPT N5 合格標準為 60%" : "繼續努力！JLPT N5 需達 60% 以上"}
          </p>
        </div>

        {/* Section scores */}
        <div className="grid grid-cols-3 gap-3">
          {sectionScores.map((s) => (
            <div key={s.section} className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">{SECTION_LABELS[s.section]}</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{s.correct}/{s.total}</p>
            </div>
          ))}
        </div>

        {/* Answer review */}
        {sections.map((sec) => (
          <div key={sec}>
            <h2 className="font-bold text-slate-700 dark:text-slate-200 mb-3">
              <span className={`text-xs font-bold px-2 py-1 rounded-full mr-2 ${SECTION_COLORS[sec]}`}>{SECTION_LABELS[sec]}</span>
            </h2>
            <div className="space-y-3">
              {N5_EXAM.filter((q) => q.section === sec).map((q, i) => {
                const isCorrect = answers[q.id] === q.answer;
                return (
                  <div key={q.id} className={`rounded-xl p-4 border ${isCorrect ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800"}`}>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2 whitespace-pre-line">{i + 1}. {q.text}</p>
                    <p className="text-sm">{isCorrect ? "✅" : "❌"} 你答：<span className={isCorrect ? "text-green-700 dark:text-green-300" : "text-red-600 dark:text-red-400"}>{answers[q.id] ?? "（未作答）"}</span></p>
                    {!isCorrect && <p className="text-sm text-slate-500 dark:text-slate-400">正確：{q.answer}</p>}
                    {q.explanation && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">💡 {q.explanation}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <button onClick={reset} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors">
          再考一次
        </button>
      </div>
    );
  }

  const totalAnswered = Object.keys(answers).length;
  const totalQuestions = N5_EXAM.length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">📜</span>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">JLPT N5 模擬考試</h1>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">共 {totalQuestions} 題 · 60% 以上視為通過 · 可依科目切換作答</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full">
          <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${(totalAnswered / totalQuestions) * 100}%` }} />
        </div>
        <span className="text-sm text-slate-500 dark:text-slate-400 shrink-0">{totalAnswered}/{totalQuestions}</span>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2">
        {sections.map((sec) => {
          const qs = N5_EXAM.filter((q) => q.section === sec);
          const answered = qs.filter((q) => answers[q.id]).length;
          return (
            <button
              key={sec}
              onClick={() => setCurrentSection(sec)}
              className={`flex-1 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                sec === currentSection
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
              }`}
            >
              {SECTION_LABELS[sec]}
              <span className="text-xs opacity-75 ml-1">({answered}/{qs.length})</span>
            </button>
          );
        })}
      </div>

      {/* Questions */}
      <div className="space-y-5">
        {sectionQuestions.map((q, i) => (
          <div key={q.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${SECTION_COLORS[q.section]}`}>{SECTION_LABELS[q.section]}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400">第 {i + 1} 題</span>
            </div>
            <p className="text-slate-800 dark:text-slate-100 font-medium mb-4 whitespace-pre-line">{q.text}</p>
            <div className="grid grid-cols-2 gap-2">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => pickAnswer(q.id, opt)}
                  className={`px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                    answers[q.id] === opt
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300"
                      : "border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        {currentIdx > 0 && (
          <button
            onClick={() => setCurrentSection(sections[currentIdx - 1])}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-xl transition-colors"
          >
            ← 上一科目
          </button>
        )}
        {currentIdx < sections.length - 1 ? (
          <button
            onClick={() => setCurrentSection(sections[currentIdx + 1])}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors"
          >
            下一科目 →
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={totalAnswered < totalQuestions}
            className="flex-1 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors"
          >
            {totalAnswered < totalQuestions ? `還有 ${totalQuestions - totalAnswered} 題未作答` : "🎯 交卷"}
          </button>
        )}
      </div>
    </div>
  );
}
