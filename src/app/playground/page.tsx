"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ALGORITHMS } from "@/lib/algorithms";
import { PanelHeader } from "@/components/playground/panel-header";
import { Card } from "@/components/ui/card";

export default function PlaygroundHome() {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <PanelHeader
        title="Playground"
        subtitle="Pick an algorithm to start watching it work."
      />
      <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        {ALGORITHMS.map((algo, i) => (
          <motion.div
            key={algo.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            whileHover={algo.available ? { y: -4 } : undefined}
          >
            <Link href={algo.available ? `/playground/${algo.slug}` : "#"}>
              <Card
                className={`relative h-full overflow-hidden p-6 transition-colors ${
                  algo.available
                    ? "hover:border-border-hover cursor-pointer"
                    : "opacity-50 cursor-not-allowed"
                }`}
              >
                <div
                  className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-background-elevated"
                  style={{ color: algo.color }}
                >
                  <algo.icon size={20} />
                </div>
                <h3 className="font-display text-base font-semibold">{algo.name}</h3>
                <p className="mt-1 text-sm text-muted">{algo.short}</p>
                {!algo.available && (
                  <span className="mt-3 inline-block rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
                    Coming soon
                  </span>
                )}
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
