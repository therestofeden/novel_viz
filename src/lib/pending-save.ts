import type { ReadingStatus } from "@/components/ReadingStatusControl";

/**
 * "Save to shelf" tapped while signed out (2026-12-21). The reader goes to
 * sign up and used to come back to a book that wasn't saved. The choice waits
 * here, in this browser, and PendingSave finishes it once they are signed in.
 */
export interface PendingSave {
  cacheKey: string;
  title: string;
  author: string;
  status: ReadingStatus;
  at: number;
}

const KEY = "nv:pending-save";
/** Long enough to sign up, short enough that it can't surprise anyone tomorrow. */
const KEEP_MS = 60 * 60 * 1000;

export function rememberSave(save: Omit<PendingSave, "at">, now = Date.now()): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...save, at: now } satisfies PendingSave));
  } catch {
    /* storage is off: they will have to tap Save again */
  }
}

export function readPendingSave(now = Date.now()): PendingSave | null {
  try {
    const p = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as PendingSave | null;
    if (!p || typeof p.cacheKey !== "string" || typeof p.title !== "string" || typeof p.at !== "number") return null;
    if (!["want", "reading", "finished"].includes(p.status)) return null;
    return now - p.at <= KEEP_MS && now >= p.at - 60_000 ? p : null;
  } catch {
    return null;
  }
}

export function clearPendingSave(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
