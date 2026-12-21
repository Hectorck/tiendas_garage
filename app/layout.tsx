import "./globals.css";

import Footer from "./components/Footer";
import { cookies } from "next/headers";
import Navbar from "./components/Navbar";
import { UserProvider } from "./context/UserContext";
import { OnboardingProvider } from "./context/OnboardingContext";
import { ToastProvider } from "./context/ToastContext";
import LayoutContentClient from "./components/LayoutContentClient";
import { StructuredData } from "./components/StructuredData";
import type { Metadata, Viewport } from "next";
import { Barlow_Condensed } from "next/font/google";

// ISR Global
export const revalidate = 1800;

// Cambiar cuando tengas el dominio
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://tiendasgarageelite.com";

const SITE_NAME = "Tiendas Garage Elite";

// Google Analytics 4 Measurement ID
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-WQ8GNSSWQG";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
  variable: "--font-barlow-condensed",
});

// Aplica el theme ANTES del primer render (evita flash). Siempre usa el tema único (negro/dorado/blanco).
const themeInitScript = `
(function () {
  try {
    var root = document.documentElement;
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'dark';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#000000');
  } catch (e) {}
})();
`;

export const metadata: Metadata = {
  title: {
    default: "Tiendas Garage Elite | Tienda de ropa online",
    template: "%s | Tiendas Garage Elite",
  },

  description:
    "Tienda online de ropa y moda para mujeres, hombres y niños. Envíos a todo Ecuador. Encuentra las últimas tendencias de moda con los mejores precios. Ropa de calidad con entrega rápida.",

  keywords: [
    "Tienda de ropa online",
    "Ropa para mujer",
    "Ropa para hombre",
    "Ropa para niños",
    "Tienda de ropa Ecuador",
    "Envíos a todo Ecuador",
    "Moda online",
    "Ropa de marca",
    "Comprar ropa online",
    "Fashion Ecuador",
    "Ropa trendy",
    "Tiendas Garage Elite",
    "Moda femenina",
    "Moda masculina",
    "Ropa infantil",
  ],

  creator: SITE_NAME,

  publisher: SITE_NAME,

  metadataBase: new URL(SITE_URL),

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },

  manifest: "/site.webmanifest",

  openGraph: {
    type: "website",
    locale: "es_EC",
    url: SITE_URL,
    siteName: SITE_NAME,

    title: "Tiendas Garage Elite | Tienda de ropa online",

    description:
      "Tienda online de ropa y moda para mujeres, hombres y niños. Envíos a todo Ecuador. Encuentra las últimas tendencias de moda con los mejores precios.",

    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Tiendas Garage Elite - Tienda de ropa online",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Tiendas Garage Elite | Tienda de ropa online",

    description:
      "Tienda online de ropa y moda para mujeres, hombres y niños. Envíos a todo Ecuador.",

    images: [`${SITE_URL}/twitter-image.jpg`],
  },

  alternates: {
    canonical: SITE_URL,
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

  verification: {
    google: "", // colocar Search Console cuando el dominio exista
  },

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },

  category: "Tienda de ropa",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${barlowCondensed.variable} dark`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        {/* Preconnect para dominios externos */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://firestore.googleapis.com" />
        <link rel="dns-prefetch" href="https://firebasestorage.googleapis.com" />

        {/* Theme init: debe ir primero para evitar flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />

        {/* Google Analytics */}
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        />

        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}', { send_page_view: false });
            `,
          }}
        />

        <link
          href="https://fonts.googleapis.com/icon?family=Material+Icons+Round"
          rel="stylesheet"
        />

        <StructuredData />
      </head>

      <body className="relative min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased">
        <ToastProvider>
          <OnboardingProvider>
            <LayoutContentClient>
              {children}
            </LayoutContentClient>
          </OnboardingProvider>
        </ToastProvider>
      </body>
    </html>
  );
}