import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";

import { PublicNavigation } from "@/components/public/navigation";
import { PublicDataProvider } from "@/components/public/public-data";
import { ThemeController } from "@/components/public/theme-controller";
import { ThemeInitializer } from "@/components/public/theme-initializer";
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

const appUrl = "https://iv.uniterasystems.com";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "THE FOURTH — Intelligence Made Matter.",
    template: "%s · THE FOURTH",
  },
  description:
    "THE FOURTH is a sovereign cognitive economy in development: four independent agents, progressive autonomy and empirical learning. A read-only public observatory of decisions, evidence and economic state.",
  applicationName: "THE FOURTH Observatory",
  // Build revision for live verification (iv-revision). On Vercel this is the
  // deployed commit SHA; locally it falls back to "local" until deployed.
  other: { "iv-revision": process.env.VERCEL_GIT_COMMIT_SHA ?? "local" },
  openGraph: {
    type: "website",
    siteName: "THE FOURTH Observatory",
    title: "THE FOURTH — Intelligence Made Matter.",
    description: "Four minds. One evolving economy. The narrative is the invitation; the observatory is the evidence.",
    url: appUrl,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "THE FOURTH — Intelligence Made Matter." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "THE FOURTH — Intelligence Made Matter.",
    description: "Four minds. One evolving economy. A public read-only observatory.",
    images: ["/opengraph-image"],
  },
  icons: { icon: "/brand/favicon.svg" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { color: "#090909", media: "(prefers-color-scheme: dark)" },
    { color: "#f4f3ef", media: "(prefers-color-scheme: light)" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning className={display.variable+" "+sans.variable+" "+mono.variable}>
    <body className="min-h-dvh antialiased">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface-raised focus:px-3 focus:py-2 focus:text-sm">Skip to content</a>
      {/* IV-WEB-003 P01: early theme init runs before first paint. Light is the
         unconditional first-visit default; the operating-system preference is
         never used as the theme selector. An explicit stored selection wins. */}
      <script
        id="iv-theme-init"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html:
            "(function(){try{var key=\"iv-theme\",root=document.documentElement,stored=localStorage.getItem(key);if(stored===\"light\"||stored===\"dark\")root.dataset.theme=stored;else root.dataset.theme=\"light\";}catch(){}})();",
        }}
      />
      <ThemeInitializer/>
      <PublicNavigation/>
      <ThemeController/>
      <PublicDataProvider><main id="main" className="min-w-0 mx-auto w-full max-w-[1440px]">{children}</main></PublicDataProvider>
      <footer className="iv-global-footer"><nav className="iv-footer-nav" aria-label="Footer navigation"><div><h2>Product</h2><Link href="/observatory">Observatory →</Link><Link href="/agents">Agents →</Link><Link href="/economy">Economy →</Link></div><div><h2>Knowledge</h2><Link href="/research">Research →</Link><Link href="/docs">Documentation →</Link></div><div><h2>Boundaries</h2><Link href="/docs#limitations">Token &amp; Risk →</Link><Link href="/docs#security">Security →</Link></div><div><h2>Legal</h2><Link href="/impressum">Legal Notice →</Link><Link href="/privacy">Privacy Policy →</Link></div></nav><p>Experimental system · Read-only public evidence · No guaranteed returns or token-holder profit rights.</p></footer>
    </body>
  </html>;
}
