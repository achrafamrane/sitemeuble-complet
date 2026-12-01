import type React from "react"
import type { Metadata } from "next"
import { cookies } from "next/headers"
import { Roboto } from "next/font/google"
import "./globals.css"
import { Providers } from "./providers"
import Header from "@/components/layout/Header"
import Footer from "@/components/layout/Footer"
import { Toaster } from "sonner"
import { COMPANY_CONFIG } from "@/lib/config"
import PixelProvider from "@/components/analytics/PixelProvider"

const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
})

export const metadata: Metadata = {
  title: {
    default: `${COMPANY_CONFIG.name} - Élégance et Confort | أمران للأثاث - الأناقة والراحة`,
    template: `%s | ${COMPANY_CONFIG.name}`,
  },
  description:
    "Découvrez notre collection exclusive de meubles de luxe. Canapés, tables, armoires et plus encore. Livraison gratuite en Algérie. | اكتشفوا مجموعتنا الحصرية من الأثاث الفاخر. شحن مجاني في الجزائر.",
  keywords: [
    "meuble",
    "mobilier",
    "luxe",
    "canapé",
    "table",
    "armoire",
    "salon",
    "chambre",
    "Algérie",
    "livraison gratuite",
    "أثاث",
    "مفروشات",
    "كنب",
    "طاولة",
    "خزانة",
    "صالون",
    "غرفة نوم",
    "الجزائر",
    "شحن مجاني",
  ],
  authors: [{ name: COMPANY_CONFIG.name }],
  creator: COMPANY_CONFIG.name,
  publisher: COMPANY_CONFIG.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://amrane-meuble.com"),
  alternates: {
    canonical: "/",
    languages: {
      "fr-DZ": "/fr",
      "ar-DZ": "/ar",
    },
  },
  openGraph: {
    title: `${COMPANY_CONFIG.name} - Élégance et Confort`,
    description: "Collection exclusive de meubles de luxe en Algérie",
    type: "website",
    locale: "fr_DZ",
    alternateLocale: ["ar_DZ"],
    url: "https://amrane-meuble.com",
    siteName: COMPANY_CONFIG.name,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: `${COMPANY_CONFIG.name} - Collection de meubles de luxe`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${COMPANY_CONFIG.name} - Élégance et Confort`,
    description: "Collection exclusive de meubles de luxe en Algérie",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = cookies()
  const lang = cookieStore.get("i18nextLng")?.value || "ar"
  const isRTL = lang === "ar"

  return (
    <html lang={lang} dir={isRTL ? "rtl" : "ltr"} className={roboto.variable}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#EAB308" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className={`${roboto.className} font-roboto ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
        <PixelProvider />
        <Providers initialLanguage={lang}>
          <div className="min-h-screen flex flex-col bg-white">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toaster position="top-center" richColors />
          </div>
        </Providers>
      </body>
    </html>
  )
}
