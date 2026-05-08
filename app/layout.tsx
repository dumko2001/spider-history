import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Spider History",
  description:
    "A graph-first atlas of India's history from 1857 to 2025, built as a readable web of causality, institutions, people, places, and ideas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
