"use client";

import * as React from "react";
import type {
  PracticeStatus,
  UserClassificationOverride,
  UserProgressEntry,
  UserStateSnapshot,
} from "@/lib/types";

const STORAGE_KEY = "dsa-explorer-user-state-v1";
const CHANGE_EVENT = "dsa-explorer-state-changed";

interface StoredState {
  progress: Record<string, UserProgressEntry>;
  notes: Record<string, string>;
  overrides: Record<string, UserClassificationOverride>;
}

const EMPTY_STATE: StoredState = {
  progress: {},
  notes: {},
  overrides: {},
};

export const DEFAULT_PROGRESS: UserProgressEntry = {
  status: "Not Started",
  isBookmarked: false,
  attemptsCount: 0,
  completedAt: null,
  lastRevisedAt: null,
  updatedAt: "",
};

function readState(): StoredState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      progress: parsed.progress ?? {},
      notes: parsed.notes ?? {},
      overrides: parsed.overrides ?? {},
    };
  } catch {
    return EMPTY_STATE;
  }
}

function writeState(next: StoredState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function useUserState() {
  const [state, setState] = React.useState<StoredState>(EMPTY_STATE);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setState(readState());
    setHydrated(true);

    const onSync = () => setState(readState());
    window.addEventListener("storage", onSync);
    window.addEventListener(CHANGE_EVENT, onSync);
    return () => {
      window.removeEventListener("storage", onSync);
      window.removeEventListener(CHANGE_EVENT, onSync);
    };
  }, []);

  const updateProgress = React.useCallback(
    (
      problemId: string,
      patch: {
        status?: PracticeStatus;
        isBookmarked?: boolean;
        incrementAttempt?: boolean;
        markRevisedNow?: boolean;
      }
    ) => {
      const current = readState();
      const prev = current.progress[problemId] ?? { ...DEFAULT_PROGRESS };
      const now = new Date().toISOString();
      const nextStatus = patch.status ?? prev.status;

      const updated: UserProgressEntry = {
        status: nextStatus,
        isBookmarked: patch.isBookmarked ?? prev.isBookmarked,
        attemptsCount: patch.incrementAttempt
          ? prev.attemptsCount + 1
          : prev.attemptsCount,
        completedAt:
          nextStatus === "Solved"
            ? prev.completedAt ?? now
            : patch.status
              ? null
              : prev.completedAt,
        lastRevisedAt: patch.markRevisedNow ? now : prev.lastRevisedAt,
        updatedAt: now,
      };

      const next: StoredState = {
        ...current,
        progress: { ...current.progress, [problemId]: updated },
      };
      writeState(next);
      setState(next);
    },
    []
  );

  const saveNote = React.useCallback((problemId: string, content: string) => {
    const current = readState();
    const notes = { ...current.notes };
    if (content.trim()) notes[problemId] = content;
    else delete notes[problemId];
    const next: StoredState = { ...current, notes };
    writeState(next);
    setState(next);
  }, []);

  const saveOverride = React.useCallback(
    (problemId: string, override: Omit<UserClassificationOverride, "updatedAt">) => {
      const current = readState();
      const next: StoredState = {
        ...current,
        overrides: {
          ...current.overrides,
          [problemId]: { ...override, updatedAt: new Date().toISOString() },
        },
      };
      writeState(next);
      setState(next);
    },
    []
  );

  const exportSnapshot = React.useCallback((): UserStateSnapshot => {
    const current = readState();
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      progress: current.progress,
      notes: current.notes,
      overrides: current.overrides,
    };
  }, []);

  const importSnapshot = React.useCallback((raw: unknown) => {
    const parsed = raw as Partial<UserStateSnapshot>;
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid backup file.");
    }
    const next: StoredState = {
      progress: parsed.progress ?? {},
      notes: parsed.notes ?? {},
      overrides: parsed.overrides ?? {},
    };
    writeState(next);
    setState(next);
  }, []);

  const clearAll = React.useCallback(() => {
    writeState(EMPTY_STATE);
    setState(EMPTY_STATE);
  }, []);

  return {
    state,
    hydrated,
    updateProgress,
    saveNote,
    saveOverride,
    exportSnapshot,
    importSnapshot,
    clearAll,
  };
}

export function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
