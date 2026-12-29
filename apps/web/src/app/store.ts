import { create } from "zustand";
import type { AuthUser } from "@tactiscope/shared";
import type { Language } from "./i18n";

interface UiState {
  language: Language;
  theme: "dark" | "light";
  user: AuthUser | null;
  setLanguage: (language: Language) => void;
  setTheme: (theme: "dark" | "light") => void;
  setUser: (user: AuthUser | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  language: (localStorage.getItem("tactiscope-lang") as Language) || "en",
  theme: (localStorage.getItem("tactiscope-theme") as "dark" | "light") || "dark",
  user: null,
  setLanguage: (language) => {
    localStorage.setItem("tactiscope-lang", language);
    set({ language });
  },
  setTheme: (theme) => {
    localStorage.setItem("tactiscope-theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    set({ theme });
  },
  setUser: (user) => set({ user }),
}));
