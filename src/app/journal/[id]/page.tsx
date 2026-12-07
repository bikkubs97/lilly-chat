"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Header from "../../_partials/header";
import Footer from "../../_partials/footer";
import { Button } from "@/components/ui/button";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";
import LillyLoading from "@/components/illustrations/lilly-loading";

interface JournalEntry {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default function JournalEntryPage() {
  const { id } = useParams<{ id: string }>();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [message, setMessage] = useState("Loading journal entry…");

  useEffect(() => {
    async function fetchEntry() {
      try {
        const res = await fetch(`/api/journal/${id}`);
        const data = await res.json();

        if (!res.ok) {
          setMessage(data.error || "Unable to load this journal entry.");
          return;
        }

        setEntry(data.journalEntry);
        setMessage("");
      } catch (error) {
        console.error(error);
        setMessage("Could not load this journal entry.");
      }
    }

    fetchEntry();
  }, [id]);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-white via-emerald-50 to-white text-slate-900">
      <Header />
      <main className="floral-page mx-auto flex-1 w-full max-w-6xl px-6 pb-14 pt-24">
        <LillyFlowerScatter />
        <div className="flex justify-end">
          <Button asChild variant="secondary" size="sm">
            <Link href="/journal">← Back to Journal</Link>
          </Button>
        </div>

        {message === "Loading journal entry…" ? (
          <div className="glass-surface-strong mt-8 rounded-3xl p-8">
            <LillyLoading label={message} />
          </div>
        ) : message ? (
          <div className="mt-8 rounded-3xl border border-emerald-200 bg-white p-8 text-slate-700">{message}</div>
        ) : entry ? (
          <article className="glass-surface-strong mt-8 rounded-3xl p-6 sm:p-10">
            <p className="text-sm text-slate-600">{new Date(entry.createdAt).toLocaleString()}</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">{entry.title}</h1>
            <div className="mt-8 whitespace-pre-line text-lg leading-8 text-slate-800">{entry.content}</div>
          </article>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
