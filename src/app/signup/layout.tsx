import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Create a Lilly account to save your private conversations, journal entries, and mood history.",
  robots: { index: false, follow: false },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
