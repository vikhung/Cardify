import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getDialoguesByLevel, type JLPTLevel } from "@/lib/jlpt-dialogues";
import DialoguePlayer from "./DialoguePlayer";

export default async function DialoguePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user!.id! },
    select: { jlptLevel: true },
  });
  const level = (user?.jlptLevel ?? "N5") as JLPTLevel;
  const dialogues = getDialoguesByLevel(level);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">💬</span>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">對話挑戰</h1>
          <span className="text-xs font-bold px-2 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
            {level}
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          依你的等級精選對話範例，每段對話附有中文翻譯與重點單字
        </p>
      </div>

      {dialogues.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-4">🚧</p>
          <p className="text-slate-500 dark:text-slate-400">此等級的對話內容即將上線，敬請期待！</p>
        </div>
      ) : (
        <DialoguePlayer dialogues={dialogues} />
      )}
    </div>
  );
}
