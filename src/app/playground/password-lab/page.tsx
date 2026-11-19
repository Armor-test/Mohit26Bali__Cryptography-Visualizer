"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Lock, Search, Sparkles, X } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { HashRow } from "@/components/algorithms/password-lab/hash-row";
import { TimingBar } from "@/components/algorithms/password-lab/timing-bar";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { InfoTerm } from "@/components/ui/info-term";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  sha256Hex,
  generateSaltHex,
  saltedHashHex,
  pbkdf2Hex,
  buildRainbowTable,
  crackUnsalted,
  crackSalted,
  COMMON_PASSWORDS,
} from "@/lib/crypto/password-lab";
import { cn } from "@/lib/utils";

const OTHER_USERS = [
  { username: "alice", password: "password123" },
  { username: "bob", password: "qwerty" },
  { username: "carol", password: "x7$kP!m2Qz9vL" },
];

const STAGES = [
  { id: "fast", label: "1. Fast Hash" },
  { id: "salted", label: "2. Add a Salt" },
  { id: "slow", label: "3. Slow It Down" },
  { id: "crack", label: "4. Crack Attempt" },
] as const;

export default function PasswordLabPage() {
  const [password, setPassword] = useState("letmein");
  const [salt, setSalt] = useState("00000000");
  const [otherSalts, setOtherSalts] = useState<string[]>(() => OTHER_USERS.map(() => "00000000"));
  const [iterations, setIterations] = useState(100000);
  const [pbkdf2, setPbkdf2] = useState<{ hex: string; elapsedMs: number } | null>(null);
  const [fastMs, setFastMs] = useState(0);
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  useEffect(() => {
    // Deterministic placeholders above avoid an SSR/client mismatch; real
    // random salts are assigned once, client-side, on mount.
    /* eslint-disable react-hooks/set-state-in-effect */
    setSalt(generateSaltHex());
    setOtherSalts(OTHER_USERS.map(() => generateSaltHex()));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const player = usePlayback({ totalFrames: STAGES.length, frameDurationMs: 3000 });
  const stage = STAGES[player.frame].id;

  const fastHash = useMemo(() => sha256Hex(password), [password]);
  const salted = useMemo(() => saltedHashHex(password, salt), [password, salt]);
  const rainbow = useMemo(() => buildRainbowTable(), []);
  const crackResult = useMemo(() => crackUnsalted(fastHash, rainbow), [fastHash, rainbow]);
  const saltedCrack = useMemo(
    () => crackSalted(salted, salt, COMMON_PASSWORDS),
    [salted, salt]
  );

  useEffect(() => {
    // Real timing measurement of a synchronous hash call, not derived from
    // props/state — has to happen here rather than in a render body.
    const t0 = performance.now();
    sha256Hex(password);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFastMs(performance.now() - t0);
  }, [password]);

  useEffect(() => {
    let cancelled = false;
    pbkdf2Hex(password, salt, iterations).then((r) => {
      if (!cancelled) setPbkdf2(r);
    });
    return () => {
      cancelled = true;
    };
  }, [password, salt, iterations]);

  const explainCurrentStage = () => {
    setRightTab("ai-tutor");
    const details =
      stage === "fast"
        ? `Password "${password}" hashed with a single SHA-256 pass: ${fastHash}. This took about ${fastMs.toFixed(3)}ms.`
        : stage === "salted"
          ? `Same password with a random salt (${salt}) prepended before hashing: SHA256(salt+password) = ${salted}.`
          : stage === "slow"
            ? `PBKDF2-HMAC-SHA256 with ${iterations.toLocaleString("en-US")} iterations took ${pbkdf2?.elapsedMs.toFixed(1) ?? "?"}ms, vs ${fastMs.toFixed(3)}ms for plain SHA-256 — roughly ${pbkdf2 ? Math.round(pbkdf2.elapsedMs / Math.max(fastMs, 0.001)).toLocaleString("en-US") : "?"}x slower per guess.`
            : `Unsalted crack attempt against a ${COMMON_PASSWORDS.length}-word common-password list: ${crackResult ? `found "${crackResult}" instantly via precomputed table` : "not found (password isn't in the common list)"}. Salted crack attempt required ${saltedCrack.attempts} live re-hashes and ${saltedCrack.found ? `found "${saltedCrack.found}"` : "found nothing"}.`;
    tutor.explainPause({ algorithm: "Password storage", stage: STAGES[player.frame].label, details });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="Password Storage Lab"
          subtitle="Why 'we hash your passwords' isn't automatically safe — salting and slow hashing are separate defenses against different attacks."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-background-elevated p-1.5">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => player.goTo(i)}
                className={cn(
                  "relative flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                  stage === s.id ? "text-foreground" : "text-muted hover:text-foreground"
                )}
              >
                {stage === s.id && (
                  <motion.div
                    layoutId="pwlab-stage-active"
                    className="absolute inset-0 rounded-lg bg-card"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{s.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <PlaybackBar
              playing={player.playing}
              onToggle={player.toggle}
              onNext={player.next}
              onPrev={player.prev}
              onReplay={player.replay}
              speed={player.speed}
              onSpeedChange={player.setSpeed}
              frame={player.frame}
              totalFrames={STAGES.length}
              disableNext={player.isAtEnd}
              disablePrev={player.isAtStart}
            />
            <button onClick={explainCurrentStage} className="flex items-center gap-1 text-xs text-accent-purple">
              <Sparkles size={13} /> Explain this
            </button>
          </div>

          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            {stage === "fast" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">A single fast hash</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Every user&apos;s password run through one pass of
                  SHA-256. Fast to compute — which is exactly the problem.
                </p>
                <div className="flex flex-col gap-1.5">
                  <HashRow username="you" hash={fastHash} highlight weak={!!crackResult} />
                  {OTHER_USERS.map((u) => (
                    <HashRow key={u.username} username={u.username} hash={sha256Hex(u.password)} weak={!!crackUnsalted(sha256Hex(u.password), rainbow)} />
                  ))}
                </div>
              </>
            )}

            {stage === "salted" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Add a per-user random salt</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Same hash function, but each user gets a unique random
                  salt mixed in first. A precomputed table built for one
                  user is useless against another.
                </p>
                <div className="flex flex-col gap-1.5">
                  <HashRow username="you" salt={salt} hash={salted} highlight />
                  {OTHER_USERS.map((u, i) => (
                    <HashRow
                      key={u.username}
                      username={u.username}
                      salt={otherSalts[i]}
                      hash={saltedHashHex(u.password, otherSalts[i])}
                    />
                  ))}
                </div>
              </>
            )}

            {stage === "slow" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Make each guess expensive</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  PBKDF2-HMAC-SHA256, run for real in your browser via
                  WebCrypto — not simulated. Higher iteration counts make
                  every single guess slower, which multiplies the cost of
                  any brute-force attack.
                </p>
                <div className="mb-5 flex flex-col gap-4">
                  <TimingBar label="SHA-256 (1 round)" ms={fastMs} color="var(--accent-red, #f87171)" maxMs={Math.max(pbkdf2?.elapsedMs ?? 1, 1)} />
                  <TimingBar
                    label={`PBKDF2-SHA256 (${iterations.toLocaleString("en-US")} rounds)`}
                    ms={pbkdf2?.elapsedMs ?? 0}
                    color="var(--accent-green)"
                    maxMs={Math.max(pbkdf2?.elapsedMs ?? 1, 1)}
                  />
                </div>
                <div className="rounded-lg border border-border bg-card p-3 text-xs text-muted">
                  At this speed, brute-forcing 1 million guesses would take
                  roughly{" "}
                  <span className="font-mono text-foreground">
                    {pbkdf2 ? ((pbkdf2.elapsedMs * 1_000_000) / 1000 / 3600).toFixed(1) : "…"} hours
                  </span>{" "}
                  with PBKDF2 at this iteration count, versus{" "}
                  <span className="font-mono text-foreground">
                    {((fastMs * 1_000_000) / 1000).toFixed(2)} seconds
                  </span>{" "}
                  with plain SHA-256.
                </div>
              </>
            )}

            {stage === "crack" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Attempted crack</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  A {COMMON_PASSWORDS.length}-word common-password list,
                  tried against both storage schemes.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div
                    className={cn(
                      "rounded-lg border p-4",
                      crackResult ? "border-red-500/40 bg-red-500/5" : "border-border bg-card"
                    )}
                  >
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium">
                      <Search size={13} />
                      Unsalted (precomputed table)
                    </div>
                    {crackResult ? (
                      <div className="flex items-center gap-1.5 text-sm text-red-400">
                        <X size={14} /> Cracked instantly: &quot;{crackResult}&quot;
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-sm text-accent-green">
                        <Check size={14} /> Not in the table — table lookup found nothing
                      </div>
                    )}
                  </div>
                  <div
                    className={cn(
                      "rounded-lg border p-4",
                      saltedCrack.found ? "border-red-500/40 bg-red-500/5" : "border-accent-green/40 bg-accent-green/5"
                    )}
                  >
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium">
                      <Lock size={13} />
                      Salted (live re-hash required)
                    </div>
                    {saltedCrack.found ? (
                      <div className="flex items-center gap-1.5 text-sm text-red-400">
                        <X size={14} /> Found after {saltedCrack.attempts} fresh hashes: &quot;{saltedCrack.found}&quot;
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-sm text-accent-green">
                        <Check size={14} /> Not found after {saltedCrack.attempts} fresh hashes — precomputation was worthless
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>

      <aside className="flex w-full shrink-0 flex-col border-t border-border bg-background-elevated lg:w-96 lg:overflow-hidden lg:border-l lg:border-t-0">
        <Tabs value={rightTab} onValueChange={setRightTab} className="flex flex-1 flex-col lg:overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <TabsList>
              <TabsTrigger value="controls">Controls</TabsTrigger>
              <TabsTrigger value="explain">Explain</TabsTrigger>
              <TabsTrigger value="ai-tutor">
                <Sparkles size={12} className="mr-1 inline" />
                AI
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 p-5 lg:overflow-y-auto">
            <TabsContent value="controls" className="flex flex-col gap-6">
              <div>
                <label className="mb-2 block text-xs font-medium text-muted">Your password</label>
                <Textarea
                  value={password}
                  onChange={(e) => setPassword(e.target.value.slice(0, 40))}
                  rows={2}
                  placeholder="Try a common password..."
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Try &quot;letmein&quot; (common) vs a long random phrase to
                  see the crack attempt behave differently.
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <InfoTerm
                    title="Why does iteration count matter?"
                    explanation="Each iteration re-runs HMAC-SHA256 on the previous output. An attacker guessing passwords has to redo all of those iterations for every single guess — so 100,000 iterations means their brute-force attempt runs roughly 100,000x slower than against a single SHA-256 pass, for the exact same security-relevant password."
                  >
                    <span className="text-xs font-medium text-muted">PBKDF2 iterations</span>
                  </InfoTerm>
                  <span className="font-mono text-xs text-foreground">{iterations.toLocaleString("en-US")}</span>
                </div>
                <Slider
                  min={1000}
                  max={300000}
                  step={1000}
                  value={[iterations]}
                  onValueChange={([v]) => setIterations(v)}
                />
              </div>

              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-1 text-xs font-medium text-muted">Salt (yours)</div>
                <div className="break-all font-mono text-xs text-accent-green">{salt}</div>
              </div>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                Hashing a password is necessary but not sufficient. Three
                separate defenses stack on top of each other:{" "}
                <span className="text-foreground">salting</span> (defeats
                precomputed tables),{" "}
                <span className="text-foreground">slow hashing</span>{" "}
                (multiplies the cost of every guess), and{" "}
                <span className="text-foreground">strong passwords</span>{" "}
                (increases the search space an attacker has to cover in the
                first place). None of them alone is enough.
              </p>
              <p>
                This module demonstrates real PBKDF2-HMAC-SHA256 via your
                browser&apos;s WebCrypto implementation — the timing you see
                is genuinely measured, not simulated. Production systems
                typically use <span className="text-foreground">bcrypt</span>,{" "}
                <span className="text-foreground">scrypt</span>, or{" "}
                <span className="text-foreground">Argon2</span> instead of
                PBKDF2, because they&apos;re also{" "}
                <em>memory-hard</em> — expensive to parallelize on GPUs and
                ASICs, not just CPU-slow. WebCrypto doesn&apos;t expose
                those primitives, so PBKDF2 is the closest real, native
                comparison available in a browser.
              </p>
              <div className="rounded-lg border border-accent-blue/30 bg-accent-blue/5 p-3 text-xs text-foreground/80">
                The unsalted rainbow table in this demo is real — those are
                genuine SHA-256 hashes of the 30 most common breached
                passwords, precomputed once and looked up instantly.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  Never build your own password storage scheme in
                  production — use a maintained library implementing
                  bcrypt/scrypt/Argon2id with a sane default work factor.
                  This lab exists to build intuition for why those choices
                  matter, not as a template to copy.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "Password storage",
                  stage: STAGES[player.frame].label,
                  details: `Password: "${password}". Fast SHA-256: ${fastHash}. Salted: ${salted} (salt ${salt}). PBKDF2 @ ${iterations} iterations: ${pbkdf2?.hex ?? "computing"} (${pbkdf2?.elapsedMs.toFixed(1) ?? "?"}ms). Unsalted crack: ${crackResult ?? "not found"}. Salted crack: ${saltedCrack.found ?? "not found"} after ${saltedCrack.attempts} attempts.`,
                }}
                suggestions={["Why is memory-hardness important?", "What's a pepper, and how is it different from a salt?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}
