import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Password Storage Lab · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
