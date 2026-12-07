import type { Metadata } from "next";
import HomepageClient from "./homepage-client";

const siteUrl = "https://lilly.online";
const pageTitle = "AI Mental Wellness Companion for Chat, Journaling & Mood Tracking";
const pageDescription =
  "Meet Lilly, a private mental wellness companion for empathetic chat, personal journaling, and mood tracking. Start a conversation without creating an account.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Meet Lilly | A Private Space for Emotional Wellness",
    description: pageDescription,
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Meet Lilly | A Private Space for Emotional Wellness",
    description: pageDescription,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Lilly",
      description: pageDescription,
    },
    {
      "@type": "SoftwareApplication",
      name: "Lilly",
      url: siteUrl,
      applicationCategory: "HealthApplication",
      operatingSystem: "Web browser",
      description: pageDescription,
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <HomepageClient />
    </>
  );
}
