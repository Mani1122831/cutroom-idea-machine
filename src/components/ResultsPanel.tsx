"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FlaskConical,
  Hash,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import type { GeneratedContent } from "@/lib/types";

interface ResultsPanelProps {
  result: GeneratedContent | null;
  source: "gemini" | "sample" | null;
  model?: string;
  isLoading: boolean;
  error: { message: string; sampleAvailable?: boolean } | null;
  isEditing: boolean;
  onToggleEdit: () => void;
  onUpdateTitle: (index: number, value: string) => void;
  onUpdateDescription: (value: string) => void;
  onAddHashtag: (tag: string) => void;
  onRemoveHashtag: (index: number) => void;
  onCopyText: (text: string, label: string, keyId: string) => void;
  copiedKey: string | null;
  onCopyEverything: () => void;
  onDownload: () => void;
  onRegenerate: () => void;
  onTrySampleMode: () => void;
  onResetEdits?: () => void;
  hasEdits?: boolean;
}

export function ResultsPanel({
  result,
  source,
  model,
  isLoading,
  error,
  isEditing,
  onToggleEdit,
  onUpdateTitle,
  onUpdateDescription,
  onAddHashtag,
  onRemoveHashtag,
  onCopyText,
  copiedKey,
  onCopyEverything,
  onDownload,
  onRegenerate,
  onTrySampleMode,
  onResetEdits,
  hasEdits,
}: ResultsPanelProps) {
  const [newTag, setNewTag] = useState("");

  const handleAddTag = () => {
    const trimmed = newTag.trim().replace(/^#+/, "").replace(/\s+/g, "");
    if (!trimmed) return;
    onAddHashtag(`#${trimmed}`);
    setNewTag("");
  };

  if (isLoading) {
    return (
      <div className="studio-panel flex min-h-[520px] flex-col justify-between rounded-2xl p-6">
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-studio-orange" />
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-studio-orange">
                Generating Package
              </span>
            </div>
            <span className="font-mono text-[11px] text-ink-muted">
              02 / OUTPUT
            </span>
          </div>

          <div className="space-y-4">
            <div className="h-3.5 w-32 animate-pulse rounded bg-white/[0.08]" />
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-12 w-full animate-pulse rounded-xl border border-white/[0.05] bg-white/[0.04]"
                style={{ animationDelay: `${i * 90}ms` }}
              />
            ))}
            <div className="mt-6 h-3.5 w-40 animate-pulse rounded bg-white/[0.08]" />
            <div className="h-32 w-full animate-pulse rounded-xl border border-white/[0.05] bg-white/[0.04]" />
            <div className="mt-6 h-3.5 w-28 animate-pulse rounded bg-white/[0.08]" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="h-8 w-20 animate-pulse rounded-full bg-white/[0.05]"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="h-1 bg-gradient-to-r from-studio-orange via-amber-400 to-studio-orange"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="alert"
            className="rounded-2xl border border-red-500/30 bg-red-950/25 p-5 backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <div className="flex-1">
                <h3 className="font-display text-sm font-semibold text-red-200">
                  Live generation unavailable
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-red-200/80">
                  {error.message}
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={onRegenerate}
                    className="focus-studio inline-flex items-center gap-1.5 rounded-full border border-red-300/25 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry Live API
                  </button>
                  {error.sampleAvailable && (
                    <button
                      type="button"
                      onClick={onTrySampleMode}
                      className="focus-studio inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3.5 py-1.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/40 hover:bg-amber-400/30"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      Preview in Sample Mode
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!result ? (
        <div className="studio-panel flex min-h-[520px] flex-col items-center justify-center rounded-2xl p-8 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-studio-orange/25 bg-studio-orange/10 text-studio-orange shadow-[0_0_40px_rgba(255,94,26,0.18)]">
            <Sparkles className="h-6 w-6" />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
            02 / Studio Output
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
            Ready when you roll
          </h3>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-secondary">
            Enter a song or short film concept on the left—or click one of the
            inspiration reels above—to generate five YouTube titles, a
            structured description, and 10–15 curated hashtags.
          </p>
          <div className="mt-7 grid w-full max-w-md grid-cols-3 gap-2.5 text-left">
            {[
              { label: "Titles", meta: "5 options" },
              { label: "Description", meta: "Hook + CTA" },
              { label: "Hashtags", meta: "10–15 tags" },
            ].map((spec) => (
              <div
                key={spec.label}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
              >
                <p className="text-xs font-medium text-ink-primary">
                  {spec.label}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                  {spec.meta}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <motion.div
          key={source === "sample" ? "sample-result" : "live-result"}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          {/* Output action bar */}
          <div className="studio-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              {source === "sample" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/12 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  <FlaskConical className="h-3 w-3" />
                  Sample Mode — Demo Output
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Gemini Live{model ? ` · ${model}` : ""}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleEdit}
                className={`focus-studio inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isEditing
                    ? "border-studio-orange bg-studio-orange/15 text-studio-orange"
                    : "border-white/[0.1] bg-white/[0.03] text-ink-secondary hover:border-white/[0.2] hover:text-ink-primary"
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                {isEditing ? "Done Editing" : "Edit"}
              </button>
              {hasEdits && onResetEdits && (
                <button
                  type="button"
                  onClick={onResetEdits}
                  className="focus-studio inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-white/[0.2] hover:text-ink-primary"
                  title="Revert manual edits"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={onRegenerate}
                className="focus-studio inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-white/[0.2] hover:text-ink-primary"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={onDownload}
                className="focus-studio inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-white/[0.2] hover:text-ink-primary"
              >
                <Download className="h-3.5 w-3.5" />
                .txt
              </button>
              <button
                type="button"
                onClick={onCopyEverything}
                className="focus-studio inline-flex items-center gap-1.5 rounded-lg bg-studio-orange px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-studio-orange-hover"
              >
                {copiedKey === "all" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Copy All
              </button>
            </div>
          </div>

          {/* Section 1: YouTube Titles */}
          <section className="studio-panel rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-studio-orange">01</span>
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  YouTube Titles
                </h3>
                <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                  {result.titles.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    result.titles.map((t, i) => `${i + 1}. ${t}`).join("\n"),
                    "All titles copied",
                    "titles-all"
                  )
                }
                className="focus-studio inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
              >
                {copiedKey === "titles-all" ? (
                  <Check className="h-3.5 w-3.5 text-studio-orange" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Copy list
              </button>
            </div>

            <div className="space-y-2.5">
              {result.titles.map((title, idx) => {
                const keyId = `title-${idx}`;
                const copied = copiedKey === keyId;
                return (
                  <div
                    key={idx}
                    className="group flex items-start gap-3 rounded-xl border border-white/[0.07] bg-charcoal-950/60 px-3.5 py-3 transition-colors hover:border-white/[0.16]"
                  >
                    <span className="mt-0.5 font-mono text-xs font-medium text-ink-muted">
                      0{idx + 1}
                    </span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => onUpdateTitle(idx, e.target.value)}
                        aria-label={`Edit title ${idx + 1}`}
                        className="focus-studio flex-1 rounded-md border border-white/[0.1] bg-charcoal-900 px-2.5 py-1 text-sm text-ink-primary"
                      />
                    ) : (
                      <p className="flex-1 text-sm font-medium leading-snug text-ink-primary">
                        {title}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onCopyText(title, `Title ${idx + 1} copied`, keyId)}
                      className="focus-studio flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-transparent text-ink-muted transition-colors hover:border-white/[0.12] hover:bg-white/[0.06] hover:text-studio-orange"
                      aria-label={`Copy title ${idx + 1}`}
                      title="Copy title"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-studio-orange" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 2: YouTube Description */}
          <section className="studio-panel rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-studio-orange">02</span>
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  YouTube Description
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    result.description,
                    "Description copied",
                    "description"
                  )
                }
                className="focus-studio inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
              >
                {copiedKey === "description" ? (
                  <Check className="h-3.5 w-3.5 text-studio-orange" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Copy description
              </button>
            </div>

            {isEditing ? (
              <textarea
                rows={7}
                value={result.description}
                onChange={(e) => onUpdateDescription(e.target.value)}
                aria-label="Edit YouTube description"
                className="focus-studio w-full resize-y rounded-xl border border-white/[0.12] bg-charcoal-950/80 p-4 text-sm leading-relaxed text-ink-primary"
              />
            ) : (
              <div className="whitespace-pre-wrap rounded-xl border border-white/[0.07] bg-charcoal-950/60 p-4 text-sm leading-relaxed text-ink-secondary">
                {result.description}
              </div>
            )}

            <div className="mt-2.5 flex items-center justify-end gap-3 font-mono text-[11px] text-ink-muted">
              <span>
                {result.description.trim().split(/\s+/).filter(Boolean).length} words
              </span>
              <span>·</span>
              <span>{result.description.length} chars</span>
            </div>
          </section>

          {/* Section 3: Hashtags */}
          <section className="studio-panel rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-studio-orange">03</span>
                <h3 className="font-display text-base font-semibold text-ink-primary">
                  Hashtags
                </h3>
                <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                  {result.hashtags.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    result.hashtags.join(" "),
                    "All hashtags copied",
                    "hashtags"
                  )
                }
                className="focus-studio inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
              >
                {copiedKey === "hashtags" ? (
                  <Check className="h-3.5 w-3.5 text-studio-orange" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                Copy hashtags
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {result.hashtags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-charcoal-950/75 px-3 py-1.5 font-mono text-xs text-ink-primary transition-colors hover:border-studio-orange/45"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onCopyText(tag, `Copied ${tag}`, `tag-${idx}`)
                    }
                    className="focus-studio inline-flex items-center gap-1 rounded-full"
                    title={`Click to copy ${tag}`}
                  >
                    <Hash className="h-3 w-3 text-studio-orange" />
                    <span>{tag.replace(/^#+/, "")}</span>
                  </button>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => onRemoveHashtag(idx)}
                      aria-label={`Remove ${tag}`}
                      className="ml-0.5 rounded-full p-0.5 text-ink-muted hover:bg-white/10 hover:text-red-400"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            {isEditing && (
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add hashtag (e.g. IndieCinema)"
                  className="focus-studio flex-1 rounded-xl border border-white/[0.1] bg-charcoal-950/80 px-3.5 py-2 font-mono text-xs text-ink-primary placeholder:text-ink-muted"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="focus-studio inline-flex items-center gap-1.5 rounded-xl border border-studio-orange/40 bg-studio-orange/15 px-3.5 py-2 text-xs font-medium text-studio-orange hover:bg-studio-orange/25"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            )}
          </section>
        </motion.div>
      )}
    </div>
  );
}
