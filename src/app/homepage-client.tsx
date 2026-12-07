"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, HeartHandshake, LockKeyhole, MessageCircle, Mic, Sparkles, Zap } from "lucide-react";
import { FlipWords } from "@/components/ui/shadcn-io/flip-words";
import { GradientText } from "@/components/ui/shadcn-io/gradient-text";
import Header from "./_partials/header";
import Footer from "./_partials/footer";
import Link from "next/link";
import SupportLilly from "@/components/support/support-lilly";
import ScrollReveal from "@/components/ui/scroll-reveal";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

export default function Homepage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetch("/api/session").then((response) => setIsLoggedIn(response.ok)).catch(() => setIsLoggedIn(false));
  }, []);

  return (
    <main className="app-background floral-page isolate relative min-h-screen overflow-hidden text-slate-900">
      <Header />
      <LillyFlowerScatter />

      {/* Hero Section */}
      <section className="relative isolate z-10 mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl items-center gap-12 px-6 py-28 sm:py-32 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-36">
        <div className="hero-edge-glow pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <span className="eyebrow eyebrow-green"><LockKeyhole className="mr-2 size-3.5" /><span className="private-checkin-copy">A private space to check in</span></span>

          <h1 className="mt-5 w-full overflow-visible px-2 py-[0.18em] text-5xl font-bold leading-[1.35] tracking-[-0.025em] sm:text-6xl md:text-7xl lg:px-0">
            <GradientText
              text="Meet Lilly"
              className="lilly-wordmark"
              gradient="linear-gradient(90deg, #873451 0%, #a94268 28%, #c4577d 52%, #a13f65 76%, #873451 100%)"
            />
          </h1>

          <p className="lilly-wordmark -mt-3 text-[1.35rem] font-medium tracking-[-0.02em] text-slate-900 sm:text-[1.5rem] md:text-[1.75rem] lg:pl-[0.12em]">
            Lilly is{" "}
            <FlipWords words={["Safe...", "Secure...", "Friendly...", "Anonymous...", "Understanding..."]} duration={3000} letterDelay={0.05} wordDelay={0.1} />
          </p>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-700 sm:text-lg">
            Chat with empathy, journal your thoughts, and track your emotional journey in one safe space. You don&apos;t have to create an account to start chatting.
          </p>

          <div className="mt-6 inline-flex max-w-xl flex-col items-center justify-center gap-2 rounded-2xl border border-pink-200/80 bg-white/70 px-4 py-3 text-center shadow-sm shadow-pink-900/5 sm:flex-row sm:gap-3">
            <div className="inline-flex items-center gap-2">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-pink-400/10 text-pink-700">
                <Mic className="size-4" aria-hidden="true" />
              </span>
              <span className="font-semibold text-slate-900">Voice chat is here.</span>
            </div>
            <p className="text-center text-sm leading-5 text-slate-800 sm:text-left">
              Talk to Lilly naturally, and she&apos;ll respond out loud.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="px-8">
              <Link href="/chat"><MessageCircle />Start a conversation <ArrowRight /></Link>
            </Button>
            {!isLoggedIn && <Button asChild size="lg" variant="outline" className="px-8"><Link href="/signup">Sign Up</Link></Button>}
          </div>
          <p className="mt-6 px-2 py-1 text-sm leading-6 text-slate-600">
            <span className="relative inline-block pr-1">
              Here whenever you need a moment to reflect.
              <span className="lilly-flower lilly-flower-2 absolute left-[calc(100%+0.35rem)] top-[calc(100%+3.85rem)] size-16" aria-hidden="true">
                <svg viewBox="0 0 40 44" fill="none" className="h-full w-full">
                  <path d="M12 43c7-11 12-19 15-29m-13 20c-5-5-8-6-11-5 2 5 5 8 10 8m10-9c5-5 9-6 13-4-3 5-7 8-13 8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  <path d="M27 14c-5-2-8-6-8-10 4 1 7 3 9 7 0-5 2-8 5-10 2 4 2 8 0 11 3-3 6-4 9-3-2 4-5 7-10 7" transform="translate(-4 2)" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  <circle cx="25" cy="15" r="1.3" fill="currentColor" />
                </svg>
              </span>
            </span>
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:mt-4">
          <div className="handdrawn-panel relative rounded-[2rem] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between border-b border-emerald-900/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-pink-100 text-pink-800"><HeartHandshake className="size-5" /></span>
                <div><p className="font-semibold text-slate-900">A moment with Lilly</p><p className="text-xs text-slate-600">A gentle place to begin</p></div>
              </div>
              <Sparkles className="size-4 text-pink-700" aria-hidden="true" />
            </div>
            <div className="space-y-4">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-50 px-4 py-3 text-sm leading-6 text-slate-800">
                It&apos;s been a lot to carry this week.
              </div>
              <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-pink-100 bg-white px-4 py-3 text-sm leading-6 text-slate-800 shadow-sm">
                I&apos;m glad you told me. What feels heaviest right now?
              </div>
              <div className="flex items-center gap-2 px-1 pt-1 text-xs text-slate-600"><span className="size-2 rounded-full bg-emerald-500" /> You can start with just one thought.</div>
            </div>
            <div className="mt-6 flex items-center justify-between rounded-full border border-emerald-900/10 bg-white/85 px-4 py-3 text-sm text-slate-500">
              <span>Share what&apos;s on your mind…</span><span className="flex size-8 items-center justify-center rounded-full bg-emerald-800 text-white"><ArrowRight className="size-4" /></span>
            </div>
          </div>
          <span className="hero-note" aria-hidden="true">A little room to breathe</span>
        </div>
      </section>

      {/* Why Lilly Section */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 py-20">
        <div className="space-y-10">
          <div className="text-center">
            <span className="eyebrow">Made for the everyday</span>
            <h3 className="editorial-heading mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-slate-900 sm:text-4xl">Support that meets you where you are.</h3>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-slate-700 sm:text-base">
              Lilly is built to be your quiet companion for emotional support, self-reflection, and personal growth.
              It blends empathetic chat support with private journaling and intelligent mood tracking so you can
              understand yourself better over time.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <ScrollReveal className="glass-surface rounded-3xl p-7 text-left">
              <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-pink-50 ring-1 ring-inset ring-pink-200">
                <MessageCircle className="size-5 text-pink-700" />
              </div>
              <h4 className="mb-2 text-xl font-semibold tracking-[-0.02em] text-slate-900">Warm Chat Support</h4>
              <p className="text-sm leading-6 text-slate-700">
                Type or talk with Lilly anytime, day or night. Voice chat lets you speak naturally and hear Lilly&apos;s response. The chat is designed to feel supportive, nonjudgmental,
                and easy to use—whether you need a quick check-in, a safe place to vent, or helpful emotional guidance.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="glass-surface rounded-3xl p-7 text-left">
              <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-pink-50 ring-1 ring-inset ring-pink-200">
                <Heart className="size-5 text-pink-700" />
              </div>
              <h4 className="mb-2 text-xl font-semibold tracking-[-0.02em] text-slate-900">Private Journals</h4>
              <p className="text-sm leading-6 text-slate-700">
                Capture your thoughts, track moments of growth, and revisit your feelings over time.
                Lilly&apos;s journal keeps your entries secure while helping you notice patterns and progress.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.16} className="glass-surface rounded-3xl p-7 text-left">
              <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-pink-50 ring-1 ring-inset ring-pink-200">
                <Zap className="size-5 text-pink-700" />
              </div>
              <h4 className="mb-2 text-xl font-semibold tracking-[-0.02em] text-slate-900">Mood Tracking</h4>
              <p className="text-sm leading-6 text-slate-700">
                Log how you feel after each chat session and watch your moodboard grow.
                The mood tracker turns your emotions into a visual calendar so you can understand trends and gain insight.
              </p>
            </ScrollReveal>
          </div>

          <ScrollReveal className="glass-surface-strong rounded-3xl p-8 text-center sm:p-10">
            <h4 className="mb-3 text-xl font-semibold tracking-[-0.02em] text-slate-900">Everything Connected</h4>
            <p className="mx-auto max-w-3xl text-sm leading-6 text-slate-700">
              Lilly brings together caring conversation, daily reflection, and mood analysis in one place. Your journal entries
              and moodboard work alongside the chat so you can feel supported today while building a clearer emotional picture
              for tomorrow.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <div id="support-lilly">
        <SupportLilly />
      </div>

      <div className="relative z-10"><Footer /></div>
    </main>
  );
}
