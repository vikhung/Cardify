import { create } from "zustand";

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
    dueDate: string;
  } | null;
  isNew: boolean;
  mnemonic: string | null;
}

interface SessionState {
  sessionId: string | null;
  cards: StudyCard[];
  currentIndex: number;
  correctCount: number;
  totalXPEarned: number;
  mode: string;
  language: string;
  unlockedAchievements: string[];

  setSession: (sessionId: string, cards: StudyCard[], mode: string, language: string) => void;
  nextCard: () => void;
  recordResult: (correct: boolean, xp: number, unlocked: string[]) => void;
  reset: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  sessionId: null,
  cards: [],
  currentIndex: 0,
  correctCount: 0,
  totalXPEarned: 0,
  mode: "FLASHCARD",
  language: "EN",
  unlockedAchievements: [],

  setSession: (sessionId, cards, mode, language) =>
    set({ sessionId, cards, currentIndex: 0, correctCount: 0, totalXPEarned: 0, mode, language, unlockedAchievements: [] }),

  nextCard: () => set((s) => ({ currentIndex: s.currentIndex + 1 })),

  recordResult: (correct, xp, unlocked) =>
    set((s) => ({
      correctCount: s.correctCount + (correct ? 1 : 0),
      totalXPEarned: s.totalXPEarned + xp,
      unlockedAchievements: [...new Set([...s.unlockedAchievements, ...unlocked])],
    })),

  reset: () =>
    set({ sessionId: null, cards: [], currentIndex: 0, correctCount: 0, totalXPEarned: 0, unlockedAchievements: [] }),
}));
