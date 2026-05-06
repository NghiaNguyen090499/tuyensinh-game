/** Store cho thông tin thí sinh hiện tại (persist trong localStorage). */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Player } from "@/types/player";

interface PlayerStore {
  player: Player | null;
  setPlayer: (player: Player) => void;
  clearPlayer: () => void;
}

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set) => ({
      player: null,
      setPlayer: (player) => set({ player }),
      clearPlayer: () => set({ player: null }),
    }),
    { name: "tuyensinh.player" }
  )
);
