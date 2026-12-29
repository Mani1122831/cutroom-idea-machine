"use client";

import { Clapperboard, History } from "lucide-react";

interface HeaderProps {
  apiConfigured: boolean | null;
  apiModel: string;
  historyCount: number;
  onOpenHistory: () => void;
}

export function Header({
  apiConfigured,
  apiModel,
  historyCount,
  onOpenHistory,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-charcoal-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="focus-studio group flex items-center gap-3 rounded-lg pr-2"
          aria-label="CUTROOM Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-studio-orange text-white shadow-[0_0_24px_rgba(255,94,26,0.35)] transition-transform duration-200 group-hover:scale-105">
            <Clapperboard className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-semibold tracking-[0.14em] text-ink-primary">
              CUTROOM
            </span>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Idea Machine
            </span>
          </div>
        </a>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <div
            className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 sm:flex"
            title={
              apiConfigured
                ? `Live generation active using ${apiModel}`
                : "No GEMINI_API_KEY configured — Sample Mode available"
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiConfigured === null
                  ? "animate-pulse bg-ink-muted"
                  : apiConfigured
                    ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]"
                    : "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]"
              }`}
            />
            <span className="font-mono text-[11px] text-ink-secondary">
              {apiConfigured === null
                ? "Checking AI..."
                : apiConfigured
                  ? `Gemini Live`
                  : "Sample Mode Ready"}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenHistory}
            className="focus-studio inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-studio-orange/40 hover:bg-white/[0.08]"
            aria-label={`Open generation history (${historyCount} saved)`}
          >
            <History className="h-3.5 w-3.5 text-studio-orange" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-studio-orange/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-studio-orange">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
