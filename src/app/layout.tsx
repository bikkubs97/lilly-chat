import type { Metadata } from "next";
import { Cormorant_Garamond, Dancing_Script, Montserrat } from "next/font/google";

import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"], // optional: add weights you need
});
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
const dancingScript = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Lilly | AI Mental Wellness Companion",
    template: "%s | Lilly",
  },
  description:
    "Lilly is a private mental wellness companion for empathetic chat, personal journaling, and mood tracking.",
  applicationName: "Lilly",
  metadataBase: new URL("https://lilly.online"),
  openGraph: {
    title: "Lilly | AI Mental Wellness Companion",
    description:
      "Private chat support, journaling, and mood tracking for emotional wellness.",
    type: "website",
    siteName: "Lilly",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Meet Lilly, your private mental wellness companion" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lilly | AI Mental Wellness Companion",
    description:
      "Private chat support, journaling, and mood tracking for emotional wellness.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${montserrat.variable} ${cormorant.variable} ${dancingScript.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
