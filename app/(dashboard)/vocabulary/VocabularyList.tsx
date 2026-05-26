"use client";

import { useState } from "react";
import Link from "next/link";
import PronunciationButton from "@/components/pronunciation/PronunciationButton";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface VocabItem {
  id: string;
  language: string;
  customTerm: string | null;
  customDef: string | null;
  customReading: string | null;
  notes: string | null;
  word: {
    term: string;
    reading: string | null;
    definition: string;
    partOfSpeech: string | null;
    translations: { targetLang: string; translation: string }[];
  } | null;
  srsRecord: {
    interval: number;
    repetitions: number;
    easeFactor: number;
    dueDate: string;
  } | null;
}

interface Props {
  initialVocab: VocabItem[];
}

export default function VocabularyList({ initialVocab }: Props) {
  const router = useRouter();
  const [vocab, setVocab] = useState(initialVocab);
  const [filter, setFilter] = useState<"ALL" | "EN" | "JA">("ALL");
  const [search, setSearch] = useState("");

  const filtered = vocab.filter((v) => {
    const term = v.word?.term ?? v.customTerm ?? "";
    const matchLang = filter === "ALL" || v.language === filter;
    const matchSearch =
      !search ||
      term.toLowerCase().includes(search.toLowerCase()) ||
      (v.word?.definition ?? v.customDef ?? "")
        .toLowerCase()
        .includes(search.toLowerCase());
    return matchLang && matchSearch;
  });

  async function handleDelete(id: string) {
    if (!confirm("確定要刪除這個單字嗎？")) return;
    const res = await fetch(`/api/vocabulary/${id}`, { method: "DELETE" });
    if (res.ok) {
      setVocab((prev) => prev.filter((v) => v.id !== id));
      toast.success("單字已刪除");
      router.refresh();
    } else {
      toast.error("刪除失敗");
    }
  }

  function getSRSLabel(srs: VocabItem["srsRecord"]) {
    if (!srs || srs.repetitions === 0) return { label: "新", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" };
    const due = new Date(srs.dueDate) <= new Date();
    if (due) return { label: "待複習", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" };
    if (srs.interval >= 21) return { label: "已熟悉", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" };
    return { label: "學習中", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" };
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <input
          type="search"
          placeholder="搜尋單字..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {(["ALL", "EN", "JA"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setFilter(l)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === l
                ? "bg-indigo-600 text-white"
                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-600"
            }`}
          >
            {l === "ALL" ? "全部" : l === "EN" ? "英文" : "日文"}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-slate-400 dark:text-slate-500">
          <p className="text-4xl mb-2">📭</p>
          <p>沒有符合的單字</p>
        </div>
      )}

      <div className="grid gap-3">
        {filtered.map((v) => {
          const term = v.word?.term ?? v.customTerm ?? "";
          const reading = v.word?.reading ?? v.customReading;
          const definition = v.word?.definition ?? v.customDef ?? "";
          const translation =
            v.word?.translations.find(
              (t) => t.targetLang === (v.language === "EN" ? "JA" : "EN")
            )?.translation ?? "";
          const { label, color } = getSRSLabel(v.srsRecord);

          return (
            <div
              key={v.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex items-start gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-lg">
                    {term}
                  </span>
                  {reading && (
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      ({reading})
                    </span>
                  )}
                  <PronunciationButton
                    text={term}
                    language={v.language}
                    size="sm"
                  />
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${color}`}
                  >
                    {label}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                    {v.language}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-sm mt-1">
                  {definition}
                </p>
                {translation && (
                  <p className="text-indigo-600 dark:text-indigo-400 text-sm">
                    {translation}
                  </p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <Link
                  href={`/vocabulary/${v.id}`}
                  className="text-xs px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                >
                  詳情
                </Link>
                <button
                  onClick={() => handleDelete(v.id)}
                  className="text-xs px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  刪除
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
