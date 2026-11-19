import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Challenges · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
