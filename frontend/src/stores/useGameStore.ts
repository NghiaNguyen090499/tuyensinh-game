/** Game state store - dùng chung cho hybrid mode WS sync. */
import { create } from "zustand";
import type { GameType } from "@/types/game";

interface GameStore {
  activeGame: GameType | null;
  setActiveGame: (g: GameType | null) => void;
  /** Trạng thái dùng chung khi sync qua WS (host broadcasts state, players + display nhận). */
  sharedState: Record<string, unknown>;
  setSharedState: (s: Record<string, unknown>) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  activeGame: null,
  setActiveGame: (activeGame) => set({ activeGame }),
  sharedState: {},
  setSharedState: (sharedState) => set({ sharedState }),
}));
