import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AES-128 · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
