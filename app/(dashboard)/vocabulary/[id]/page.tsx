import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import PronunciationButton from "@/components/pronunciation/PronunciationButton";

export default async function VocabDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;

  const vocab = await prisma.userVocabulary.findUnique({
    where: { id },
    include: {
      word: {
        include: { examples: true, translations: true, tags: true },
      },
      srsRecord: true,
    },
  });

  if (!vocab || vocab.userId !== session!.user!.id!) notFound();

  const term = vocab.word?.term ?? vocab.customTerm ?? "";
  const reading = vocab.word?.reading ?? vocab.customReading;
  const definition = vocab.word?.definition ?? vocab.customDef ?? "";
  const translation =
    vocab.word?.translations.find(
      (t) => t.targetLang === (vocab.language === "EN" ? "JA" : "EN")
    )?.translation ?? "";
  const examples = vocab.word?.examples ?? [];
  const srs = vocab.srsRecord;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/vocabulary"
          className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          ← 返回
        </Link>
      </div>

      {/* Main card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">
                {term}
              </h1>
              <PronunciationButton text={term} language={vocab.language} />
            </div>
            {reading && (
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                {reading}
              </p>
            )}
          </div>
          <span className="text-sm px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
            {vocab.language}
          </span>
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-slate-700 dark:text-slate-200">{definition}</p>
          {translation && (
            <p className="text-indigo-600 dark:text-indigo-400 font-medium">
              {translation}
            </p>
          )}
        </div>

        {vocab.word?.tags && vocab.word.tags.length > 0 && (
          <div className="flex gap-2 flex-wrap mt-4">
            {vocab.word.tags.map((t) => (
              <span
                key={t.id}
                className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full"
              >
                {t.tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Examples */}
      {examples.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-3">
            例句
          </h2>
          <div className="space-y-3">
            {examples.map((ex) => (
              <div key={ex.id}>
                <div className="flex items-start gap-2">
                  <PronunciationButton
                    text={ex.sentence}
                    language={vocab.language}
                    size="sm"
                  />
                  <p className="text-slate-700 dark:text-slate-200">
                    {ex.sentence}
                  </p>
                </div>
                {ex.translation && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 ml-8">
                    {ex.translation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SRS info */}
      {srs && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-700 dark:text-slate-200 mb-3">
            學習狀態
          </h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {srs.repetitions}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                複習次數
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {srs.interval}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                間隔天數
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {srs.easeFactor.toFixed(1)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                難易係數
              </p>
            </div>
          </div>
          <p className="text-sm text-center text-slate-500 dark:text-slate-400 mt-3">
            下次複習：
            {new Date(srs.dueDate).toLocaleDateString("zh-TW")}
          </p>
        </div>
      )}

      {/* Notes */}
      {vocab.notes && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-2xl p-4 border border-yellow-200 dark:border-yellow-800">
          <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-1">
            📝 備註
          </p>
          <p className="text-slate-700 dark:text-slate-200">{vocab.notes}</p>
        </div>
      )}
    </div>
  );
}
