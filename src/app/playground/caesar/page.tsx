"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { CipherWheel } from "@/components/algorithms/caesar/cipher-wheel";
import { LetterStream } from "@/components/algorithms/caesar/letter-stream";
import { FrequencyChart } from "@/components/algorithms/caesar/frequency-chart";
import { BruteForce } from "@/components/algorithms/caesar/brute-force";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { InfoTerm } from "@/components/ui/info-term";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { caesarEncrypt } from "@/lib/crypto/caesar";

export default function CaesarPage() {
  const [plaintext, setPlaintext] = useState("Attack at dawn");
  const [shift, setShift] = useState(3);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [stepMode, setStepMode] = useState(false);
  const [activeTab, setActiveTab] = useState("controls");
  const tutor = useAITutor();

  const ciphertext = useMemo(() => caesarEncrypt(plaintext, shift), [plaintext, shift]);
  const letterCount = plaintext.split("").filter((c) => /[a-z]/i.test(c)).length;

  const stepPlayer = usePlayback({
    totalFrames: Math.max(plaintext.length, 1),
    minFrame: -1,
    frameDurationMs: 500,
  });

  useEffect(() => {
    // Resets the step player whenever step mode is toggled or the source
    // text changes underneath it — two independent triggers, so a single
    // event handler can't cover both.
    stepPlayer.replay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepMode, plaintext]);

  const activeLetter =
    hoverIndex !== null
      ? hoverIndex
      : stepMode && stepPlayer.frame >= 0
        ? (() => {
            const ch = plaintext[stepPlayer.frame]?.toUpperCase();
            const idx = ch ? ch.charCodeAt(0) - 65 : -1;
            return idx >= 0 && idx < 26 ? idx : null;
          })()
        : null;

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      {/* Center: visualization */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="Caesar Cipher"
          subtitle="Every letter shifts the same number of places through the alphabet."
        />

        <div className="flex flex-1 flex-col gap-8 p-6">
          <div className="flex flex-col items-center gap-6 rounded-xl border border-border bg-background-elevated py-10">
            <CipherWheel shift={shift} highlightIndex={activeLetter} />
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-accent-blue" /> plaintext ring
              <span className="ml-3 h-2 w-2 rounded-full bg-accent-purple" /> ciphertext ring
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            <h3 className="mb-3 font-display text-sm font-semibold">Letter-by-letter transformation</h3>
            {stepMode && (
              <PlaybackBar
                playing={stepPlayer.playing}
                onToggle={stepPlayer.toggle}
                onNext={stepPlayer.next}
                onPrev={stepPlayer.prev}
                onReplay={stepPlayer.replay}
                speed={stepPlayer.speed}
                onSpeedChange={stepPlayer.setSpeed}
                frame={stepPlayer.frame}
                totalFrames={plaintext.length}
                disableNext={stepPlayer.isAtEnd}
                disablePrev={stepPlayer.isAtStart}
                label={`${stepPlayer.frame + 1}/${plaintext.length}`}
              />
            )}
            <div className={stepMode ? "mt-4" : undefined}>
              <LetterStream
                text={plaintext}
                shift={shift}
                activeIndex={activeLetter}
                onHover={setHoverIndex}
                stepIndex={stepMode ? stepPlayer.frame : null}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            <h3 className="mb-1 font-display text-sm font-semibold">Frequency analysis</h3>
            <p className="mb-4 text-xs text-muted-foreground">
              Caesar ciphers preserve letter-frequency patterns — the shape of the
              distribution just moves. That is exactly what makes them breakable.
            </p>
            <FrequencyChart text={ciphertext} />
          </motion.div>
        </div>
      </div>

      {/* Right panel */}
      <aside className="flex w-full shrink-0 flex-col border-t border-border bg-background-elevated lg:w-96 lg:overflow-hidden lg:border-l lg:border-t-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-1 flex-col lg:overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <TabsList>
              <TabsTrigger value="controls">Controls</TabsTrigger>
              <TabsTrigger value="explain">Explain</TabsTrigger>
              <TabsTrigger value="crack">Crack it</TabsTrigger>
              <TabsTrigger value="ai-tutor">
                <Sparkles size={12} className="mr-1 inline" />
                AI
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 p-5 lg:overflow-y-auto">
            <TabsContent value="controls" className="flex flex-col gap-6">
              <div>
                <label className="mb-2 block text-xs font-medium text-muted">
                  Plaintext
                </label>
                <Textarea
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value.slice(0, 60))}
                  rows={3}
                  placeholder="Type a message..."
                />
                <div className="mt-1 text-right text-[11px] text-muted-foreground">
                  {plaintext.length}/60 · {letterCount} letters
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <InfoTerm
                    title="Why does the shift wrap around?"
                    explanation="The alphabet has 26 letters, so shifting is done modulo 26 — shift Z by 1 and it wraps back to A, the same way a clock wraps from 12 back to 1. That's also why there are only 26 possible shifts total, which is exactly what makes brute-forcing every one of them so fast."
                  >
                    <span className="text-xs font-medium text-muted">Shift</span>
                  </InfoTerm>
                  <span className="font-mono text-xs text-foreground">{shift}</span>
                </div>
                <Slider
                  min={0}
                  max={25}
                  step={1}
                  value={[shift]}
                  onValueChange={([v]) => setShift(v)}
                />
              </div>

              <label className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5">
                <span className="text-xs font-medium text-muted">Step-by-step mode</span>
                <button
                  onClick={() => setStepMode((s) => !s)}
                  role="switch"
                  aria-checked={stepMode}
                  aria-label="Step-by-step mode"
                  className={`relative h-5 w-9 rounded-full transition-colors ${
                    stepMode ? "bg-accent-blue" : "bg-border-hover"
                  }`}
                >
                  <motion.span
                    className="absolute top-0.5 h-4 w-4 rounded-full bg-white"
                    animate={{ left: stepMode ? 18 : 2 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                </button>
              </label>

              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-1 text-xs font-medium text-muted">Ciphertext</div>
                <div className="break-all font-mono text-sm text-accent-purple">
                  {ciphertext || "—"}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                The Caesar cipher shifts every letter of the alphabet by a fixed
                number of positions. Shifting <span className="text-foreground">A</span> by
                3 gives <span className="text-foreground">D</span>; shifting{" "}
                <span className="text-foreground">Z</span> wraps back around to{" "}
                <span className="text-foreground">C</span>.
              </p>
              <p>
                On the wheel, the outer ring is the plaintext alphabet and the
                inner ring is the ciphertext alphabet. Rotating the inner ring by
                the shift value lines each plaintext letter up with its
                replacement.
              </p>
              <div className="rounded-lg border border-accent-blue/30 bg-accent-blue/5 p-3 text-xs text-foreground/80">
                Named after Julius Caesar, who reportedly used a shift of 3 to
                protect military messages.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  With only 26 possible shifts, a computer — or a patient human —
                  can try every key in milliseconds. Caesar ciphers are
                  historically important but provide no real security today.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="crack">
              <p className="mb-4 text-xs text-muted-foreground">
                Every possible shift is tried automatically. The correct one
                tends to produce a letter distribution closest to typical
                English — that is how it gets ranked first.
              </p>
              <BruteForce cipherText={ciphertext} />
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "Caesar Cipher",
                  stage: "overview",
                  details: `Plaintext: "${plaintext}", shift: ${shift}, ciphertext: "${ciphertext}".`,
                }}
                suggestions={["Why does this preserve letter frequency?", "How would I pick a safer cipher?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}
