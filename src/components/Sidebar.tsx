"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Clapperboard,
  Command,
  Copy,
  Download,
  Film,
  FlaskConical,
  History,
  LayoutGrid,
  Music2,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  X,
} from "lucide-react";
import { INSPIRATION_EXAMPLES } from "@/lib/constants";
import type { InspirationExample } from "@/lib/types";

export type StudioView = "studio" | "gallery";

interface SidebarProps {
  activeView: StudioView;
  collapsed: boolean;
  mobileOpen: boolean;
  historyCount: number;
  apiConfigured: boolean | null;
  apiModel: string;
  useSampleMode: boolean;
  hasResult: boolean;
  onSelectView: (view: StudioView) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onOpenHistory: () => void;
  onOpenCommandPalette: () => void;
  onSelectExample: (example: InspirationExample) => void;
  onToggleSampleMode: () => void;
  onCopyAll: () => void;
  onDownload: () => void;
}

export function Sidebar({
  activeView,
  collapsed,
  mobileOpen,
  historyCount,
  apiConfigured,
  apiModel,
  useSampleMode,
  hasResult,
  onSelectView,
  onToggleCollapse,
  onCloseMobile,
  onOpenHistory,
  onOpenCommandPalette,
  onSelectExample,
  onToggleSampleMode,
  onCopyAll,
  onDownload,
}: SidebarProps) {
  const navContent = (isMobile = false) => {
    const narrow = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-[#0D0D10]">
        {/* Brand row */}
        <div
          className={`flex h-14 items-center border-b border-white/[0.06] ${
            narrow ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onSelectView("studio");
              if (isMobile) onCloseMobile();
            }}
            className="focus-studio group flex items-center gap-2.5 rounded-lg"
            aria-label="CUTROOM Studio"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-studio-orange text-white shadow-[0_0_20px_rgba(255,94,26,0.35)] transition-transform duration-200 group-hover:scale-105">
              <Clapperboard className="h-3.5 w-3.5" strokeWidth={2.3} />
            </span>
            {!narrow && (
              <div className="flex flex-col text-left leading-none">
                <span className="font-display text-sm font-semibold tracking-[0.14em] text-ink-primary">
                  CUTROOM
                </span>
                <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-muted">
                  Idea Machine
                </span>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="focus-studio flex h-7 w-7 items-center justify-center rounded-md text-ink-muted hover:bg-white/[0.06] hover:text-ink-primary"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !narrow && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="focus-studio flex h-7 w-7 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
              >
                <PanelLeftClose className="h-3.5 w-3.5" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {narrow && (
          <div className="flex justify-center border-b border-white/[0.05] py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="focus-studio flex h-7 w-7 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Quick Command button */}
        <div className={`pt-3 ${narrow ? "px-2" : "px-3"}`}>
          <button
            type="button"
            onClick={() => {
              if (isMobile) onCloseMobile();
              onOpenCommandPalette();
            }}
            className={`focus-studio flex w-full items-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-ink-secondary transition-colors hover:border-white/[0.16] hover:bg-white/[0.05] hover:text-ink-primary ${
              narrow
                ? "h-8 justify-center"
                : "justify-between px-2.5 py-1.5 text-xs"
            }`}
            title="Open Command Palette (Ctrl+K)"
            aria-label="Open Command Palette"
          >
            <span className="flex items-center gap-2">
              <Command className="h-3.5 w-3.5 text-ink-muted" />
              {!narrow && <span>Commands</span>}
            </span>
            {!narrow && (
              <kbd className="rounded border border-white/[0.1] bg-charcoal-950 px-1.5 py-0.5 font-mono text-[9px] text-ink-muted">
                ⌘K
              </kbd>
            )}
          </button>
        </div>

        {/* Primary nav */}
        <nav
          className={`flex-1 space-y-5 overflow-y-auto py-4 ${
            narrow ? "px-2" : "px-3"
          }`}
          aria-label="Studio navigation"
        >
          <div>
            {!narrow && (
              <p className="mb-2 px-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
                Workflow
              </p>
            )}
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onSelectView("studio");
                  if (isMobile) onCloseMobile();
                }}
                title="Studio Canvas"
                className={`focus-studio flex w-full items-center rounded-lg text-xs font-medium transition-colors ${
                  narrow ? "h-9 justify-center" : "gap-2.5 px-2.5 py-2"
                } ${
                  activeView === "studio"
                    ? "bg-white/[0.08] text-white shadow-[inset_2px_0_0_#ff5e1a]"
                    : "text-ink-secondary hover:bg-white/[0.04] hover:text-ink-primary"
                }`}
              >
                <Sparkles
                  className={`h-4 w-4 shrink-0 ${
                    activeView === "studio"
                      ? "text-studio-orange"
                      : "text-ink-muted"
                  }`}
                />
                {!narrow && <span>Studio Canvas</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectView("gallery");
                  if (isMobile) onCloseMobile();
                }}
                title="Reel Gallery"
                className={`focus-studio flex w-full items-center rounded-lg text-xs font-medium transition-colors ${
                  narrow ? "h-9 justify-center" : "gap-2.5 px-2.5 py-2"
                } ${
                  activeView === "gallery"
                    ? "bg-white/[0.08] text-white shadow-[inset_2px_0_0_#ff5e1a]"
                    : "text-ink-secondary hover:bg-white/[0.04] hover:text-ink-primary"
                }`}
              >
                <LayoutGrid
                  className={`h-4 w-4 shrink-0 ${
                    activeView === "gallery"
                      ? "text-studio-orange"
                      : "text-ink-muted"
                  }`}
                />
                {!narrow && <span>Reel Gallery</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isMobile) onCloseMobile();
                  onOpenHistory();
                }}
                title="Generation History"
                className={`focus-studio flex w-full items-center rounded-lg text-xs font-medium text-ink-secondary transition-colors hover:bg-white/[0.04] hover:text-ink-primary ${
                  narrow
                    ? "relative h-9 justify-center"
                    : "justify-between px-2.5 py-2"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <History className="h-4 w-4 shrink-0 text-ink-muted" />
                  {!narrow && <span>History</span>}
                </span>
                {!narrow && historyCount > 0 && (
                  <span className="rounded-full bg-studio-orange/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-studio-orange">
                    {historyCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Quick-load starter reels */}
          {!narrow && (
            <div>
              <p className="mb-2 px-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
                Starter Reels
              </p>
              <div className="space-y-0.5">
                {INSPIRATION_EXAMPLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectExample(item);
                      onSelectView("studio");
                      if (isMobile) onCloseMobile();
                    }}
                    className="focus-studio group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs text-ink-secondary transition-colors hover:bg-white/[0.04] hover:text-ink-primary"
                  >
                    <span className="relative h-5 w-7 shrink-0 overflow-hidden rounded border border-white/10 bg-charcoal-900">
                      <img
                        src={item.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </span>
                    <span className="truncate flex-1">{item.title}</span>
                    {item.format === "song" ? (
                      <Music2 className="h-3 w-3 shrink-0 text-ink-muted group-hover:text-studio-orange" />
                    ) : (
                      <Film className="h-3 w-3 shrink-0 text-ink-muted group-hover:text-studio-orange" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Export shortcuts when a result is loaded */}
          {hasResult && (
            <div>
              {!narrow && (
                <p className="mb-2 px-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
                  Export
                </p>
              )}
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onCopyAll();
                    if (isMobile) onCloseMobile();
                  }}
                  title="Copy All Results"
                  className={`focus-studio flex w-full items-center rounded-lg text-xs text-ink-secondary transition-colors hover:bg-white/[0.04] hover:text-ink-primary ${
                    narrow ? "h-9 justify-center" : "gap-2.5 px-2.5 py-1.5"
                  }`}
                >
                  <Copy className="h-3.5 w-3.5 text-ink-muted" />
                  {!narrow && <span>Copy All</span>}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDownload();
                    if (isMobile) onCloseMobile();
                  }}
                  title="Download .txt"
                  className={`focus-studio flex w-full items-center rounded-lg text-xs text-ink-secondary transition-colors hover:bg-white/[0.04] hover:text-ink-primary ${
                    narrow ? "h-9 justify-center" : "gap-2.5 px-2.5 py-1.5"
                  }`}
                >
                  <Download className="h-3.5 w-3.5 text-ink-muted" />
                  {!narrow && <span>Download .txt</span>}
                </button>
              </div>
            </div>
          )}
        </nav>

        {/* Bottom engine status card */}
        <div
          className={`border-t border-white/[0.06] py-3 ${
            narrow ? "px-2" : "px-3"
          }`}
        >
          <button
            type="button"
            onClick={onToggleSampleMode}
            title="Toggle Sample Mode"
            className={`focus-studio flex w-full items-center rounded-xl border border-white/[0.07] bg-white/[0.02] transition-colors hover:border-white/[0.15] ${
              narrow ? "h-9 justify-center" : "justify-between px-3 py-2"
            }`}
          >
            {narrow ? (
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  useSampleMode
                    ? "bg-amber-400"
                    : apiConfigured
                      ? "bg-emerald-400"
                      : "bg-amber-400/70"
                }`}
              />
            ) : (
              <>
                <div className="flex items-center gap-2.5 text-left">
                  {useSampleMode ? (
                    <FlaskConical className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        apiConfigured === null
                          ? "animate-pulse bg-ink-muted"
                          : apiConfigured
                            ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                            : "bg-amber-400"
                      }`}
                    />
                  )}
                  <div className="leading-tight">
                    <p className="text-[11px] font-medium text-ink-primary">
                      {useSampleMode
                        ? "Sample Mode"
                        : apiConfigured
                          ? "Gemini Live"
                          : "API Key Needed"}
                    </p>
                    <p className="font-mono text-[9px] text-ink-muted">
                      {useSampleMode ? "Demo preview on" : apiModel}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                  {useSampleMode ? "ON" : "AUTO"}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent left rail */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-white/[0.06] transition-[width] duration-200 ease-out lg:block ${
          collapsed ? "w-[60px]" : "w-[232px]"
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-0 left-0 top-0 z-50 w-[260px] border-r border-white/[0.08] shadow-2xl lg:hidden"
              aria-label="Mobile studio navigation"
            >
              {navContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
