import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Diffie-Hellman · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
