# CryptoLab

**Learn cryptography by watching it work.** An interactive education platform where every algorithm — Caesar, AES-128, RSA, Diffie-Hellman, SHA-256, elliptic curve crypto, and more — is implemented from scratch and animated step by step, not just described.

Built with Next.js 16, React 19, TypeScript, and Framer Motion.

## Why this exists

Most crypto explainers either wave their hands at the math or dump a wall of pseudocode. CryptoLab does neither: every algorithm here is a real, from-scratch implementation with a shared playback engine (play / pause / step / speed) so you can watch the exact computation the algorithm performs, one step at a time — an AES round, a hash compression round, a handshake stage — instead of reading about it.

Where a browser-native primitive (WebCrypto) is genuinely the better implementation to study — SHA-512, PBKDF2, HMAC — it's used instead of a toy reimplementation. Everywhere else, including AES-128 and SHA-256, the math is hand-written and verified against official test vectors.

## Modules

| Module                    | What it covers                                                                                                                   |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Caesar Cipher**         | Shift substitution, brute-force cracking, letter-frequency analysis                                                              |
| **AES-128**               | Full 10-round SubBytes / ShiftRows / MixColumns / AddRoundKey pipeline + key schedule, verified against the FIPS-197 test vector |
| **Block Cipher Modes**    | ECB vs. CBC, demonstrated by encrypting a bitmap ("the ECB penguin")                                                             |
| **Hash Playground**       | SHA-256 (hand-written, full compression trace), SHA-512, SHA-1, MD5                                                              |
| **Avalanche Effect**      | Bit-level heatmap of how much a hash output changes for a 1-character input change                                               |
| **Password Storage Lab**  | Real PBKDF2 timing, plus unsalted vs. salted cracking demos (rainbow table vs. dictionary attack)                                |
| **Diffie-Hellman**        | Modular exponentiation key exchange, two independent parties converging on one shared secret                                     |
| **Elliptic Curve Crypto** | Hand-written point arithmetic, ECDH key exchange, ECDSA sign/verify over a real (tiny) curve                                     |
| **RSA**                   | Textbook keygen, extended Euclidean algorithm, character-by-character encrypt/decrypt                                            |
| **Digital Signatures**    | RSA-based signing/verification, with a tamper toggle to watch verification fail                                                  |
| **JWT Visualizer**        | Real base64url decode + HMAC-SHA256 verification, editable payload to demonstrate the trust boundary                             |
| **TLS Handshake**         | Chains DH + RSA certificates + SHA-256 + AES into one simplified handshake, with a tampered-certificate mode                     |
| **Challenges**            | Quiz-style practice — crack a Caesar shift, predict RSA ciphertext, a DH quiz                                                    |
| **Compare Mode**          | Side-by-side Caesar runs, all four hash algorithms at once, or avalanche behavior across algorithms                              |

Every module also has an on-demand **AI Tutor** (Groq-backed streaming explanations) — it only responds when you ask, never automatically.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To enable the AI Tutor, add a Groq API key to `.env.local`:

```bash
GROQ_API_KEY=your-key-here
```

The rest of the app works fully without it.

## Tech stack

- **Next.js 16** (App Router, Turbopack) — routing, Server Component layouts for per-page metadata
- **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** — dark-first design system
- **Framer Motion** — every step-through animation
- **Radix UI** — accessible primitives (Tabs, Popover, Slider, Dialog)
- **D3.js** — color interpolation for the avalanche bit-heatmap
- **Groq** (`openai/gpt-oss-120b`) — the on-demand AI Tutor

## Project structure

```text
src/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── api/ai/explain/          # Streaming Groq proxy — the only API route
│   └── playground/<algorithm>/  # One route per module
├── lib/crypto/                  # The actual cryptography — framework-agnostic
│   ├── aes.ts                   # Full AES-128, verified against FIPS-197
│   ├── ecc.ts                   # Self-contained — runs standalone under Node
│   ├── sha256.ts  md5.ts  rsa.ts  diffie-hellman.ts  jwt.ts  tls.ts  ...
├── hooks/use-playback.ts        # Shared play/pause/step/speed state machine
├── components/
│   ├── algorithms/<name>/       # Visualization components, one folder per module
│   ├── playback/                # PlaybackBar — shared across every module
│   ├── ai/                      # AITutorPanel + useAITutor
│   ├── challenges/               # Quiz-style practice components
│   └── compare/                 # Side-by-side algorithm comparisons
└── lib/ai/groq.ts               # Server-only streaming Groq client
```

## Verification

Correctness was checked before any UI was built:

- **AES-128** verified against the official FIPS-197 test vector.
- **ECC** verified against known group-order properties of its curve (`19·G = O`, correct point count).
- **SHA-256 / MD5** cross-checked against system hash utilities (`sha256sum`, `md5sum`).
- Every module driven through a real headless-browser sweep (Playwright) to confirm zero console errors and correct rendering, not just a passing typecheck.

## Scripts

```bash
npm run dev     # Start the dev server
npm run build   # Production build
npm run start   # Serve the production build
npm run lint    # ESLint
```

## Notes

- **For learning only:** the implementations are simplified on purpose (tiny numbers, textbook RSA, MD5/SHA-1 for comparison) and must not be used to protect real data.
- The AI Tutor endpoint is rate limited and size limited; its settings are listed in `.env.example`.
- If plain `npm install` fails, use `npm install --legacy-peer-deps`.
