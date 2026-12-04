import type { Metadata } from "next";
import { site } from "@/content/site";
import { Navbar } from "@/sections/Navbar/Navbar";
import { Footer } from "@/sections/Footer/Footer";
import { ContactModalProvider } from "@/components/ContactModal/ContactModalProvider";
import { PageThread } from "@/components/PageThread/PageThread";
import pageThread from "@/components/PageThread/PageThread.module.css";
import { CookieConsent } from "@/components/CookieConsent/CookieConsent";
import "../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.nom} — Architecture & design d'intérieur`,
    template: `%s · ${site.nom}`,
  },
  description: site.description,
  openGraph: {
    siteName: site.nom,
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Studio Songe — Architecture & design d'intérieur",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <ContactModalProvider>
          <Navbar />
          <div id="page-flow" className={pageThread.pageFlow}>
            <PageThread />
            {children}
            <Footer />
          </div>
          <CookieConsent />
        </ContactModalProvider>
      </body>
    </html>
  );
}
