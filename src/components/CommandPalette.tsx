"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Copy,
  Download,
  Film,
  FlaskConical,
  History,
  LayoutGrid,
  Music2,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { INSPIRATION_EXAMPLES } from "@/lib/constants";
import type { ContentFormat, InspirationExample } from "@/lib/types";
import type { StudioView } from "./Sidebar";

interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  hasResult: boolean;
  useSampleMode: boolean;
  onClose: () => void;
  onGenerate: () => void;
  onSelectView: (view: StudioView) => void;
  onOpenHistory: () => void;
  onSelectExample: (example: InspirationExample) => void;
  onFormatChange: (format: ContentFormat) => void;
  onToggleSampleMode: () => void;
  onCopyAll: () => void;
  onDownload: () => void;
}

export function CommandPalette({
  open,
  hasResult,
  useSampleMode,
  onClose,
  onGenerate,
  onSelectView,
  onOpenHistory,
  onSelectExample,
  onFormatChange,
  onToggleSampleMode,
  onCopyAll,
  onDownload,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: "generate",
        label: useSampleMode
          ? "Generate Sample Preview"
          : "Generate Content with Gemini",
        group: "Actions",
        shortcut: "⌘↵",
        icon: <Sparkles className="h-4 w-4 text-studio-orange" />,
        run: onGenerate,
      },
      {
        id: "toggle-sample",
        label: useSampleMode
          ? "Switch to Live Gemini API"
          : "Switch to Sample Mode Preview",
        group: "Actions",
        icon: <FlaskConical className="h-4 w-4 text-amber-400" />,
        run: onToggleSampleMode,
      },
      {
        id: "format-song",
        label: "Switch Format: Song / Music",
        group: "Actions",
        icon: <Music2 className="h-4 w-4 text-ink-secondary" />,
        run: () => onFormatChange("song"),
      },
      {
        id: "format-film",
        label: "Switch Format: Short Film",
        group: "Actions",
        icon: <Film className="h-4 w-4 text-ink-secondary" />,
        run: () => onFormatChange("short-film"),
      },
      {
        id: "view-studio",
        label: "Go to Studio Canvas",
        group: "Navigation",
        shortcut: "1",
        icon: <Sparkles className="h-4 w-4 text-ink-secondary" />,
        run: () => onSelectView("studio"),
      },
      {
        id: "view-gallery",
        label: "Go to Reel Gallery",
        group: "Navigation",
        shortcut: "2",
        icon: <LayoutGrid className="h-4 w-4 text-ink-secondary" />,
        run: () => onSelectView("gallery"),
      },
      {
        id: "open-history",
        label: "Open Generation History",
        group: "Navigation",
        shortcut: "H",
        icon: <History className="h-4 w-4 text-ink-secondary" />,
        run: onOpenHistory,
      },
    ];

    if (hasResult) {
      list.splice(
        1,
        0,
        {
          id: "copy-all",
          label: "Copy Full Package",
          group: "Actions",
          icon: <Copy className="h-4 w-4 text-ink-secondary" />,
          run: onCopyAll,
        },
        {
          id: "download-txt",
          label: "Download Results (.txt)",
          group: "Actions",
          icon: <Download className="h-4 w-4 text-ink-secondary" />,
          run: onDownload,
        }
      );
    }

    for (const ex of INSPIRATION_EXAMPLES) {
      list.push({
        id: `example-${ex.id}`,
        label: `Load "${ex.title}" — ${ex.subtitle}`,
        group: "Starter Reels",
        icon:
          ex.format === "song" ? (
            <Music2 className="h-4 w-4 text-studio-orange" />
          ) : (
            <Film className="h-4 w-4 text-studio-orange" />
          ),
        run: () => {
          onSelectExample(ex);
          onSelectView("studio");
        },
      });
    }

    return list;
  }, [
    hasResult,
    useSampleMode,
    onGenerate,
    onToggleSampleMode,
    onFormatChange,
    onSelectView,
    onOpenHistory,
    onCopyAll,
    onDownload,
    onSelectExample,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length === 0 ? 0 : (prev + 1) % filtered.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length === 0
            ? 0
            : (prev - 1 + filtered.length) % filtered.length
        );
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        const chosen = filtered[activeIndex];
        onClose();
        chosen.run();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111115]/95 shadow-[0_28px_80px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 text-ink-muted" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or load a studio reel..."
                className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
              <kbd className="rounded border border-white/[0.1] bg-charcoal-950 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-ink-muted">
                  No matching commands.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const selected = idx === activeIndex;
                  const showGroup =
                    idx === 0 || filtered[idx - 1].group !== item.group;
                  return (
                    <div key={item.id}>
                      {showGroup && (
                        <p className="px-3 pb-1.5 pt-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                          {item.group}
                        </p>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          onClose();
                          item.run();
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                          selected
                            ? "bg-studio-orange/15 text-white"
                            : "text-ink-secondary hover:bg-white/[0.04]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          {item.icon}
                          <span className="font-medium">{item.label}</span>
                        </span>
                        {item.shortcut && (
                          <kbd className="rounded border border-white/[0.1] bg-charcoal-950 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                            {item.shortcut}
                          </kbd>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
