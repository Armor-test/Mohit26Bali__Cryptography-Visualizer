import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RSA · CryptoLab",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
