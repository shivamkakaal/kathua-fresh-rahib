import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./components/AuthProvider";
import { getSiteSettings } from "@/lib/settings";
import ChatAgent from "./components/ChatAgent";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kathua Fresh | Eat Healthy, Live Fresh | Fresh Fruits & Healthy Food",
  description:
    "Kathua Fresh - Premium fresh fruit cups, fruit bowls, fresh juices, smoothies, sprouts & healthy snacks. Handpicked fruits & healthy bowls, prepared fresh daily in Kathua, J&K. Order now for delivery or pickup!",
  keywords: [
    "Kathua Fresh",
    "fresh fruits",
    "fruit cups",
    "fruit bowls",
    "fresh juice",
    "smoothies",
    "healthy food",
    "Kathua",
    "J&K",
    "organic",
    "healthy snacks",
  ],
  openGraph: {
    title: "Kathua Fresh | Eat Healthy, Live Fresh",
    description:
      "Premium fresh fruit cups, bowls, juices & healthy food. Prepared fresh daily in Kathua.",
    type: "website",
    locale: "en_IN",
    siteName: "Kathua Fresh",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        {settings.store_favicon && <link rel="icon" href={settings.store_favicon} />}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#16A34A" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Kathua Fresh" />
      </head>
      <body className="antialiased bg-[var(--brand-bg)]">
        <AuthProvider>
          {children}
        </AuthProvider>
        <ChatAgent />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(registration) {
                    console.log('ServiceWorker registration successful with scope: ', registration.scope);
                  }, function(err) {
                    console.log('ServiceWorker registration failed: ', err);
                  });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
