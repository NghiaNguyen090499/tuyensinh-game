/** Store cho session hiện tại (room hybrid mode). */
import { create } from "zustand";
import type { Session } from "@/types/session";

interface SessionStore {
  session: Session | null;
  setSession: (s: Session | null) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  session: null,
  setSession: (session) => set({ session }),
}));
