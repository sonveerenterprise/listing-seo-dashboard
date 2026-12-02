import "./globals.css";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { Metadata } from "next";
import { publicConfig as config } from "@/lib/public-config";

export const metadata: Metadata = {
  title: `${config.appName} — Amazon listing SEO analysis for sellers`,
  description: "Get a Listing SEO Score for your Amazon listing, see every blocker, and get a paste-ready rewrite.",
};

const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
