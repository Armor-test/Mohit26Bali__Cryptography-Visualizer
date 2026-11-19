"use client";

import type { ReactNode } from "react";
import { HelpCircle } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

export function InfoTerm({
  children,
  title,
  explanation,
  color = "var(--accent-blue)",
}: {
  children: ReactNode;
  title?: string;
  explanation: string;
  color?: string;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="group inline-flex items-center gap-1 rounded underline decoration-dotted decoration-muted-foreground/50 underline-offset-4 transition-colors hover:decoration-transparent focus-visible:outline-none"
          style={{ color: "inherit" }}
        >
          <span
            className="transition-colors group-hover:text-[var(--hover-color)]"
            style={{ ["--hover-color" as string]: color }}
          >
            {children}
          </span>
          <HelpCircle
            size={11}
            className="shrink-0 text-muted-foreground/60 transition-colors group-hover:text-[var(--hover-color)]"
            style={{ ["--hover-color" as string]: color }}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent>
        {title && (
          <div className="mb-1 font-display text-xs font-semibold" style={{ color }}>
            {title}
          </div>
        )}
        <p className="text-xs leading-relaxed text-muted">{explanation}</p>
      </PopoverContent>
    </Popover>
  );
}
