import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const MAX_DUE = 20;
const MAX_NEW_PER_DAY = 10;

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { searchParams } = req.nextUrl;
  const lang = searchParams.get("lang");
  const wordSetId = searchParams.get("setId");
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  // Count new cards studied today
  const newCardsToday = await prisma.cardReview.count({
    where: {
      userId,
      createdAt: { gte: todayStart },
      userVocab: { srsRecord: { repetitions: 0 } },
    },
  });

  const newAllowed = Math.max(0, MAX_NEW_PER_DAY - newCardsToday);

  const vocabWhere = {
    userId,
    ...(lang ? { language: lang } : {}),
    ...(wordSetId
      ? { word: { setWords: { some: { setId: wordSetId } } } }
      : {}),
  };

  // Due cards (already started, dueDate <= now)
  const dueCards = await prisma.userVocabulary.findMany({
    where: {
      ...vocabWhere,
      srsRecord: {
        repetitions: { gt: 0 },
        dueDate: { lte: now },
      },
    },
    include: {
      word: { include: { examples: true, translations: true } },
      srsRecord: true,
    },
    take: MAX_DUE,
  });

  // New cards (repetitions === 0)
  const newCards =
    newAllowed > 0
      ? await prisma.userVocabulary.findMany({
          where: {
            ...vocabWhere,
            srsRecord: { repetitions: 0 },
          },
          include: {
            word: { include: { examples: true, translations: true } },
            srsRecord: true,
          },
          take: newAllowed,
        })
      : [];

  const allCards = [...dueCards, ...newCards].slice(0, MAX_DUE);

  // Format into StudyCard shape
  const cards = allCards.map((v) => ({
    userVocabId: v.id,
    term: v.word?.term ?? v.customTerm ?? "",
    reading: v.word?.reading ?? v.customReading ?? null,
    definition: v.word?.definition ?? v.customDef ?? "",
    language: v.language,
    examples: (v.word?.examples ?? []).map((e) => ({
      sentence: e.sentence,
      translation: e.translation,
    })),
    srsRecord: v.srsRecord
      ? {
          easeFactor: v.srsRecord.easeFactor,
          interval: v.srsRecord.interval,
          repetitions: v.srsRecord.repetitions,
          dueDate: v.srsRecord.dueDate,
        }
      : null,
    isNew: (v.srsRecord?.repetitions ?? 0) === 0,
    mnemonic: v.mnemonic,
  }));

  // Shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  const nextDue = await prisma.sRSRecord.findFirst({
    where: {
      userId,
      dueDate: { gt: now },
      userVocab: { language: lang ?? undefined },
    },
    orderBy: { dueDate: "asc" },
    select: { dueDate: true },
  });

  return NextResponse.json({
    cards,
    newCardsToday,
    nextReviewAt: nextDue?.dueDate ?? null,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const body = await req.json();
  const { mode, language, wordSetId } = body;

  const session2 = await prisma.studySession.create({
    data: { userId, mode, language: language ?? "EN", wordSetId: wordSetId ?? null },
  });

  return NextResponse.json(session2, { status: 201 });
}
