import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Caesar Cipher · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
