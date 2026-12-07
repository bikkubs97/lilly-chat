import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support Lilly",
  description: "Support Lilly's work on a private space for emotional wellbeing.",
  robots: { index: false, follow: false },
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
