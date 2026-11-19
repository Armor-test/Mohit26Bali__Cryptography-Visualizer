"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, RotateCcw, AlertCircle } from "lucide-react";
import type { useAITutor, TutorContext } from "./use-ai-tutor";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AITutorPanel({
  tutor,
  context,
  suggestions = [],
}: {
  tutor: ReturnType<typeof useAITutor>;
  context: TutorContext;
  suggestions?: string[];
}) {
  const [question, setQuestion] = useState("");
  const { messages, loading, error, explainPause, ask, reset } = tutor;

  const submit = () => {
    const q = question.trim();
    if (!q || loading) return;
    ask(q);
    setQuestion("");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-muted">
          <Sparkles size={14} className="text-accent-purple" />
          Powered by Groq
        </div>
        {messages.length > 0 && (
          <Button size="sm" variant="ghost" onClick={reset}>
            <RotateCcw size={12} /> Clear
          </Button>
        )}
      </div>

      {messages.length === 0 && (
        <div className="mb-4 rounded-lg border border-border bg-card p-4">
          <p className="mb-3 text-xs text-muted-foreground">
            Pause an animation and I&apos;ll explain what just happened, or ask
            me anything about this module.
          </p>
          <Button
            size="sm"
            variant="gradient"
            onClick={() => explainPause(context)}
            disabled={loading}
          >
            <Sparkles size={13} /> Explain current step
          </Button>
        </div>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "rounded-lg border px-3 py-2.5 text-sm leading-relaxed",
                msg.role === "user"
                  ? "border-accent-blue/30 bg-accent-blue/10 text-foreground"
                  : "border-border bg-card text-muted"
              )}
            >
              {msg.role === "assistant" && (
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-accent-purple">
                  <Sparkles size={11} /> AI Tutor
                </div>
              )}
              <span className="whitespace-pre-wrap">{msg.content}</span>
              {msg.streaming && (
                <motion.span
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-accent-purple"
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-xs text-red-400">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {messages.length > 0 && suggestions.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              disabled={loading}
              className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted transition-colors hover:text-foreground disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-border pt-3">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Ask a question..."
          aria-label="Ask the AI Tutor a question"
          className="h-9 flex-1 rounded-lg border border-border bg-background-elevated px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent-blue/60 focus:outline-none"
        />
        <Button size="icon" variant="outline" onClick={submit} disabled={loading || !question.trim()} aria-label="Send question">
          <Send size={14} />
        </Button>
      </div>
    </div>
  );
}
