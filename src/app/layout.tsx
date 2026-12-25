import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { SiteConfigProvider } from "@/context/site-config";
import { ThemeProvider } from "@/components/theme-provider";
import { DynamicFavicon } from "@/components/DynamicFavicon";
import "./globals.css";
import "../styles/redesign.css";

/* Fonts are self-hosted from src/fonts (extracted from the production
 * export) so builds never depend on Google Fonts at build time. */
const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../fonts/space-grotesk-latin.woff2",
  variable: "--font-space",
  weight: "300 700",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../fonts/jetbrains-mono-latin.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
});

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const SITE_URL = "https://juwainhq.github.io/portfolio";
const TITLE = "Juwain Haque — Graphic Designer & Business Consultant";
const DESCRIPTION =
  "Independent graphic designer and business consultant focused on creating strong visual identities and practical strategies that help businesses communicate, position themselves, and grow.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  icons: { icon: `${BASE_PATH}/favicon.png` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: `${SITE_URL}/`,
    images: [`${SITE_URL}/images/work-1.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    images: [`${SITE_URL}/images/work-1.jpg`],
  },
};

export const viewport: Viewport = {
  themeColor: "#141436",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <ThemeProvider>
          <SiteConfigProvider>
            <DynamicFavicon />
            {/* Redesign layer: injected sections + interactions (self-healing). */}
            <Script
              src={`${BASE_PATH}/scripts/redesign.js`}
              strategy="beforeInteractive"
            />
            {children}
          </SiteConfigProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
