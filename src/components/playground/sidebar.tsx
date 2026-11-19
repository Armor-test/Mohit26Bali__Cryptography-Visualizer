"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, LayoutGrid, Trophy, SplitSquareHorizontal } from "lucide-react";
import { ALGORITHMS } from "@/lib/algorithms";
import { cn } from "@/lib/utils";
import { EducationalNotice } from "@/components/ui/educational-notice";

const PRACTICE_LINKS = [
  {
    slug: "challenges",
    name: "Challenges",
    short: "Test your skills",
    icon: Trophy,
    color: "var(--accent-green)",
  },
  {
    slug: "compare",
    name: "Compare",
    short: "Side-by-side runs",
    icon: SplitSquareHorizontal,
    color: "var(--accent-cyan)",
  },
];

export function PlaygroundSidebar({ onNavigate }: { onNavigate?: () => void } = {}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-background-elevated">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-2 border-b border-border px-5 py-4 font-display text-sm font-semibold"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[linear-gradient(135deg,var(--accent-blue),var(--accent-purple))]">
          <Lock size={14} className="text-white" />
        </span>
        CryptoLab
      </Link>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-2 flex items-center gap-2 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <LayoutGrid size={12} />
          Algorithms
        </div>
        <nav className="flex flex-col gap-1">
          {ALGORITHMS.map((algo) => {
            const href = `/playground/${algo.slug}`;
            const active = pathname === href;
            return (
              <Link
                key={algo.slug}
                href={algo.available ? href : "#"}
                onClick={onNavigate}
                aria-disabled={!algo.available}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted hover:text-foreground",
                  !algo.available && "pointer-events-none opacity-40"
                )}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-card"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <algo.icon
                  size={16}
                  className="relative z-10 shrink-0"
                  style={{ color: active ? algo.color : undefined }}
                />
                <span className="relative z-10 flex flex-col">
                  <span className="font-medium leading-tight">{algo.name}</span>
                  <span className="text-xs leading-tight text-muted-foreground">
                    {algo.available ? algo.short : "Coming soon"}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mb-2 mt-6 flex items-center gap-2 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <Trophy size={12} />
          Practice
        </div>
        <nav className="flex flex-col gap-1">
          {PRACTICE_LINKS.map((item) => {
            const href = `/playground/${item.slug}`;
            const active = pathname === href;
            return (
              <Link
                key={item.slug}
                href={href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active ? "text-foreground" : "text-muted hover:text-foreground"
                )}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-card"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <item.icon
                  size={16}
                  className="relative z-10 shrink-0"
                  style={{ color: active ? item.color : undefined }}
                />
                <span className="relative z-10 flex flex-col">
                  <span className="font-medium leading-tight">{item.name}</span>
                  <span className="text-xs leading-tight text-muted-foreground">{item.short}</span>
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border p-3">
        <EducationalNotice compact />
      </div>
    </aside>
  );
}
