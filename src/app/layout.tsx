import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./print.css";

const bricolage = localFont({
  src: [
    { path: "../../public/fonts/BricolageGrotesque-600.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/BricolageGrotesque-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-bricolage",
  display: "swap",
});

const geist = localFont({
  src: [
    { path: "../../public/fonts/Geist-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/Geist-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Elys Lu — L’Oréal Vietnam Internship Review",
  description: "Online Commercial – Livestream Intern. Performance, product-level insights and next steps across 5 L’Oréal Vietnam brands, Aug–Nov 2026.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${geist.variable}`}>
      <body>{children}</body>
    </html>
  );
}
