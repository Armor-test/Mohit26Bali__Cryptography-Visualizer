"use client";

import { useCallback, useRef, useState } from "react";

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

export interface TutorContext {
  algorithm: string;
  stage: string;
  details: string;
}

export function useAITutor() {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastContext = useRef<TutorContext | null>(null);

  const stream = useCallback(async (context: TutorContext, question?: string) => {
    lastContext.current = context;
    setError(null);
    setLoading(true);

    if (question) {
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "user", content: question },
      ]);
    }

    const assistantId = crypto.randomUUID();
    setMessages((m) => [
      ...m,
      { id: assistantId, role: "assistant", content: "", streaming: true },
    ]);

    try {
      const res = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...context, question }),
      });

      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "Request failed");
        throw new Error(text || "Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((m) =>
          m.map((msg) =>
            msg.id === assistantId ? { ...msg, content: msg.content + chunk } : msg
          )
        );
      }

      setMessages((m) =>
        m.map((msg) => (msg.id === assistantId ? { ...msg, streaming: false } : msg))
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      setMessages((m) => m.filter((msg) => msg.id !== assistantId));
    } finally {
      setLoading(false);
    }
  }, []);

  const explainPause = useCallback(
    (context: TutorContext) => stream(context),
    [stream]
  );

  const ask = useCallback(
    (question: string) => {
      const context = lastContext.current;
      if (!context) return;
      stream(context, question);
    },
    [stream]
  );

  const reset = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return { messages, loading, error, explainPause, ask, reset };
}
