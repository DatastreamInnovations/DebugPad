import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LiveAnnouncer } from "@/components/LiveAnnouncer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata, SITE_NAME } from "@/lib/seo";
import { websiteSchema } from "@/lib/structured-data";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"] });

// Runs before React hydrates to apply the stored theme class, preventing a
// flash of the wrong theme. Must not interpolate request-time values;
// build-time constants (e.g. THEME_STORAGE_KEY) are safe.
const foucScript = `(function(){
  try {
    var t = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme:dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch(e) {}
})()`;

export const metadata: Metadata = buildMetadata(null, {
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: the inline script may add 'dark' to <html>
    // before React hydrates, causing an expected server/client class mismatch.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: foucScript }} />
        {process.env.NEXT_PUBLIC_UMAMI_SRC && process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          <script
            defer
            src={process.env.NEXT_PUBLIC_UMAMI_SRC}
            data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
          />
        )}
      </head>
      <body
        className={`${inter.className} flex min-h-screen min-h-dvh flex-col bg-gray-50 text-gray-900 antialiased dark:bg-gray-950 dark:text-gray-100`}
      >
        <JsonLd data={websiteSchema()} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-gray-900 dark:focus:bg-gray-900 dark:focus:text-gray-100"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
        <LiveAnnouncer />
      </body>
    </html>
  );
}
