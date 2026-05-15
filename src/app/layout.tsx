import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://zeenvaro.com'),
  title: {
    default: "ZEENVARO | Premium Wellness Daily Rituals",
    template: "%s | ZEENVARO",
  },
  description: "Elevate your daily life with natural wellness rituals and premium botanical cures from Morocco.",
  openGraph: {
    type: "website",
    siteName: "ZEENVARO",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
