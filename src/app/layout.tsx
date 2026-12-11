import type { Metadata } from "next";
import "./globals.css";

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
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
