export type Language = "EN" | "JA";

export type StudyMode =
  | "FLASHCARD"
  | "MULTIPLE_CHOICE"
  | "TYPING"
  | "MATCHING"
  | "LISTENING"
  | "FILL_BLANK"
  | "CHALLENGE";

export type SRSRating = "AGAIN" | "HARD" | "GOOD" | "EASY";

export interface WordWithDetails {
  id: string;
  term: string;
  reading: string | null;
  language: string;
  definition: string;
  partOfSpeech: string | null;
  examples: { id: string; sentence: string; translation: string | null }[];
  translations: { id: string; targetLang: string; translation: string }[];
  tags: { id: string; tag: string }[];
}

export interface UserVocabWithSRS {
  id: string;
  userId: string;
  wordId: string | null;
  customTerm: string | null;
  customDef: string | null;
  customReading: string | null;
  language: string;
  notes: string | null;
  mnemonic: string | null;
  word: WordWithDetails | null;
  srsRecord: {
    id: string;
    easeFactor: number;
    interval: number;
    repetitions: number;
    dueDate: Date;
    lastReviewedAt: Date | null;
    totalReviews: number;
    correctReviews: number;
  } | null;
}

export interface StudyCard {
  userVocabId: string;
  term: string;
  reading: string | null;
  definition: string;
  language: string;
  examples: { sentence: string; translation: string | null }[];
  srsRecord: {
    easeFactor: number;
    interval: number;
    repetitions: number;
    dueDate: Date;
  } | null;
  isNew: boolean;
  mnemonic: string | null;
}

export interface DashboardStats {
  currentStreak: number;
  longestStreak: number;
  totalXP: number;
  level: number;
  cardsdue: number;
  newCardsToday: number;
  totalVocab: number;
  sessionCount: number;
}

export interface AchievementWithStatus {
  id: string;
  slug: string;
  nameEn: string;
  nameJa: string;
  descEn: string;
  descJa: string;
  icon: string;
  xpReward: number;
  category: string;
  threshold: number;
  unlocked: boolean;
  unlockedAt: Date | null;
  seen: boolean;
}
