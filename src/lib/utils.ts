import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Accent-strip + lowercase + collapse whitespace. Safe for null/undefined. */
export function normalizeForSearch(s: string): string {
  return (s ?? "")
    .replace(/[\u2018\u2019\u201B\u02BC\u02BB\u00B4`]/g, "'") // phone keyboards type curly ones
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}
