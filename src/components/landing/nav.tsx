"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/playground", label: "Playground" },
  { href: "/playground/challenges", label: "Challenges" },
  { href: "/playground/compare", label: "Compare" },
];

export function LandingNav() {
  const { scrollY } = useScroll();
  const [hovered, setHovered] = useState<number | null>(null);

  // Scroll-linked shrink: shorter padding, more blur, a shadow, and a
  // slightly smaller logo mark, all interpolated smoothly over the first
  // 120px of scroll rather than toggled at a breakpoint.
  const padY = useTransform(scrollY, [0, 120], [16, 8]);
  const navPadY = useTransform(scrollY, [0, 120], [10, 7]);
  const blur = useTransform(scrollY, [0, 120], [16, 24]);
  const shadowOpacity = useTransform(scrollY, [0, 120], [0, 0.35]);
  const logoScale = useTransform(scrollY, [0, 120], [1, 0.92]);
  const boxShadow = useTransform(shadowOpacity, (o) => `0 8px 30px -8px rgba(0,0,0,${o})`);
  const backdropBlur = useTransform(blur, (b) => `blur(${b}px)`);

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ paddingTop: padY }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-4"
    >
      <motion.nav
        style={{ paddingTop: navPadY, paddingBottom: navPadY, backdropFilter: backdropBlur, boxShadow }}
        className="glass flex w-full max-w-3xl items-center justify-between rounded-full border border-border px-5"
      >
        <Link href="/" className="flex items-center gap-2 font-display text-sm font-semibold">
          <motion.span
            style={{ scale: logoScale }}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[linear-gradient(135deg,var(--accent-blue),var(--accent-purple))]"
          >
            <Lock size={14} className="text-white" />
          </motion.span>
          CryptoLab
        </Link>

        <div
          className="relative hidden items-center gap-1 text-sm text-muted sm:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {LINKS.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              onMouseEnter={() => setHovered(i)}
              className="relative rounded-full px-3 py-1.5 transition-colors hover:text-foreground"
            >
              {hovered === i && (
                <motion.span
                  layoutId="nav-hover-pill"
                  className="absolute inset-0 rounded-full bg-card"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-10">{link.label}</span>
            </Link>
          ))}
        </div>

        <Button asChild size="sm" variant="outline">
          <Link href="/playground">Launch App</Link>
        </Button>
      </motion.nav>
    </motion.header>
  );
}
