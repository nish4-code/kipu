import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Script from "next/script";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { BottomNav } from "@/components/bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { buildOrganizationSchema, buildWebsiteSchema } from "@/lib/schema";
import { getSiteSettings } from "@/lib/site-settings";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
});

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Convoca Perú";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | Convocatorias CAS, Empleos, Becas y Trámites en Perú`,
    template: `%s | ${siteName}`,
  },
  description:
    "Portal informativo independiente en Perú con fichas claras de convocatorias CAS, Empleos Perú, becas PRONABEC, Techo Propio, licitaciones SEACE y trámites del Estado.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: siteUrl,
    siteName,
    title: `${siteName} | Convocatorias CAS, Empleos, Becas y Trámites en Perú`,
    description:
      "Consulta convocatorias vigentes, sueldos, requisitos, herramientas gratuitas y enlaces oficiales en todo el Perú.",
    images: [{ url: "/images/guides/empleos.webp", width: 960, height: 540, alt: siteName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} | Convocatorias CAS y Empleos en Perú`,
    description:
      "Convocatorias laborales, becas, subsidios, licitaciones SEACE y trámites resumidos con enlace oficial.",
    images: ["/images/guides/empleos.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f10" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const websiteSchema = buildWebsiteSchema(siteUrl, siteName);
  const orgSchema = buildOrganizationSchema(siteUrl, siteName);
  const settings = await getSiteSettings();
  const loadAdsense =
    settings.adsense_enabled && settings.adsense_client_id.startsWith("ca-pub-");
  const loadGa = settings.ga_measurement_id.startsWith("G-");

  return (
    <html
      lang="es-PE"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background pb-20 text-foreground lg:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        {loadAdsense && (
          <Script
            id="google-adsense"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
              settings.adsense_client_id
            )}`}
            crossOrigin="anonymous"
          />
        )}
        {loadGa && (
          <>
            <Script
              id="google-analytics-src"
              async
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
                settings.ga_measurement_id
              )}`}
            />
            <Script id="google-analytics-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${settings.ga_measurement_id}');`}
            </Script>
          </>
        )}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AnalyticsTracker />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <BottomNav />
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
