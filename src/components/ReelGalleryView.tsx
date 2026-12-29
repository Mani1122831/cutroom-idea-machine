"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Film, Music2 } from "lucide-react";
import { INSPIRATION_EXAMPLES } from "@/lib/constants";
import type { InspirationExample } from "@/lib/types";

interface ReelGalleryViewProps {
  activeId: string | null;
  onSelect: (example: InspirationExample) => void;
}

export function ReelGalleryView({ activeId, onSelect }: ReelGalleryViewProps) {
  return (
    <div className="space-y-6">
      {/* Editorial header banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111115]">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/studio-hero.webp"
            alt=""
            className="h-full w-full object-cover object-[78%_center] opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111115] via-[#111115]/90 to-transparent" />
        </div>
        <div className="relative px-6 py-8 sm:px-8 sm:py-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-orange">
            Curated Visual Reference
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl">
            Starter Reel Gallery
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
            Explore cinematic song and short film briefs crafted for CUTROOM.
            Select any frame to populate your studio brief and start generating
            YouTube packaging.
          </p>
        </div>
      </div>

      {/* Krea-style cinematic cards */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {INSPIRATION_EXAMPLES.map((item, idx) => {
          const isActive = activeId === item.id;
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 1, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#111115] transition-all duration-300 ${
                isActive
                  ? "border-studio-orange shadow-[0_0_0_1px_rgba(255,94,26,0.4),0_20px_50px_rgba(255,94,26,0.12)]"
                  : "border-white/[0.08] hover:border-white/[0.18]"
              }`}
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-charcoal-950">
                <img
                  src={item.image}
                  alt={`${item.title} — ${item.subtitle}`}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111115] via-transparent to-transparent" />
                <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur-md">
                    {item.format === "song" ? (
                      <Music2 className="h-3 w-3 text-studio-orange" />
                    ) : (
                      <Film className="h-3 w-3 text-studio-orange" />
                    )}
                    {item.format === "song" ? "Song" : "Short Film"}
                  </span>
                  <span className="rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] text-ink-secondary backdrop-blur-md">
                    {item.durationTag}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-white">
                    {item.title}
                  </h2>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-studio-orange">
                    {item.genre}
                  </span>
                </div>
                <p className="flex-1 text-sm leading-relaxed text-ink-secondary">
                  {item.topic}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    <span>{item.tone}</span>
                    <span>·</span>
                    <span>{item.language}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="focus-studio inline-flex items-center gap-1.5 rounded-full bg-studio-orange px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-studio-orange-hover"
                  >
                    Open in Studio
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
