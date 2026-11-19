import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
