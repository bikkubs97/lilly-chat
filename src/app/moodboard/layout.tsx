import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Moodboard",
  description: "Review your personal mood history and emotional patterns in Lilly.",
  robots: { index: false, follow: false },
};

export default function MoodboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
