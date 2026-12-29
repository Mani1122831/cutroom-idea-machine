import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CUTROOM — AI Film & Music Idea Machine",
  description:
    "Turn a song or short film concept into five YouTube-ready titles, a compelling description, and curated hashtags powered by Google Gemini AI.",
  openGraph: {
    title: "CUTROOM — Idea Machine",
    description:
      "Cinematic AI studio workspace for YouTube titles, descriptions, and hashtags. Built for filmmakers and musicians.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-charcoal-950 text-ink-primary selection:bg-studio-orange/30 selection:text-white">
        <div className="studio-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
