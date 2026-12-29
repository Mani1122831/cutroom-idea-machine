"use client";

import { motion } from "framer-motion";
import {
  Film,
  FlaskConical,
  Loader2,
  Music2,
  Sparkles,
} from "lucide-react";
import { getGenresForFormat, LANGUAGES, TONES } from "@/lib/constants";
import type { ContentFormat, LanguageOption, ToneOption } from "@/lib/types";

interface CreativeWorkspaceProps {
  format: ContentFormat;
  topic: string;
  genre: string;
  tone: ToneOption;
  language: LanguageOption;
  isLoading: boolean;
  validationError: string | null;
  useSampleMode: boolean;
  apiConfigured: boolean | null;
  onFormatChange: (format: ContentFormat) => void;
  onTopicChange: (topic: string) => void;
  onGenreChange: (genre: string) => void;
  onToneChange: (tone: ToneOption) => void;
  onLanguageChange: (language: LanguageOption) => void;
  onSampleModeToggle: (enabled: boolean) => void;
  onSubmit: () => void;
}

export function CreativeWorkspace({
  format,
  topic,
  genre,
  tone,
  language,
  isLoading,
  validationError,
  useSampleMode,
  apiConfigured,
  onFormatChange,
  onTopicChange,
  onGenreChange,
  onToneChange,
  onLanguageChange,
  onSampleModeToggle,
  onSubmit,
}: CreativeWorkspaceProps) {
  const genres = getGenresForFormat(format);
  const charCount = topic.length;

  return (
    <motion.form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="studio-panel rounded-2xl p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-orange">
            Creative Workspace
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-ink-primary">
            Brief the edit room
          </h2>
        </div>
        <span className="hidden rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-ink-muted sm:inline">
          01 / INPUT
        </span>
      </div>

      {/* Format selection */}
      <div className="mb-5">
        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.12em] text-ink-secondary">
          Format
        </span>
        <div
          role="radiogroup"
          aria-label="Content format"
          className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.08] bg-charcoal-950/70 p-1"
        >
          {(
            [
              { value: "song", label: "Song", icon: Music2 },
              { value: "short-film", label: "Short Film", icon: Film },
            ] as const
          ).map((option) => {
            const Icon = option.icon;
            const active = format === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onFormatChange(option.value)}
                className={`focus-studio relative flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-studio-orange text-white shadow-[0_6px_18px_rgba(255,94,26,0.28)]"
                    : "text-ink-secondary hover:bg-white/[0.05] hover:text-ink-primary"
                }`}
              >
                <Icon className="h-4 w-4" />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Concept textarea */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="concept-topic"
            className="text-xs font-medium uppercase tracking-[0.12em] text-ink-secondary"
          >
            {format === "song" ? "Song Concept" : "Short Film Concept"}
          </label>
          <span
            className={`font-mono text-[11px] ${
              charCount > 750 ? "text-amber-400" : "text-ink-muted"
            }`}
          >
            {charCount}/800
          </span>
        </div>
        <textarea
          id="concept-topic"
          rows={4}
          maxLength={800}
          value={topic}
          onChange={(e) => onTopicChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isLoading) {
              e.preventDefault();
              onSubmit();
            }
          }}
          placeholder={
            format === "song"
              ? "Describe the mood, instruments, story, or late-night setting behind your track..."
              : "Describe the premise, central conflict, setting, and visual atmosphere of your short film..."
          }
          className={`focus-studio w-full resize-none rounded-xl border bg-charcoal-950/80 px-4 py-3 text-sm leading-relaxed text-ink-primary placeholder:text-ink-muted transition-colors ${
            validationError
              ? "border-red-500/60"
              : "border-white/[0.1] hover:border-white/[0.18]"
          }`}
        />
        {validationError && (
          <p className="mt-2 text-xs text-red-400" role="alert">
            {validationError}
          </p>
        )}
      </div>

      {/* Genre dropdown */}
      <div className="mb-5">
        <label
          htmlFor="genre-select"
          className="mb-2 block text-xs font-medium uppercase tracking-[0.12em] text-ink-secondary"
        >
          Genre
        </label>
        <select
          id="genre-select"
          value={genre}
          onChange={(e) => onGenreChange(e.target.value)}
          className="focus-studio w-full cursor-pointer rounded-xl border border-white/[0.1] bg-charcoal-950/80 px-4 py-2.5 text-sm text-ink-primary transition-colors hover:border-white/[0.18]"
        >
          {genres.map((item) => (
            <option key={item} value={item} className="bg-charcoal-900 text-ink-primary">
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Tone pills */}
      <div className="mb-5">
        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.12em] text-ink-secondary">
          Tone
        </span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tone">
          {TONES.map((item) => {
            const active = tone === item;
            return (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onToneChange(item)}
                className={`focus-studio rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "border-studio-orange bg-studio-orange/15 text-studio-orange shadow-[0_0_0_1px_rgba(255,94,26,0.2)]"
                    : "border-white/[0.1] bg-white/[0.02] text-ink-secondary hover:border-white/[0.22] hover:text-ink-primary"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Language pills */}
      <div className="mb-6">
        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.12em] text-ink-secondary">
          Language
        </span>
        <div
          className="grid grid-cols-3 gap-2"
          role="radiogroup"
          aria-label="Output language"
        >
          {LANGUAGES.map((item) => {
            const active = language === item;
            return (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onLanguageChange(item)}
                className={`focus-studio rounded-xl border py-2 text-xs font-medium transition-all ${
                  active
                    ? "border-studio-orange bg-studio-orange/15 text-studio-orange"
                    : "border-white/[0.1] bg-white/[0.02] text-ink-secondary hover:border-white/[0.22] hover:text-ink-primary"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sample Mode toggle — always honest and transparent */}
      <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <FlaskConical
            className={`h-4 w-4 shrink-0 ${
              useSampleMode ? "text-amber-400" : "text-ink-muted"
            }`}
          />
          <div className="leading-tight">
            <p className="text-xs font-medium text-ink-primary">Sample Mode</p>
            <p className="text-[11px] text-ink-muted">
              {apiConfigured === false
                ? "API key missing — preview demo output"
                : "Use preview output instead of live API"}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={useSampleMode}
          aria-label="Toggle Sample Mode"
          onClick={() => onSampleModeToggle(!useSampleMode)}
          className={`focus-studio relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
            useSampleMode
              ? "border-amber-400/50 bg-amber-400/25"
              : "border-white/15 bg-charcoal-800"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
              useSampleMode
                ? "translate-x-5 bg-amber-300"
                : "translate-x-1 bg-ink-muted"
            }`}
          />
        </button>
      </div>

      {/* Generate CTA */}
      <button
        type="submit"
        disabled={isLoading}
        className="focus-studio flex w-full items-center justify-center gap-2.5 rounded-xl bg-studio-orange px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(255,94,26,0.3)] transition-all hover:bg-studio-orange-hover hover:shadow-[0_12px_34px_rgba(255,94,26,0.42)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>
              {useSampleMode ? "Loading sample cut..." : "Directing with Gemini..."}
            </span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>
              {useSampleMode ? "Generate Sample Preview" : "Generate Content"}
            </span>
            <kbd className="ml-1 hidden rounded border border-white/25 bg-black/20 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/90 sm:inline">
              ⌘↵
            </kbd>
          </>
        )}
      </button>
    </motion.form>
  );
}
