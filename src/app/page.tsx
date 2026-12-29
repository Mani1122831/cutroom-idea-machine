"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CreativeWorkspace } from "@/components/CreativeWorkspace";
import { Header } from "@/components/Header";
import { HeroBanner } from "@/components/HeroBanner";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { InspirationGallery } from "@/components/InspirationGallery";
import { ResultsPanel } from "@/components/ResultsPanel";
import { Toast } from "@/components/Toast";
import { getGenresForFormat } from "@/lib/constants";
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
  const [format, setFormat] = useState<ContentFormat>("song");
  const [topic, setTopic] = useState("");
  const [genre, setGenre] = useState<string>(getGenresForFormat("song")[0]);
  const [tone, setTone] = useState<ToneOption>("Cinematic");
  const [language, setLanguage] = useState<LanguageOption>("English");
  const [activeExampleId, setActiveExampleId] = useState<string | null>(null);

  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [apiModel, setApiModel] = useState("gemini-2.5-flash");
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

  const handleFormatChange = (next: ContentFormat) => {
    setFormat(next);
    setGenre(getGenresForFormat(next)[0]);
    setActiveExampleId(null);
  };

  const handleSelectExample = (example: InspirationExample) => {
    setFormat(example.format);
    setGenre(example.genre);
    setTone(example.tone);
    setLanguage(example.language);
    setTopic(example.topic);
    setActiveExampleId(example.id);
    setValidationError(null);
    setApiError(null);
    showToast(`Loaded "${example.title}"`, "info");
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
      }, 450);
    },
    [persistRecord, showToast]
  );

  const handleGenerate = useCallback(
    async (forceSample = false) => {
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

  const handleCopyText = async (
    text: string,
    label: string,
    keyId: string
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(keyId);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedKey(null), 1600);
      showToast(label);
    } catch {
      showToast("Clipboard unavailable — select text to copy", "info");
    }
  };

  const handleCopyEverything = () => {
    if (!result) return;
    const text = formatEverythingText(
      result,
      lastRequest ?? { format, topic, genre, tone, language },
      resultSource ?? "gemini"
    );
    void handleCopyText(text, "Full package copied", "all");
  };

  const handleDownload = () => {
    if (!result) return;
    const req = lastRequest ?? { format, topic, genre, tone, language };
    const text = formatEverythingText(
      result,
      req,
      resultSource ?? "gemini"
    );
    downloadTextFile(buildFilename(req), text);
    showToast("Downloaded as .txt");
  };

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
    showToast("Loaded from history", "info");
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
    <div className="flex min-h-screen flex-col">
      <Header
        apiConfigured={apiConfigured}
        apiModel={apiModel}
        historyCount={history.length}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main className="flex-1">
        <HeroBanner />

        <InspirationGallery
          activeId={activeExampleId}
          onSelect={handleSelectExample}
        />

        <section
          id="workspace"
          ref={workspaceRef}
          className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-12 lg:px-8"
        >
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-8">
            <div className="lg:sticky lg:top-24">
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
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] bg-charcoal-950/90">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <p className="font-mono tracking-wide">
            CUTROOM — Idea Machine · Powered by Google Gemini
          </p>
          <p>Built for The MoonDevs technical assessment</p>
        </div>
      </footer>

      <HistoryDrawer
        open={historyOpen}
        records={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleReopenHistory}
        onToggleFavorite={handleToggleFavorite}
        onDelete={handleDeleteHistory}
        onClearAll={handleClearHistory}
      />

      <Toast message={toast?.message ?? null} kind={toast?.kind} />
    </div>
  );
}
