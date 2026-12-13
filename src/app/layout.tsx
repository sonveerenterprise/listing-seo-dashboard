import "./globals.css";
import localFont from "next/font/local";
import type { Metadata } from "next";
import { publicConfig as config } from "@/lib/public-config";
import { appBase } from "@/lib/auth-cookies";

export function generateMetadata(): Metadata {
  let base = new URL("https://listnx.com");
  try { base = appBase(); } catch {}
  return {
    metadataBase: base,
    title: `${config.appName}: Amazon listing SEO and FSSAI label checks`,
    description: `${config.appName} checks Amazon listings for SEO and food labels for FSSAI compliance, with rule-wise findings and fixes.`,
  };
}

// Bundled variable fonts (SIL OFL, see fonts/LICENSE-*.txt), so builds never depend on Google Fonts being reachable.
const sans = localFont({ src: "./fonts/inter-latin.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains-mono-latin.woff2", weight: "100 800", variable: "--font-mono", display: "swap" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
