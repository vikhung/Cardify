export type SRSRating = "AGAIN" | "HARD" | "GOOD" | "EASY";

export interface SRSRecord {
  easeFactor: number;
  interval: number;
  repetitions: number;
}

export interface SRSResult {
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueDate: Date;
}

const RATING_QUALITY: Record<SRSRating, number> = {
  AGAIN: 0,
  HARD: 1,
  GOOD: 3,
  EASY: 5,
};

export const XP_BY_RATING: Record<SRSRating, number> = {
  AGAIN: 0,
  HARD: 2,
  GOOD: 5,
  EASY: 8,
};

export function calculateNextReview(
  record: SRSRecord,
  rating: SRSRating
): SRSResult {
  const quality = RATING_QUALITY[rating];
  let { easeFactor, interval, repetitions } = record;

  if (quality < 2) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  if (quality === 5) {
    interval = Math.round(interval * 1.3);
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + interval);

  return { easeFactor, interval, repetitions, dueDate };
}

export function getXP(rating: SRSRating, currentStreak: number): number {
  const base = XP_BY_RATING[rating];
  const streakBonus = currentStreak >= 7 && rating !== "AGAIN" ? 2 : 0;
  return base + streakBonus;
}
