import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Journal",
  description: "Write private journal entries and reflect on your emotional wellbeing with Lilly.",
  robots: { index: false, follow: false },
};

export default function JournalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
