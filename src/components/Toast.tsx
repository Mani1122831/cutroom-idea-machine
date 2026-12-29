"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Info } from "lucide-react";

interface ToastProps {
  message: string | null;
  kind?: "success" | "info";
}

export function Toast({ message, kind = "success" }: ToastProps) {
  return (
    <div
      className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 px-4"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2 rounded-full border border-white/[0.14] bg-charcoal-850/95 px-4 py-2.5 text-sm font-medium text-ink-primary shadow-[0_14px_38px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          >
            {kind === "success" ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-studio-orange/20 text-studio-orange">
                <Check className="h-3 w-3" strokeWidth={2.8} />
              </span>
            ) : (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                <Info className="h-3 w-3" strokeWidth={2.5} />
              </span>
            )}
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
