"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { AllStats, GameState, Puzzle, StatsBucketKey, UserSettings } from "@/lib/types";
import {
  clearAllSavedData,
  createDefaultSettings,
  createEmptyAllStats,
  getBrowserStorage,
  isValidAllStats,
  isValidSettings,
  normalizeAllStats,
  normalizeSettings,
  recordFinishedGameStats,
  safeReadJson,
  safeWriteJson,
  STORAGE_KEYS,
} from "@/lib/storage";

interface StatsContextValue {
  stats: AllStats;
  settings: UserSettings;
  storageAvailable: boolean;
  isModalOpen: boolean;
  activeTab: StatsBucketKey;
  openStatsModal: (tab?: StatsBucketKey) => void;
  closeStatsModal: () => void;
  recordGameFinished: (state: GameState, puzzle: Puzzle) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  resetAllData: () => void;
}

const StatsContext = createContext<StatsContextValue | null>(null);

function applyThemeToDocument(theme: "light" | "dark") {
  if (typeof document === "undefined") return;
  if (theme === "dark") {
    document.documentElement.dataset.theme = "dark";
  } else {
    delete document.documentElement.dataset.theme;
  }
}

export function StatsProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<AllStats>(createEmptyAllStats);
  const [settings, setSettings] = useState<UserSettings>(createDefaultSettings);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<StatsBucketKey>("daily");

  useEffect(() => {
    const storage = getBrowserStorage();
    if (!storage) {
      setStorageAvailable(false);
      return;
    }

    const statsRes = safeReadJson(storage, STORAGE_KEYS.stats, isValidAllStats);
    if (statsRes.data) {
      setStats(normalizeAllStats(statsRes.data));
    }

    const settingsRes = safeReadJson(storage, STORAGE_KEYS.settings, isValidSettings);
    if (settingsRes.data) {
      const normalized = normalizeSettings(settingsRes.data);
      setSettings(normalized);
      applyThemeToDocument(normalized.theme);
    } else if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setSettings((prev) => ({ ...prev, reducedMotion: true }));
    }
  }, []);

  const openStatsModal = useCallback((tab: StatsBucketKey = "daily") => {
    setActiveTab(tab);
    setIsModalOpen(true);
  }, []);

  const closeStatsModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const recordGameFinished = useCallback((gameState: GameState, puzzle: Puzzle) => {
    setStats((prev) => {
      const next = recordFinishedGameStats(prev, gameState, puzzle);
      if (next !== prev) {
        const storage = getBrowserStorage();
        safeWriteJson(storage, STORAGE_KEYS.stats, next);
      }
      return next;
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next: UserSettings = { ...prev, ...patch };
      if (patch.theme) {
        applyThemeToDocument(patch.theme);
      }
      const storage = getBrowserStorage();
      safeWriteJson(storage, STORAGE_KEYS.settings, next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const nextTheme = prev.theme === "dark" ? "light" : "dark";
      const next: UserSettings = { ...prev, theme: nextTheme };
      applyThemeToDocument(nextTheme);
      const storage = getBrowserStorage();
      safeWriteJson(storage, STORAGE_KEYS.settings, next);
      return next;
    });
  }, []);

  const resetAllData = useCallback(() => {
    const storage = getBrowserStorage();
    clearAllSavedData(storage);
    const defaults = createDefaultSettings();
    setStats(createEmptyAllStats());
    setSettings(defaults);
    applyThemeToDocument(defaults.theme);
  }, []);

  return (
    <StatsContext.Provider
      value={{
        stats,
        settings,
        storageAvailable,
        isModalOpen,
        activeTab,
        openStatsModal,
        closeStatsModal,
        recordGameFinished,
        updateSettings,
        toggleTheme,
        resetAllData,
      }}
    >
      {children}
    </StatsContext.Provider>
  );
}

export function useStats(): StatsContextValue {
  const ctx = useContext(StatsContext);
  if (!ctx) {
    throw new Error("useStats must be used inside StatsProvider");
  }
  return ctx;
}
