"use client";

import React, { useEffect, useState } from "react";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ScrollReveal from "@/components/ui/scroll-reveal";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";
import LillyLoading from "@/components/illustrations/lilly-loading";

interface JournalEntry {
  _id?: string;
  title: string;
  content: string;
  createdAt: string;
}

const JOURNAL_PREVIEW_LENGTH = 180;

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [nickname, setNickname] = useState("Your");

  async function fetchEntries() {
    try {
      const res = await fetch("/api/journal");

      if (!res.ok) {
        setMessage("Unable to load journal entries.");
        return;
      }

      const data = await res.json();
      setEntries(data.journals || []);
    } catch (error) {
      console.error(error);
      setMessage("Could not load journal entries.");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!title.trim() || !content.trim()) {
      setMessage("Please add both a title and journal content.");
      return;
    }

    setIsSaving(true);

    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      if (!res.ok) {
        const data = await res.json();
        setMessage(data.error || "Unable to save your journal entry.");
        return;
      }

      const data = await res.json();
      setEntries((prev) => [data.journalEntry, ...prev]);
      setTitle("");
      setContent("");
      setMessage("Journal saved successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Could not save the journal entry.");
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    fetch("/api/session").then(async (response) => {
      if (!response.ok) { setIsAuthenticated(false); return; }
      const session = await response.json();
      setNickname(session.nickname || "Your");
      setIsAuthenticated(true);
      await fetchEntries();
    }).catch(() => setIsAuthenticated(false));
  }, []);

  const journalsHeading = nickname === "Your" ? "Your Journals" : `${nickname}${nickname.endsWith("s") ? "'" : "'s"} Journals`;

  return (
    <div className="app-background flex min-h-screen flex-col text-slate-900">
      <Header />
      <main className="floral-page mx-auto flex-1 w-full max-w-7xl px-6 pb-14 pt-24">
        <LillyFlowerScatter />
        {isAuthenticated !== null && <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">A moment for yourself</span>
            <h1 className="mt-3 text-4xl font-bold tracking-tight">Your Journal</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Capture thoughts, notice patterns, and make space for how you feel.</p>
          </div>
          <Button asChild size="sm" variant="secondary" className="self-start rounded-2xl sm:self-auto">
            <Link href="/chat">Back to Chat</Link>
          </Button>
        </div>}
        {message && (
          <div role="status" className={`mb-6 rounded-2xl border p-4 text-sm ${message.includes("successfully") ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-pink-200 bg-pink-50 text-slate-800"}`}>{message}</div>
        )}

        {isAuthenticated === false ? (
          <ScrollReveal className="glass-surface-strong relative overflow-hidden rounded-[2rem] px-6 py-10 text-center sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -right-10 -top-12 size-48 rounded-full bg-pink-100/70 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full border border-pink-200 bg-pink-50 text-2xl text-pink-700 shadow-sm" aria-hidden="true">✿</span>
              <span className="eyebrow">Your thoughts, privately</span>
              <h2 className="mt-4 text-3xl font-semibold text-slate-900">Make room for your thoughts</h2>
              <p className="mx-auto mb-8 mt-3 max-w-xl text-sm leading-6 text-slate-700">
                Sign in to write, save, and revisit your journal entries whenever you need a moment to reflect.
              </p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild className="rounded-2xl px-7 shadow-md shadow-pink-900/10">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild variant="secondary" className="rounded-2xl px-7">
                  <Link href="/signup">Create an account</Link>
                </Button>
              </div>
            </div>
          </ScrollReveal>
        ) : isAuthenticated === true ? (
          <>
            <ScrollReveal className="mt-8 mb-10">
              <form onSubmit={handleSubmit} className="glass-surface-strong rounded-[2rem] p-5 shadow-xl shadow-emerald-950/[0.05] sm:p-8">
                <div className="mb-6 flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-pink-700">Start with what’s on your mind</span>
                  <h2 className="text-2xl font-semibold text-slate-900">New journal entry</h2>
                </div>
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-medium text-slate-800">Title</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300"
                    placeholder="A few words to name this moment"
                    aria-label="Journal title"
                  />
                </div>
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-medium text-slate-800">Your reflection</label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={10}
                    className="w-full resize-y rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 leading-7 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300"
                    placeholder="Write freely. This space is yours..."
                    aria-label="Journal entry"
                  />
                </div>
                <Button type="submit" disabled={isSaving} className="rounded-2xl px-6 shadow-md shadow-pink-900/10">
                  {isSaving ? "Saving..." : "Save Journal"}
                </Button>
              </form>
            </ScrollReveal>

            <section className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-pink-700">Your reflections</span>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900">{journalsHeading}</h2>
                </div>
                {entries.length > 0 && <span className="rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600">{entries.length} {entries.length === 1 ? "entry" : "entries"}</span>}
              </div>
              {entries.length === 0 ? (
                <ScrollReveal className="glass-surface rounded-3xl p-8 text-slate-700">
                  <p className="font-medium text-slate-900">Your journal is ready when you are.</p>
                  <p className="mt-1 text-sm">Use the form above to save your first reflection.</p>
                </ScrollReveal>
              ) : (
                entries.map((entry, index) => (
                  <ScrollReveal key={entry._id ?? entry.title} delay={Math.min(index, 4) * 0.05}>
                    <Link
                      href={`/journal/${entry._id}`}
                      className="glass-surface block rounded-3xl p-6 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-lg hover:shadow-pink-900/[0.06] focus:outline-none focus:ring-2 focus:ring-pink-300 sm:p-7"
                    >
                      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <h2 className="min-w-0 break-words text-xl font-semibold text-slate-900">{entry.title}</h2>
                        <span className="shrink-0 text-sm text-slate-600">{new Date(entry.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="break-words text-slate-800">
                        {entry.content.slice(0, JOURNAL_PREVIEW_LENGTH)}
                        {entry.content.length > JOURNAL_PREVIEW_LENGTH ? "…" : ""}
                      </p>
                      <span className="mt-4 inline-block text-sm font-medium text-pink-700">Read full entry →</span>
                    </Link>
                  </ScrollReveal>
                ))
              )}
            </section>
          </>
        ) : (
          <div className="glass-surface-strong rounded-3xl p-8">
            <LillyLoading label="Checking your sign-in…" />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
