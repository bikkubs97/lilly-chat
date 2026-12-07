import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, HeartHandshake, MessageCircle } from "lucide-react";
import Header from "./_partials/header";
import Footer from "./_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="app-background floral-page isolate relative flex min-h-dvh flex-col overflow-hidden text-slate-900">
      <Header />
      <LillyFlowerScatter />

      <main className="relative z-10 flex w-full flex-1 items-center justify-center px-4 pb-12 pt-28 sm:px-6 sm:pb-16 sm:pt-32">
        <section className="glass-surface-strong w-full max-w-2xl rounded-[2rem] px-6 py-10 text-center sm:px-12 sm:py-14">
          <span className="eyebrow eyebrow-green"><HeartHandshake className="mr-2 size-3.5" aria-hidden="true" />A little detour</span>
          <h1 className="editorial-heading mt-6 text-[5.5rem] leading-[0.9] text-pink-800 sm:text-[7rem]">404</h1>
          <h2 className="editorial-heading mt-4 text-3xl text-slate-900 sm:text-4xl">This page couldn&apos;t be found.</h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
            The link may be out of date, or the page may have moved. You can head home or start a conversation with Lilly.
          </p>

          <div className="mx-auto mt-8 flex w-full max-w-md flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/"><ArrowLeft aria-hidden="true" />Back to Home</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <Link href="/chat"><MessageCircle aria-hidden="true" />Start Chatting</Link>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
