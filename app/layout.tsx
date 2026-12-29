import type { Metadata, Viewport } from "next";
import { fontVars } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://usebolkar.pages.dev"),
  openGraph: { type: "website", siteName: "Bolkar" },
  twitter: { card: "summary_large_image" },
  title: "Bolkar: a survey you answer by talking",
  description: "Hear each question in your language and answer out loud. No typing, no reading needed.",
};
export const viewport: Viewport = { themeColor: "#02040f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
