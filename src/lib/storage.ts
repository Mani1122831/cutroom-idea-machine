import type { GenerationRecord } from "./types";

const STORAGE_KEY = "cutroom_idea_machine_history_v1";
const MAX_HISTORY_ITEMS = 50;

export function loadHistory(): GenerationRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GenerationRecord =>
        item &&
        typeof item.id === "string" &&
        typeof item.createdAt === "string" &&
        item.request &&
        item.result &&
        Array.isArray(item.result.titles) &&
        typeof item.result.description === "string" &&
        Array.isArray(item.result.hashtags)
    );
  } catch {
    return [];
  }
}

export function saveHistory(records: GenerationRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = records.slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore quota errors gracefully
  }
}
