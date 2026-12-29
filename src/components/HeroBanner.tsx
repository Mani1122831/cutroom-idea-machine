"use client";

import { motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";

export function HeroBanner() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.06]"
    >
      {/* Background studio photograph */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/images/studio-hero.webp"
          alt="CUTROOM film camera and analog mixing console in amber rim lighting"
          className="h-full w-full object-cover object-[72%_center] opacity-65 sm:opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950 via-charcoal-950/90 to-charcoal-950/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-transparent to-charcoal-950/40" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8 lg:pb-20 lg:pt-24">
        <motion.div
          initial={{ opacity: 1, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <div className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 text-studio-orange">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-studio-orange" />
              REC
            </span>
            <span className="h-px w-6 bg-white/15" />
            <span>AI Film &amp; Music Studio</span>
            <span className="hidden text-ink-muted sm:inline">• 24 FPS</span>
          </div>

          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink-primary sm:text-5xl lg:text-6xl">
            Frame your story
            <br />
            for <span className="text-studio-orange">every screen.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            Drop a song or short film concept into the edit room. CUTROOM crafts
            five YouTube-ready titles, a compelling description, and curated
            hashtags in seconds.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#workspace"
              className="focus-studio inline-flex items-center gap-2 rounded-full bg-studio-orange px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(255,94,26,0.32)] transition-all hover:bg-studio-orange-hover hover:shadow-[0_10px_32px_rgba(255,94,26,0.42)]"
            >
              Open Workspace
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#inspiration"
              className="focus-studio inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-ink-primary transition-colors hover:border-white/[0.24] hover:bg-white/[0.08]"
            >
              Browse Concepts
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
