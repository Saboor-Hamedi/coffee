import type { Metadata } from "next";
import "@/app/globals.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: "Coffee Cafe",
  image: "/coffee_logo.png",
  url: "https://coffeeshop-ui-2.vercel.app",
  telephone: "+62 812-3456-7890",
  email: "hello@coffeecafe.id",
  servesCuisine: "Coffee",
  description:
    "Freshly roasted beans, smooth flavor, and a warm cup made for your day.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jalan Coffee No. 123",
    addressLocality: "Jakarta",
    addressCountry: "ID",
  },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Monday", opens: "07:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Tuesday", opens: "07:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Wednesday", opens: "07:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Thursday", opens: "07:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "07:00", closes: "20:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:00", closes: "22:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "09:00", closes: "18:00" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://coffeeshop-ui-2.vercel.app"),
  title: {
    default: "Coffee Cafe – Best Coffee Shop | Freshly Brewed Coffee",
    template: "%s | Coffee Cafe",
  },
  description:
    "Coffee Cafe – Enjoy the best coffee, espresso, americano, and cappuccino. Freshly brewed, cozy ambiance, and premium quality beans in a modern coffee shop experience.",
  keywords: [
    "coffee shop", "cafe", "espresso", "americano", "cappuccino",
    "fresh coffee", "best coffee near me", "coffee beans", "barista",
    "coffee house", "specialty coffee", "brewed coffee",
  ],
  manifest: "/manifest.json",
  openGraph: {
    title: "Coffee Cafe – Best Coffee Shop | Freshly Brewed Coffee",
    description:
      "Enjoy the best coffee, espresso, americano, and cappuccino at Coffee Cafe. Freshly brewed and premium quality.",
    type: "website",
    locale: "id_ID",
    siteName: "Coffee Cafe",
    url: "https://coffeeshop-ui-2.vercel.app/",
    images: [
      {
        url: "/coffee_logo.png",
        width: 512,
        height: 512,
        alt: "Coffee Cafe logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Coffee Cafe – Best Coffee Shop | Freshly Brewed Coffee",
    description:
      "Enjoy the best coffee, espresso, americano, and cappuccino at Coffee Cafe. Freshly brewed and premium quality.",
    images: ["/coffee_logo.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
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
  alternates: {
    canonical: "https://coffeeshop-ui-2.vercel.app/",
  },
};

import NextTopLoader from 'nextjs-toploader';
import { NavbarWrapper } from "@/components/Navbar/NavbarWrapper";
import { CartProvider } from "@/context/CartContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#270c03" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="bg-white dark:bg-gray-900 dark:text-white duration-200 overflow-x-hidden antialiased"
        suppressHydrationWarning
      >
        <NextTopLoader color="#5a3f31" height={3} showSpinner={false} />
        <CartProvider>
          <NavbarWrapper />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
