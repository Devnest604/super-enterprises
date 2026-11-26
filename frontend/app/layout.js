import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Suspense } from "react";

import AuthProvider from "@/components/auth/AuthProvider";
import SignInNudge from "@/components/auth/SignInNudge";
import CallbackProvider from "@/components/callback/CallbackProvider";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import Offer from "@/components/layout/Offer";
import SiteOnly from "@/components/layout/SiteOnly";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import MotionProvider from "@/components/motion/MotionProvider";
import SmoothScroll from "@/components/providers/SmoothScroll";
import { SITE_URL } from "@/lib/seo";
import { SITE } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: `${SITE.name} — Tours & Travels in Udupi since 1991`,
    template: `%s · ${SITE.name}`,
  },
  description:
    "Holiday packages across India and abroad, air tickets, visas, passports and Umrah & Hajj. Super Enterprises, Udupi's trusted travel partner since 1991.",
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: SITE.name, locale: "en_IN", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#2b211b" };

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: browser tools/extensions add attributes (e.g. a custom cursor style) to
    // <html>/<body> before React loads. This only silences attribute mismatches on these two tags.
    <html lang="en-IN" className={`${cormorant.variable} ${manrope.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-espresso focus:px-5 focus:py-2 focus:text-cream"
        >
          Skip to content
        </a>
        <MotionProvider>
          <AuthProvider>
            <CallbackProvider>
              <SiteOnly>
                <SmoothScroll />
                {/* The offer comes from the API; Suspense keeps the rest of the shell static if it is not cached. */}
                <Suspense fallback={null}>
                  <Offer />
                </Suspense>
                <Header />
              </SiteOnly>
              <main id="main" className="flex-1">
                {children}
              </main>
              <SiteOnly>
                <Footer />
                <WhatsAppButton />
              </SiteOnly>
              <SignInNudge />
            </CallbackProvider>
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
