import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Avalanche Effect · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
