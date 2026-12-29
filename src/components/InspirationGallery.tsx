"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Film, Music2 } from "lucide-react";
import { INSPIRATION_EXAMPLES } from "@/lib/constants";
import type { InspirationExample } from "@/lib/types";

interface InspirationGalleryProps {
  activeId: string | null;
  onSelect: (example: InspirationExample) => void;
}

export function InspirationGallery({
  activeId,
  onSelect,
}: InspirationGalleryProps) {
  return (
    <section
      id="inspiration"
      className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8"
    >
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-orange">
            Creative Inspiration
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-ink-primary sm:text-2xl">
            Start from a studio reel
          </h2>
        </div>
        <p className="text-xs text-ink-muted sm:text-sm">
          Select any concept to load it into the workspace.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INSPIRATION_EXAMPLES.map((item, idx) => {
          const isActive = activeId === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              initial={{ opacity: 1, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.3,
                delay: idx * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`focus-studio group relative overflow-hidden rounded-2xl border text-left transition-all duration-300 ${
                isActive
                  ? "border-studio-orange shadow-[0_0_0_1px_rgba(255,94,26,0.45),0_16px_40px_rgba(255,94,26,0.14)]"
                  : "border-white/[0.08] hover:border-white/[0.2]"
              }`}
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-charcoal-900">
                <img
                  src={item.image}
                  alt={`${item.title} — ${item.subtitle}`}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/35 to-transparent" />

                <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-charcoal-950/65 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ink-primary backdrop-blur-md">
                    {item.format === "song" ? (
                      <Music2 className="h-3 w-3 text-studio-orange" />
                    ) : (
                      <Film className="h-3 w-3 text-studio-orange" />
                    )}
                    {item.format === "song" ? "Song" : "Short Film"}
                  </span>
                  <span className="rounded-full bg-charcoal-950/65 px-2 py-0.5 font-mono text-[10px] text-ink-secondary backdrop-blur-md">
                    {item.durationTag}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold leading-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {item.subtitle} · {item.tone}
                    </p>
                  </div>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                      isActive
                        ? "border-studio-orange bg-studio-orange text-white"
                        : "border-white/20 bg-charcoal-950/60 text-white group-hover:border-studio-orange group-hover:bg-studio-orange"
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
