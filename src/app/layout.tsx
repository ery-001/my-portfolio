import type { Metadata, Viewport } from "next";
import { Anybody, Instrument_Sans } from "next/font/google";
import { person } from "@/content";
import "./globals.css";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--display" });
const text = Instrument_Sans({ subsets: ["latin"], variable: "--text" });

const name = person.name.join(" ");
export const metadata: Metadata = {
  metadataBase: new URL("https://ajayi-erioluwa.vercel.app"),
  title: `${name}, ${person.role}`,
  description: person.intro,
  openGraph: { title: name, description: person.intro, type: "profile" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#9b2d12" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
