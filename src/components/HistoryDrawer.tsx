"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Film,
  FlaskConical,
  Music2,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { GenerationRecord } from "@/lib/types";

interface HistoryDrawerProps {
  open: boolean;
  records: GenerationRecord[];
  onClose: () => void;
  onSelect: (record: GenerationRecord) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function HistoryDrawer({
  open,
  records,
  onClose,
  onSelect,
  onToggleFavorite,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const [query, setQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      if (onlyFavorites && !rec.favorite) return false;
      if (!q) return true;
      return (
        rec.request.topic.toLowerCase().includes(q) ||
        rec.request.genre.toLowerCase().includes(q) ||
        rec.request.tone.toLowerCase().includes(q) ||
        rec.result.titles.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [records, query, onlyFavorites]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Generation history"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col border-l border-white/[0.1] bg-charcoal-950/95 shadow-[0_0_60px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink-primary">
                  Generation History
                </h2>
                <p className="font-mono text-[11px] text-ink-muted">
                  Saved locally in your browser
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close history"
                className="focus-studio flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-ink-secondary hover:bg-white/[0.06] hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 border-b border-white/[0.07] px-5 py-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search concepts, genres, or titles..."
                  aria-label="Search history"
                  className="focus-studio w-full rounded-xl border border-white/[0.1] bg-charcoal-900 py-2 pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-muted"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setOnlyFavorites(false)}
                    className={`focus-studio rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      !onlyFavorites
                        ? "bg-white/10 text-ink-primary"
                        : "text-ink-muted hover:text-ink-primary"
                    }`}
                  >
                    All ({records.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyFavorites(true)}
                    className={`focus-studio inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      onlyFavorites
                        ? "bg-studio-orange/20 text-studio-orange"
                        : "text-ink-muted hover:text-ink-primary"
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    Favorites ({records.filter((r) => r.favorite).length})
                  </button>
                </div>
                {records.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="focus-studio text-xs text-ink-muted transition-colors hover:text-red-400"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {filtered.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <Clock className="mb-3 h-7 w-7 text-ink-muted" />
                  <p className="text-sm font-medium text-ink-secondary">
                    {records.length === 0
                      ? "No saved generations yet"
                      : "No matches found"}
                  </p>
                  <p className="mt-1 max-w-[240px] text-xs text-ink-muted">
                    {records.length === 0
                      ? "Completed runs are saved here automatically so you can revisit them anytime."
                      : "Try another search term or switch back to All."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((rec) => (
                    <div
                      key={rec.id}
                      className="group rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 transition-colors hover:border-studio-orange/40 hover:bg-white/[0.04]"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                          {rec.request.format === "song" ? (
                            <Music2 className="h-3 w-3 text-studio-orange" />
                          ) : (
                            <Film className="h-3 w-3 text-studio-orange" />
                          )}
                          <span>{rec.request.genre}</span>
                          {rec.source === "sample" && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-amber-400/15 px-1.5 py-0.5 text-[9px] text-amber-300">
                              <FlaskConical className="h-2.5 w-2.5" />
                              Sample
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(rec.id)}
                            aria-label={
                              rec.favorite
                                ? "Remove from favorites"
                                : "Add to favorites"
                            }
                            className="focus-studio rounded-md p-1 text-ink-muted transition-colors hover:bg-white/10 hover:text-amber-300"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                rec.favorite
                                  ? "fill-amber-400 text-amber-400"
                                  : ""
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(rec.id)}
                            aria-label="Delete history item"
                            className="focus-studio rounded-md p-1 text-ink-muted transition-colors hover:bg-white/10 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelect(rec)}
                        className="focus-studio block w-full rounded-lg text-left"
                      >
                        <p className="line-clamp-1 font-display text-sm font-semibold text-ink-primary group-hover:text-white">
                          {rec.result.titles[0] || "Untitled concept"}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                          {rec.request.topic}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-ink-muted">
                          <span>
                            {rec.request.tone} · {rec.request.language}
                          </span>
                          <span>{formatTime(rec.createdAt)}</span>
                        </div>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
