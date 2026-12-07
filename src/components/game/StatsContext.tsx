"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { AllStats, GameState, Puzzle, UserSettings } from "@/lib/types";
import {
  clearAllSavedData,
  createDefaultSettings,
  createEmptyAllStats,
  getBrowserStorage,
  isValidAllStats,
  isValidSettings,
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
  activeTab: "daily" | "unlimited";
  openStatsModal: (tab?: "daily" | "unlimited") => void;
  closeStatsModal: () => void;
  recordGameFinished: (state: GameState, puzzle: Puzzle) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetAllData: () => void;
}

const StatsContext = createContext<StatsContextValue | null>(null);

export function StatsProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<AllStats>(createEmptyAllStats);
  const [settings, setSettings] = useState<UserSettings>(createDefaultSettings);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"daily" | "unlimited">("daily");

  useEffect(() => {
    const storage = getBrowserStorage();
    if (!storage) {
      setStorageAvailable(false);
      return;
    }

    const statsRes = safeReadJson(storage, STORAGE_KEYS.stats, isValidAllStats);
    if (statsRes.data) {
      setStats(statsRes.data);
    }

    const settingsRes = safeReadJson(storage, STORAGE_KEYS.settings, isValidSettings);
    if (settingsRes.data) {
      setSettings(settingsRes.data);
    } else if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setSettings((prev) => ({ ...prev, reducedMotion: true }));
    }
  }, []);

  const openStatsModal = useCallback((tab: "daily" | "unlimited" = "daily") => {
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
      const storage = getBrowserStorage();
      safeWriteJson(storage, STORAGE_KEYS.settings, next);
      return next;
    });
  }, []);

  const resetAllData = useCallback(() => {
    const storage = getBrowserStorage();
    clearAllSavedData(storage);
    setStats(createEmptyAllStats());
    setSettings(createDefaultSettings());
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
