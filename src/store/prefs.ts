import { create } from "zustand";
import { DIFFICULTIES, type Difficulty } from "../engine/types.ts";

const KEY = "hqr-local-v1";

export interface HistoryEntry {
  code: string;
  at: number;
  role: "defuser" | "expert";
  result?: "win" | "loss";
}

interface SavedPrefs {
  introSeen: boolean;
  difficulty: Difficulty;
  muted: boolean;
  played: number;
  wins: number;
  losses: number;
  bestElapsed: Partial<Record<Difficulty, number>>;
  currentStreak: number;
  bestStreak: number;
  history: HistoryEntry[];
}

const empty: SavedPrefs = {
  introSeen: false,
  difficulty: "normal",
  muted: false,
  played: 0,
  wins: 0,
  losses: 0,
  bestElapsed: {},
  currentStreak: 0,
  bestStreak: 0,
  history: [],
};

function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === "string" && DIFFICULTIES.includes(value as Difficulty);
}

function load(): SavedPrefs {
  if (typeof localStorage === "undefined") return empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
    return {
      ...empty,
      ...parsed,
      difficulty: isDifficulty(parsed.difficulty) ? parsed.difficulty : "normal",
      bestElapsed: parsed.bestElapsed ?? {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 10) : [],
    };
  } catch {
    return empty;
  }
}

function save(state: SavedPrefs): void {
  if (typeof localStorage === "undefined") return;
  const data: SavedPrefs = {
    introSeen: state.introSeen,
    difficulty: state.difficulty,
    muted: state.muted,
    played: state.played,
    wins: state.wins,
    losses: state.losses,
    bestElapsed: state.bestElapsed,
    currentStreak: state.currentStreak,
    bestStreak: state.bestStreak,
    history: state.history,
  };
  localStorage.setItem(KEY, JSON.stringify(data));
}

interface PrefActions {
  markIntroSeen: () => void;
  setDifficulty: (difficulty: Difficulty) => void;
  toggleMuted: () => void;
  rememberCode: (code: string, role: HistoryEntry["role"]) => void;
  recordResult: (input: { code: string; result: "win" | "loss"; elapsed: number; difficulty: Difficulty }) => void;
}

export const usePrefs = create<SavedPrefs & PrefActions>((set) => ({
  ...load(),
  markIntroSeen: () =>
    set((state) => {
      const next = { ...state, introSeen: true };
      save(next);
      return next;
    }),
  setDifficulty: (difficulty) =>
    set((state) => {
      const next = { ...state, difficulty };
      save(next);
      return next;
    }),
  toggleMuted: () =>
    set((state) => {
      const next = { ...state, muted: !state.muted };
      save(next);
      return next;
    }),
  rememberCode: (code, role) =>
    set((state) => {
      const existing = state.history.find((item) => item.code === code);
      const history = [
        { code, at: Date.now(), role, result: existing?.result },
        ...state.history.filter((item) => item.code !== code),
      ].slice(0, 10);
      const next = { ...state, history };
      save(next);
      return next;
    }),
  recordResult: ({ code, result, elapsed, difficulty }) =>
    set((state) => {
      const recent = state.history[0];
      if (recent?.code === code && recent.result === result && Date.now() - recent.at < 8000) return state;
      const won = result === "win";
      const currentStreak = won ? state.currentStreak + 1 : 0;
      const bestElapsed = { ...state.bestElapsed };
      if (won && (bestElapsed[difficulty] === undefined || elapsed < bestElapsed[difficulty])) {
        bestElapsed[difficulty] = elapsed;
      }
      const history = [
        { code, at: Date.now(), role: "defuser" as const, result },
        ...state.history.filter((item) => item.code !== code),
      ].slice(0, 10);
      const next = {
        ...state,
        played: state.played + 1,
        wins: state.wins + (won ? 1 : 0),
        losses: state.losses + (won ? 0 : 1),
        currentStreak,
        bestStreak: Math.max(state.bestStreak, currentStreak),
        bestElapsed,
        history,
      };
      save(next);
      return next;
    }),
}));
