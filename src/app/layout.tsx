import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";
import "./globals.css";

import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";

import { CartProvider } from "@/components/cart/CartProvider";
import { SiteChrome } from "@/components/site/SiteChrome";
import { getCategories, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [{ brandName }, request] = await Promise.all([getSettings(), headers()]);
  const host = request.get("x-forwarded-host") ?? request.get("host") ?? "localhost:3000";
  const protocol = request.get("x-forwarded-proto")?.split(",")[0] ?? "http";
  return {
    // Adresse absolue : les liens partagés sur WhatsApp affichent la photo du produit.
    metadataBase: new URL(`${protocol}://${host}`),
    title: { default: `${brandName} — Boutique en ligne`, template: `%s · ${brandName}` },
    description: `Boutique ${brandName} : livraison gratuite sous 48 h, commande simple via WhatsApp.`,
    openGraph: { siteName: brandName, locale: "fr_SN", type: "website" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07070c",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);

  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        <CartProvider>
          <SiteChrome settings={settings} categories={categories}>
            {children}
          </SiteChrome>
        </CartProvider>
      </body>
    </html>
  );
}
