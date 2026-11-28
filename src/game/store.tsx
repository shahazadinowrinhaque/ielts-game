import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { setSoundEnabled } from "./audio.ts";
import { levelById } from "./content.ts";
import { applyAttempt, buyItem, emptyDaily, freshSave, markBangla, recordDuel, sanitizeSave, todayISO } from "./logic.ts";
import { toast } from "./toast.ts";
import { DEFAULT_MODEL, KEY_STORAGE, SAVE_KEY, type AttemptInput, type ResultView, type SaveData, type ShopItem, type ThemeId } from "./types.ts";

interface GameApi {
  save: SaveData;
  apiKey: string;
  setApiKey: (value: string) => void;
  welcome: () => void;
  finish: (attempt: AttemptInput) => ResultView;
  buy: (item: ShopItem) => void;
  setBangla: (on: boolean) => void;
  setSound: (on: boolean) => void;
  setModel: (model: string) => void;
  setTheme: (theme: ThemeId) => void;
  duel: (margin: number) => void;
  reset: () => void;
  exportSave: () => void;
  importSave: (file: File) => Promise<void>;
}

const GameContext = createContext<GameApi | null>(null);

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    return sanitizeSave(JSON.parse(raw)) ?? freshSave();
  } catch {
    return freshSave();
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData>(loadSave);
  const [apiKey, setApiKeyState] = useState(() => localStorage.getItem(KEY_STORAGE) ?? "");

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  }, [save]);

  useEffect(() => {
    localStorage.setItem(KEY_STORAGE, apiKey);
  }, [apiKey]);

  useEffect(() => {
    setSoundEnabled(save.settings.sound);
    document.documentElement.dataset.theme = save.theme;
    document.documentElement.classList.toggle("dark", save.theme !== "tea");
    const themeColor = save.theme === "tea" ? "#f4e7d0" : save.theme === "lanterns" ? "#1a120c" : save.theme === "monsoon" ? "#0e1f1c" : "#102033";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
  }, [save.settings.sound, save.theme]);

  useEffect(() => {
    const today = todayISO();
    if (save.daily.date !== today) setSave((current) => ({ ...current, daily: emptyDaily(today) }));
  }, [save.daily.date]);

  const api = useMemo<GameApi>(() => ({
    save,
    apiKey,
    setApiKey: (value) => setApiKeyState(value.trim()),
    welcome: () => setSave((current) => current.welcomed ? current : {
      ...current,
      welcomed: true,
      coins: current.coins + 40,
      stats: { ...current.stats, coinsEarned: current.stats.coinsEarned + 40 },
    }),
    finish: (attempt) => {
      const level = levelById(attempt.levelId);
      const held: { result: ResultView | null } = { result: null };
      setSave((current) => {
        const applied = applyAttempt(current, attempt, level);
        held.result = applied.result;
        return applied.save;
      });
      if (!held.result) throw new Error("Could not record the round.");
      if (held.result.questBonus > 0) toast(`Daily quest cleared. +${held.result.questBonus} coins.`);
      return held.result;
    },
    buy: (item) => {
      let message = "";
      setSave((current) => {
        const outcome = buyItem(current, item);
        if ("error" in outcome) {
          message = outcome.error;
          return current;
        }
        message = outcome.message;
        return outcome.save;
      });
      if (message) toast(message);
    },
    setBangla: (on) => setSave((current) => {
      const next = { ...current, settings: { ...current.settings, bangla: on } };
      return on ? markBangla(next) : next;
    }),
    setSound: (on) => setSave((current) => ({ ...current, settings: { ...current.settings, sound: on } })),
    setModel: (model) => setSave((current) => ({
      ...current,
      settings: { ...current.settings, model: model.trim() || DEFAULT_MODEL },
    })),
    setTheme: (theme) => setSave((current) => ({ ...current, theme })),
    duel: (margin) => {
      setSave((current) => recordDuel(current, margin > 0));
      toast(margin > 0 ? "You took the round. +24 coins." : margin === 0 ? "A draw. +6 coins for the fight." : "Nowrin takes this one. +6 coins for showing up.");
    },
    reset: () => setSave((current) => {
      const next = freshSave();
      next.welcomed = true;
      next.settings = { ...current.settings };
      return next;
    }),
    exportSave: () => {
      const blob = new Blob([JSON.stringify({ ...save, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ielts-quest-${todayISO()}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast("Progress downloaded. The API key stays on this phone.");
    },
    importSave: async (file) => {
      const text = await file.text();
      const parsed = sanitizeSave(JSON.parse(text));
      if (!parsed) {
        toast("That file is not an IELTS Quest save.");
        return;
      }
      parsed.welcomed = true;
      setSave(parsed);
      toast("Progress restored.");
    },
  }), [apiKey, save]);

  return <GameContext.Provider value={api}>{children}</GameContext.Provider>;
}

export function useGame(): GameApi {
  const api = useContext(GameContext);
  if (!api) throw new Error("useGame must be used inside GameProvider");
  return api;
}
