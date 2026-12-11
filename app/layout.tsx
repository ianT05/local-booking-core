import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.brandName} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.brandName}`,
  },
  description:
    siteConfig.tagline,
  keywords: siteConfig.keywords,
  icons: {
    icon: [
      { url: siteConfig.logoUrl, type: "image/jpeg" },
    ],
    shortcut: siteConfig.logoUrl,
    apple: siteConfig.logoUrl,
  },
  openGraph: {
    title: `${siteConfig.brandName} | ${siteConfig.tagline}`,
    description: siteConfig.tagline,
    siteName: siteConfig.brandName,
    locale: siteConfig.locale,
    type: "website",
    images: [
      {
        url: siteConfig.logoUrl,
        width: 800,
        height: 800,
        alt: siteConfig.logoAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.brandName} | ${siteConfig.tagline}`,
    description: siteConfig.tagline,
    images: [siteConfig.logoUrl],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-[#EAE3D2]">
        {children}
      </body>
    </html>
  );
}