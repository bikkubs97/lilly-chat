import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Choose a New Password",
  description: "Set a new password for your Lilly account.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
