import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { PublicNavigation } from "@/components/public/navigation";
import "./globals.css";
import "./public-v2.css";

const display = localFont({
  src: [{ path: "./fonts/space-grotesk-latin.woff2", weight: "400 600" }],
  variable: "--font-display",
  display: "swap",
});

const sans = localFont({
  src: [{ path: "./fonts/inter-latin.woff2", weight: "100 900" }],
  variable: "--font-sans",
  display: "swap",
});

const mono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400-latin.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-500-latin.woff2", weight: "500" },
  ],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: false,
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://tatd-observatory.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "THE FOURTH — Intelligence creates value. Profit sustains the token.",
    template: "%s · THE FOURTH",
  },
  description:
    "THE FOURTH is the memetic identity of TATD: four intelligence instances, one economic system. A read-only public observatory of decisions, evidence and economic state.",
  applicationName: "THE FOURTH Observatory",
  keywords: ["THE FOURTH", "TATD", "$IV", "autonomous trading", "agent observatory", "evidence", "Elysium", "Hyperliquid"],
  openGraph: {
    type: "website",
    siteName: "THE FOURTH Observatory",
    title: "THE FOURTH — Intelligence creates value. Profit sustains the token.",
    description: "Four instances. One economic system. The narrative is the invitation; the observatory is the evidence.",
    url: appUrl,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "THE FOURTH — Intelligence creates value. Profit sustains the token." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "THE FOURTH — Intelligence creates value. Profit sustains the token.",
    description: "Four instances. One economic system. A public read-only observatory.",
    images: ["/opengraph-image"],
  },
  icons: { icon: "/brand/favicon.svg" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#090909",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={display.variable+" "+sans.variable+" "+mono.variable}>
    <body className="min-h-dvh antialiased">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface-raised focus:px-3 focus:py-2 focus:text-sm">Skip to content</a>
      <PublicNavigation/>
      <main id="main" className="min-w-0 mx-auto w-full max-w-[1440px]">{children}</main>
      <footer className="iv-global-footer">Experimental system · Read-only public evidence · No guaranteed returns or token-holder profit rights.</footer>
    </body>
  </html>;
}
