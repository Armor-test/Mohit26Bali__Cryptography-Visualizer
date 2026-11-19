import { Binary, FileSignature, GitCompareArrows, Globe, Grid3x3, KeyRound, KeySquare, LayoutGrid, Lock, ShieldAlert, Spline, Ticket } from "lucide-react";

export interface AlgorithmMeta {
  slug: string;
  name: string;
  short: string;
  icon: typeof Lock;
  color: string;
  available: boolean;
}

export const ALGORITHMS: AlgorithmMeta[] = [
  {
    slug: "caesar",
    name: "Caesar Cipher",
    short: "Classical substitution",
    icon: Lock,
    color: "var(--accent-blue)",
    available: true,
  },
  {
    slug: "aes",
    name: "AES-128",
    short: "Modern symmetric cipher",
    icon: Grid3x3,
    color: "var(--accent-green)",
    available: true,
  },
  {
    slug: "block-modes",
    name: "Block Cipher Modes",
    short: "ECB vs CBC vs GCM",
    icon: LayoutGrid,
    color: "var(--accent-green)",
    available: true,
  },
  {
    slug: "hashing",
    name: "Hash Playground",
    short: "SHA-256 / SHA-512 / MD5",
    icon: Binary,
    color: "var(--accent-purple)",
    available: true,
  },
  {
    slug: "avalanche",
    name: "Avalanche Effect",
    short: "Bit-diff heatmap",
    icon: GitCompareArrows,
    color: "var(--accent-cyan)",
    available: true,
  },
  {
    slug: "ecc",
    name: "Elliptic Curve Crypto",
    short: "ECDH & ECDSA",
    icon: Spline,
    color: "var(--accent-cyan)",
    available: true,
  },
  {
    slug: "diffie-hellman",
    name: "Diffie-Hellman",
    short: "Key exchange",
    icon: KeyRound,
    color: "var(--accent-green)",
    available: true,
  },
  {
    slug: "rsa",
    name: "RSA",
    short: "Public-key crypto",
    icon: ShieldAlert,
    color: "var(--accent-blue)",
    available: true,
  },
  {
    slug: "digital-signature",
    name: "Digital Signatures",
    short: "Sign & verify with RSA",
    icon: FileSignature,
    color: "var(--accent-purple)",
    available: true,
  },
  {
    slug: "tls",
    name: "TLS Handshake",
    short: "What happens when you visit https://",
    icon: Globe,
    color: "var(--accent-purple)",
    available: true,
  },
  {
    slug: "password-lab",
    name: "Password Storage Lab",
    short: "Salting & slow hashing",
    icon: KeySquare,
    color: "var(--accent-blue)",
    available: true,
  },
  {
    slug: "jwt",
    name: "JWT Visualizer",
    short: "Decode & verify tokens",
    icon: Ticket,
    color: "var(--accent-cyan)",
    available: true,
  },
];
