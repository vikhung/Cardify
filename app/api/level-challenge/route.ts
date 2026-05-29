import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getWordsByLevel, type JLPTLevel, type JLPTWord } from "@/lib/jlpt-words";

export type QuestionType = "multiple-choice" | "fill-blank" | "listening";

export interface ChallengeQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  correctAnswer: string;
  options?: string[];
  audioText?: string;
  wordId: string;
  hint?: string;  // kanji form, shown after answering
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildOptions(correct: string, pool: JLPTWord[], keyFn: (w: JLPTWord) => string): string[] {
  const distractors = shuffleArray(pool.filter((w) => keyFn(w) !== correct))
    .slice(0, 3)
    .map(keyFn);
  return shuffleArray([correct, ...distractors]);
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { jlptLevel: true },
  });
  const level = (user?.jlptLevel ?? "N5") as JLPTLevel;
  const words = getWordsByLevel(level);

  if (words.length < 4) {
    return NextResponse.json({ error: "Not enough words for this level" }, { status: 400 });
  }

  const selected = shuffleArray(words).slice(0, 10);
  const types: QuestionType[] = shuffleArray([
    "multiple-choice", "multiple-choice", "multiple-choice", "multiple-choice",
    "fill-blank", "fill-blank", "fill-blank",
    "listening", "listening", "listening",
  ]);

  const questions: ChallengeQuestion[] = selected.map((word, i) => {
    const type = types[i];

    if (type === "multiple-choice") {
      return {
        id: `q${i}`,
        type,
        // Use reading (hiragana) only — no kanji
        prompt: `「${word.reading}」は何の意味ですか？`,
        correctAnswer: word.meaning,
        options: buildOptions(word.meaning, words, (w) => w.meaning),
        wordId: word.id,
        hint: word.term,  // kanji shown as hint after answering
      };
    }

    if (type === "fill-blank") {
      return {
        id: `q${i}`,
        type,
        prompt: `「${word.meaning}」（${word.partOfSpeech}）的日文讀音是？`,
        correctAnswer: word.reading,
        wordId: word.id,
        hint: word.term,
      };
    }

    // listening — play hiragana reading via TTS, pick Chinese meaning
    return {
      id: `q${i}`,
      type,
      prompt: `聽音辨義：點擊播放後，選出正確的中文意思`,
      correctAnswer: word.meaning,
      options: buildOptions(word.meaning, words, (w) => w.meaning),
      audioText: word.reading,
      wordId: word.id,
      hint: word.term,
    };
  });

  return NextResponse.json({ questions, level });
}
