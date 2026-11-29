import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FactQL Next.js starter",
  description: "Ask FactQL about your data from a Next.js app.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
