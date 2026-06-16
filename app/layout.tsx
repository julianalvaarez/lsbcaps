import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import dynamic from 'next/dynamic';
import { Toaster } from 'sonner';

const NavbarWrapper = dynamic(() => import('@/components/NavbarWrapper'));

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "LSB CAPS | Gorras Premium en Wilde, Avellaneda",
    template: "%s | LSB CAPS",
  },
  description: "La mejor selección de gorras premium en Wilde, Avellaneda. Envíos inmediatos y por encargo. Streetwear de alta calidad en Argentina.",
  keywords: [
    "gorras", "gorras premium", "lsb caps", "gorras wilde", "gorras avellaneda",
    "gorras argentina", "streetwear argentina", "new era argentina", "gorras importadas",
    "comprar gorras wilde", "tienda de gorras", "lsb wilde", "gorras por encargo"
  ],
  authors: [{ name: "LSB CAPS" }],
  creator: "LSB CAPS",
  publisher: "LSB CAPS",
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  openGraph: {
    title: "LSB CAPS | Gorras Premium",
    description: "Tienda exclusiva de gorras en Wilde, Avellaneda. Calidad premium y envíos a todo el país.",
    url: "https://lsbcaps.com.ar",
    siteName: "LSB CAPS",
    images: [
      {
        url: "https://lsbcaps.com.ar/lsbcaps.jpg",
        width: 1200,
        height: 630,
        alt: "LSB CAPS Logo",
      },
    ],
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LSB CAPS | Gorras Premium",
    description: "La mejor selección de gorras en Wilde, Avellaneda.",
    images: ["https://lsbcaps.com.ar/lsbcaps.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className={`${inter.className} antialiased selection:bg-black selection:text-white`}>
        <a href="#main-content" className="skip-link">
          Saltar al contenido principal
        </a>
        <Toaster position="top-center" expand={false} richColors />
        <NavbarWrapper />
        <main id="main-content">
          {children}
        </main>
      </body>
    </html>
  );
}
