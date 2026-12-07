import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Cairo } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n/context";
import { PwaRegistrar } from "@/components/PwaRegistrar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JOY Car Rental — YOUR JOURNEY. OUR CARS | Luxury Car Rental & VIP Chauffeur Egypt",
  description:
    "Experience the joy of driving with our wide range of reliable cars across Egypt. VIP airport transfers, private sightseeing, executive business, and chauffeur services.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "JOY Car Rental",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#1D1D1B",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${jakarta.variable} ${cairo.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#1D1D1B] text-white antialiased selection:bg-[#FFBD00] selection:text-[#1D1D1B]">
        <I18nProvider>
          <PwaRegistrar />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
