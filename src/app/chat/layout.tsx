import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Chat",
  description: "A private space to chat with Lilly about your thoughts and feelings.",
  robots: { index: false, follow: false },
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
