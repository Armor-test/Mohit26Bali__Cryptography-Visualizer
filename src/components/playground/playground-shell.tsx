"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Menu } from "lucide-react";
import { PlaygroundSidebar } from "@/components/playground/sidebar";

export function PlaygroundShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // Close the drawer automatically on route change (covers back/forward nav
  // too, not just clicks handled by onNavigate).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- closes the drawer in response to navigation (an external signal), covering back/forward nav in addition to onNavigate clicks
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background lg:flex-row">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-display text-sm font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[linear-gradient(135deg,var(--accent-blue),var(--accent-purple))]">
            <Lock size={14} className="text-white" />
          </span>
          CryptoLab
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-muted transition-colors hover:bg-card hover:text-foreground"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <PlaygroundSidebar />
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              <PlaygroundSidebar onNavigate={() => setMobileOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-1 flex-col overflow-y-auto lg:overflow-hidden">{children}</div>
    </div>
  );
}
