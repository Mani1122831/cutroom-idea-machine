"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Command,
  Film,
  History,
  Menu,
  Music2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";
import { CreativeWorkspace } from "@/components/CreativeWorkspace";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { ReelGalleryView } from "@/components/ReelGalleryView";
import { ResultsPanel } from "@/components/ResultsPanel";
import { Sidebar, type StudioView } from "@/components/Sidebar";
import { Toast } from "@/components/Toast";
import { getGenresForFormat, INSPIRATION_EXAMPLES } from "@/lib/constants";
import {
  buildFilename,
  downloadTextFile,
  formatEverythingText,
} from "@/lib/export";
import { buildSampleResponse } from "@/lib/sample-data";
import { loadHistory, saveHistory } from "@/lib/storage";
import type {
  ApiErrorResponse,
  ContentFormat,
  GeneratedContent,
  GenerateRequest,
  GenerationRecord,
  InspirationExample,
  LanguageOption,
  ToneOption,
} from "@/lib/types";

export default function HomePage() {
  const [activeView, setActiveView] = useState<StudioView>("studio");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [format, setFormat] = useState<ContentFormat>("song");
  const [topic, setTopic] = useState("");
  const [genre, setGenre] = useState<string>(getGenresForFormat("song")[0]);
  const [tone, setTone] = useState<ToneOption>("Cinematic");
  const [language, setLanguage] = useState<LanguageOption>("English");
  const [activeExampleId, setActiveExampleId] = useState<string | null>(null);

  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [apiModel, setApiModel] = useState("gemini-3.5-flash-lite");
  const [useSampleMode, setUseSampleMode] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<{
    message: string;
    sampleAvailable?: boolean;
  } | null>(null);

  const [result, setResult] = useState<GeneratedContent | null>(null);
  const [originalResult, setOriginalResult] =
    useState<GeneratedContent | null>(null);
  const [resultSource, setResultSource] = useState<"gemini" | "sample" | null>(
    null
  );
  const [resultModel, setResultModel] = useState<string | undefined>(undefined);
  const [lastRequest, setLastRequest] = useState<GenerateRequest | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [history, setHistory] = useState<GenerationRecord[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    kind: "success" | "info";
  } | null>(null);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback(
    (message: string, kind: "success" | "info" = "success") => {
      setToast({ message, kind });
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(null), 2600);
    },
    []
  );

  // Hydrate history and check server-side Gemini status
  useEffect(() => {
    setHistory(loadHistory());

    let cancelled = false;
    fetch("/api/status")
      .then((res) => res.json())
      .then((data: { configured?: boolean; model?: string }) => {
        if (cancelled) return;
        const configured = Boolean(data.configured);
        setApiConfigured(configured);
        if (data.model) setApiModel(data.model);
      })
      .catch(() => {
        if (!cancelled) setApiConfigured(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Global keyboard shortcuts (Cmd/Ctrl+K for Command Palette)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleFormatChange = useCallback((next: ContentFormat) => {
    setFormat(next);
    setGenre(getGenresForFormat(next)[0]);
    setActiveExampleId(null);
  }, []);

  const handleSelectExample = useCallback(
    (example: InspirationExample) => {
      setFormat(example.format);
      setGenre(example.genre);
      setTone(example.tone);
      setLanguage(example.language);
      setTopic(example.topic);
      setActiveExampleId(example.id);
      setValidationError(null);
      setApiError(null);
      setActiveView("studio");
      showToast(`Loaded "${example.title}"`, "info");
      setTimeout(() => {
        workspaceRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 60);
    },
    [showToast]
  );

  const persistRecord = useCallback(
    (
      request: GenerateRequest,
      generated: GeneratedContent,
      source: "gemini" | "sample",
      model?: string
    ) => {
      const record: GenerationRecord = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        request,
        result: generated,
        source,
        model,
        favorite: false,
      };
      setHistory((prev) => {
        const next = [record, ...prev].slice(0, 50);
        saveHistory(next);
        return next;
      });
    },
    []
  );

  const runSampleGeneration = useCallback(
    (request: GenerateRequest) => {
      setIsLoading(true);
      setApiError(null);
      setIsEditing(false);
      setTimeout(() => {
        const sample = buildSampleResponse(request);
        setResult(sample);
        setOriginalResult(sample);
        setResultSource("sample");
        setResultModel(undefined);
        setLastRequest(request);
        persistRecord(request, sample, "sample");
        setIsLoading(false);
        showToast("Sample Mode preview generated", "info");
      }, 420);
    },
    [persistRecord, showToast]
  );

  const handleGenerate = useCallback(
    async (forceSample = false) => {
      setActiveView("studio");
      const trimmed = topic.trim();
      if (trimmed.length < 5) {
        setValidationError(
          "Please describe your song or short film concept in at least 5 characters."
        );
        return;
      }
      if (trimmed.length > 800) {
        setValidationError("Please keep your concept under 800 characters.");
        return;
      }

      setValidationError(null);
      setApiError(null);
      setIsEditing(false);

      const request: GenerateRequest = {
        format,
        topic: trimmed,
        genre,
        tone,
        language,
      };

      if (forceSample || useSampleMode) {
        runSampleGeneration(request);
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
        });

        const data = await res.json();

        if (!res.ok) {
          const errPayload = data as ApiErrorResponse;
          setApiError({
            message:
              errPayload.error ||
              "Could not generate content. Please try again.",
            sampleAvailable: Boolean(errPayload.sampleAvailable),
          });
          if (errPayload.code === "API_KEY_MISSING") {
            setApiConfigured(false);
          }
          return;
        }

        const generated = data.result as GeneratedContent;
        const modelUsed =
          typeof data.model === "string" ? data.model : apiModel;

        setResult(generated);
        setOriginalResult(generated);
        setResultSource("gemini");
        setResultModel(modelUsed);
        setLastRequest(request);
        setApiConfigured(true);
        persistRecord(request, generated, "gemini", modelUsed);
        showToast("Content generated with Gemini");
      } catch {
        setApiError({
          message:
            "Network error while contacting the server. Check your connection and try again.",
          sampleAvailable: true,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [
      topic,
      format,
      genre,
      tone,
      language,
      useSampleMode,
      apiModel,
      persistRecord,
      runSampleGeneration,
      showToast,
    ]
  );

  const handleCopyText = useCallback(
    async (text: string, label: string, keyId: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedKey(keyId);
        if (copyTimer.current) clearTimeout(copyTimer.current);
        copyTimer.current = setTimeout(() => setCopiedKey(null), 1600);
        showToast(label);
      } catch {
        showToast("Clipboard unavailable — select text to copy", "info");
      }
    },
    [showToast]
  );

  const handleCopyEverything = useCallback(() => {
    if (!result) return;
    const text = formatEverythingText(
      result,
      lastRequest ?? { format, topic, genre, tone, language },
      resultSource ?? "gemini"
    );
    void handleCopyText(text, "Full package copied", "all");
  }, [result, lastRequest, format, topic, genre, tone, language, resultSource, handleCopyText]);

  const handleDownload = useCallback(() => {
    if (!result) return;
    const req = lastRequest ?? { format, topic, genre, tone, language };
    const text = formatEverythingText(
      result,
      req,
      resultSource ?? "gemini"
    );
    downloadTextFile(buildFilename(req), text);
    showToast("Downloaded as .txt");
  }, [result, lastRequest, format, topic, genre, tone, language, resultSource, showToast]);

  const handleUpdateTitle = (index: number, value: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      const titles = [...prev.titles];
      titles[index] = value;
      return { ...prev, titles };
    });
  };

  const handleUpdateDescription = (value: string) => {
    setResult((prev) => (prev ? { ...prev, description: value } : prev));
  };

  const handleAddHashtag = (tag: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      if (prev.hashtags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        return prev;
      }
      return { ...prev, hashtags: [...prev.hashtags, tag] };
    });
  };

  const handleRemoveHashtag = (index: number) => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        hashtags: prev.hashtags.filter((_, idx) => idx !== index),
      };
    });
  };

  const handleReopenHistory = (record: GenerationRecord) => {
    setFormat(record.request.format);
    setTopic(record.request.topic);
    setGenre(record.request.genre);
    setTone(record.request.tone);
    setLanguage(record.request.language);
    setResult(record.result);
    setOriginalResult(record.result);
    setResultSource(record.source);
    setResultModel(record.model);
    setLastRequest(record.request);
    setApiError(null);
    setValidationError(null);
    setIsEditing(false);
    setHistoryOpen(false);
    setActiveView("studio");
    showToast("Loaded from history", "info");
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  const handleToggleFavorite = (id: string) => {
    setHistory((prev) => {
      const next = prev.map((rec) =>
        rec.id === id ? { ...rec, favorite: !rec.favorite } : rec
      );
      saveHistory(next);
      return next;
    });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((rec) => rec.id !== id);
      saveHistory(next);
      return next;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
    showToast("History cleared", "info");
  };

  const hasEdits =
    Boolean(result && originalResult) &&
    JSON.stringify(result) !== JSON.stringify(originalResult);

  return (
    <div className="relative flex min-h-screen bg-[#08080A] text-ink-primary">
      {/* Subtle warm ambient spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-0 h-[420px] w-[960px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_top,rgba(255,94,26,0.08),transparent_68%)]"
      />

      {/* Left Studio Rail */}
      <Sidebar
        activeView={activeView}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileNavOpen}
        historyCount={history.length}
        apiConfigured={apiConfigured}
        apiModel={apiModel}
        useSampleMode={useSampleMode}
        hasResult={Boolean(result)}
        onSelectView={setActiveView}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        onCloseMobile={() => setMobileNavOpen(false)}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
        onSelectExample={handleSelectExample}
        onToggleSampleMode={() =>
          setUseSampleMode((prev) => {
            const next = !prev;
            showToast(
              next ? "Sample Mode enabled" : "Switched to live Gemini mode",
              "info"
            );
            return next;
          })
        }
        onCopyAll={handleCopyEverything}
        onDownload={handleDownload}
      />

      {/* Main Content Shell */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Linear-style top utility bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#08080A]/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open studio navigation"
              className="focus-studio flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-ink-secondary hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="hidden font-display font-semibold tracking-[0.1em] text-ink-secondary sm:inline">
                CUTROOM
              </span>
              <span className="hidden text-ink-muted sm:inline">/</span>
              <span className="truncate font-medium text-white">
                {activeView === "studio" ? "Studio Canvas" : "Reel Gallery"}
              </span>
              <span className="hidden rounded border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-ink-muted md:inline">
                24 FPS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="focus-studio inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs text-ink-secondary transition-colors hover:border-white/[0.16] hover:bg-white/[0.06] hover:text-white"
              aria-label="Open Command Palette"
            >
              <Command className="h-3.5 w-3.5 text-ink-muted" />
              <span className="hidden sm:inline">Quick Command</span>
              <kbd className="hidden rounded border border-white/[0.1] bg-charcoal-950 px-1 py-0.5 font-mono text-[9px] text-ink-muted sm:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="focus-studio inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:border-studio-orange/40 hover:bg-white/[0.06]"
              aria-label={`Open generation history (${history.length} saved)`}
            >
              <History className="h-3.5 w-3.5 text-studio-orange" />
              <span className="hidden sm:inline">History</span>
              {history.length > 0 && (
                <span className="rounded-full bg-studio-orange/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-studio-orange">
                  {history.length}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Workspace Surface */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
          <AnimatePresence mode="wait">
            {activeView === "gallery" ? (
              <motion.div
                key="gallery"
                initial={{ opacity: 1, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <ReelGalleryView
                  activeId={activeExampleId}
                  onSelect={handleSelectExample}
                />
              </motion.div>
            ) : (
              <motion.div
                key="studio"
                initial={{ opacity: 1, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Compact Cinematic Stage Header (Runway × Krea) */}
                <section className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101014]">
                  <div className="pointer-events-none absolute inset-0">
                    <img
                      src="/images/studio-hero.webp"
                      alt="CUTROOM film camera and analog mixing console in amber rim lighting"
                      className="h-full w-full object-cover object-[76%_center] opacity-60 sm:opacity-70"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#101014] via-[#101014]/88 to-[#101014]/20" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101014]/85 via-transparent to-transparent" />
                  </div>

                  <div className="relative flex flex-col justify-between gap-6 px-5 py-7 sm:px-8 sm:py-8 md:flex-row md:items-end">
                    <div className="max-w-xl">
                      <div className="mb-3 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-secondary">
                        <span className="inline-flex items-center gap-1.5 text-studio-orange">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-studio-orange" />
                          REC
                        </span>
                        <span className="h-px w-5 bg-white/15" />
                        <span>AI Film &amp; Music Studio</span>
                      </div>
                      <h1 className="font-display text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-4xl">
                        Frame your story{" "}
                        <span className="text-studio-orange">for every screen.</span>
                      </h1>
                      <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-secondary">
                        Turn a song or short film concept into five YouTube-ready
                        titles, a compelling description, and curated hashtags.
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveView("gallery")}
                        className="focus-studio inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-black/40 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-white/[0.28] hover:bg-black/60"
                      >
                        Browse Reel Gallery
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Krea-style compact Starter Reels Strip */}
                <section aria-label="Creative inspiration reels">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
                      Starter Reels — Click to Load Brief
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveView("gallery")}
                      className="focus-studio text-xs text-ink-secondary transition-colors hover:text-studio-orange"
                    >
                      View all →
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {INSPIRATION_EXAMPLES.map((item) => {
                      const active = activeExampleId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectExample(item)}
                          className={`focus-studio group relative overflow-hidden rounded-xl border text-left transition-all duration-250 ${
                            active
                              ? "border-studio-orange shadow-[0_0_0_1px_rgba(255,94,26,0.45),0_12px_30px_rgba(255,94,26,0.14)]"
                              : "border-white/[0.08] hover:border-white/[0.22]"
                          }`}
                        >
                          <div className="relative aspect-[16/7] w-full overflow-hidden bg-charcoal-950">
                            <img
                              src={item.image}
                              alt={`${item.title} — ${item.subtitle}`}
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0E] via-[#0B0B0E]/45 to-transparent" />
                            <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-ink-secondary">
                                  {item.format === "song" ? (
                                    <Music2 className="h-2.5 w-2.5 text-studio-orange" />
                                  ) : (
                                    <Film className="h-2.5 w-2.5 text-studio-orange" />
                                  )}
                                  <span>{item.genre}</span>
                                </div>
                                <p className="font-display text-sm font-semibold leading-tight text-white">
                                  {item.title}
                                </p>
                              </div>
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                  active
                                    ? "border-studio-orange bg-studio-orange text-white"
                                    : "border-white/20 bg-black/50 text-white group-hover:border-studio-orange group-hover:bg-studio-orange"
                                }`}
                              >
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Split Runway Inspector + Director's Output Stage */}
                <section
                  ref={workspaceRef}
                  className="grid scroll-mt-20 items-start gap-5 xl:grid-cols-[410px_minmax(0,1fr)] xl:gap-6"
                >
                  <div className="xl:sticky xl:top-20">
                    <CreativeWorkspace
                      format={format}
                      topic={topic}
                      genre={genre}
                      tone={tone}
                      language={language}
                      isLoading={isLoading}
                      validationError={validationError}
                      useSampleMode={useSampleMode}
                      apiConfigured={apiConfigured}
                      onFormatChange={handleFormatChange}
                      onTopicChange={(value) => {
                        setTopic(value);
                        setActiveExampleId(null);
                        if (validationError && value.trim().length >= 5) {
                          setValidationError(null);
                        }
                      }}
                      onGenreChange={setGenre}
                      onToneChange={setTone}
                      onLanguageChange={setLanguage}
                      onSampleModeToggle={(enabled) => setUseSampleMode(enabled)}
                      onSubmit={() => void handleGenerate(false)}
                    />
                  </div>

                  <ResultsPanel
                    result={result}
                    source={resultSource}
                    model={resultModel}
                    isLoading={isLoading}
                    error={apiError}
                    isEditing={isEditing}
                    onToggleEdit={() => setIsEditing((prev) => !prev)}
                    onUpdateTitle={handleUpdateTitle}
                    onUpdateDescription={handleUpdateDescription}
                    onAddHashtag={handleAddHashtag}
                    onRemoveHashtag={handleRemoveHashtag}
                    onCopyText={handleCopyText}
                    copiedKey={copiedKey}
                    onCopyEverything={handleCopyEverything}
                    onDownload={handleDownload}
                    onRegenerate={() => void handleGenerate(false)}
                    onTrySampleMode={() => {
                      setUseSampleMode(true);
                      void handleGenerate(true);
                    }}
                    onResetEdits={() => {
                      if (originalResult) {
                        setResult(originalResult);
                        showToast("Reverted manual edits", "info");
                      }
                    }}
                    hasEdits={hasEdits}
                  />
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="border-t border-white/[0.06] px-4 py-5 text-xs text-ink-muted sm:px-6">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="font-mono tracking-wide">
              CUTROOM — Idea Machine · Powered by Google Gemini
            </p>
            <p>
              Press <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">⌘K</kbd> for Quick Commands
            </p>
          </div>
        </footer>
      </div>

      {/* Drawers & Modals */}
      <HistoryDrawer
        open={historyOpen}
        records={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleReopenHistory}
        onToggleFavorite={handleToggleFavorite}
        onDelete={handleDeleteHistory}
        onClearAll={handleClearHistory}
      />

      <CommandPalette
        open={paletteOpen}
        hasResult={Boolean(result)}
        useSampleMode={useSampleMode}
        onClose={() => setPaletteOpen(false)}
        onGenerate={() => void handleGenerate(false)}
        onSelectView={setActiveView}
        onOpenHistory={() => setHistoryOpen(true)}
        onSelectExample={handleSelectExample}
        onFormatChange={handleFormatChange}
        onToggleSampleMode={() =>
          setUseSampleMode((prev) => {
            const next = !prev;
            showToast(
              next ? "Sample Mode enabled" : "Switched to live Gemini mode",
              "info"
            );
            return next;
          })
        }
        onCopyAll={handleCopyEverything}
        onDownload={handleDownload}
      />

      <Toast message={toast?.message ?? null} kind={toast?.kind} />
    </div>
  );
}
