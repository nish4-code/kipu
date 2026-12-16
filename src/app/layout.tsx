import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { BottomNav } from "@/components/bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { buildOrganizationSchema, buildWebsiteSchema } from "@/lib/schema";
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

const siteName = "Kipu";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kipu.vesla.lat";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kipu | Empleos, Becas, Convocatorias y Trámites en Perú",
    template: "%s | Kipu",
  },
  description:
    "Portal informativo independiente en Perú con fichas claras sobre convocatorias laborales CAS, Empleos Perú, becas, subsidios, licitaciones SEACE y trámites del Estado.",
  alternates: {
    canonical: "./",
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: siteUrl,
    siteName,
    title: "Kipu | Empleos, Becas, Convocatorias y Trámites en Perú",
    description:
      "Encuentra convocatorias vigentes, sueldos, requisitos y enlaces oficiales en todo el Perú.",
    images: [{ url: "/images/guides/empleos.webp", width: 1200, height: 675, alt: siteName }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kipu | Empleos, Becas y Convocatorias en Perú",
    description:
      "Convocatorias laborales, becas, programas sociales, licitaciones y trámites en fichas claras.",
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  const websiteSchema = buildWebsiteSchema(siteUrl, siteName);
  const orgSchema = buildOrganizationSchema(siteUrl, siteName);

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
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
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
