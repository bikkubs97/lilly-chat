"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, MessageCircle, Plus, Trash2 } from "lucide-react";
import Header from "../../_partials/header";
import Footer from "../../_partials/footer";
import { Button } from "@/components/ui/button";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";
import LillyLoading from "@/components/illustrations/lilly-loading";

interface Conversation {
  _id: string;
  title: string;
  updatedAt: string;
  lastMessage?: string;
  messageCount: number;
}

export default function ChatHistoryPage() {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    async function loadHistory() {
      try {
        const sessionResponse = await fetch("/api/session", { cache: "no-store" });
        if (!sessionResponse.ok) {
          setIsAuthenticated(false);
          return;
        }

        setIsAuthenticated(true);
        const response = await fetch("/api/conversations", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) {
          setMessage(data.error || "Unable to load your chat history.");
          return;
        }

        setConversations(data.conversations || []);
        setTotal(data.total ?? data.conversations?.length ?? 0);
      } catch {
        setMessage("Unable to load your chat history. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadHistory();
  }, []);

  async function deleteConversation(id: string, title: string) {
    if (!window.confirm(`Delete “${title}”?`)) return;

    try {
      const response = await fetch("/api/conversations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Unable to delete this conversation.");
        return;
      }

      setConversations((items) => items.filter((item) => item._id !== id));
      setTotal((count) => Math.max(0, count - 1));
      setMessage("");
    } catch {
      setMessage("Unable to delete this conversation. Please try again.");
    }
  }

  async function loadOlderConversations() {
    setIsLoadingMore(true);
    try {
      const response = await fetch(`/api/conversations?offset=${conversations.length}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load older conversations.");
      setConversations((items) => [...items, ...(data.conversations || [])]);
      setTotal(data.total ?? total);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load older conversations.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <div className="app-background flex min-h-screen flex-col text-slate-900">
      <Header />
      <main className="floral-page relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-14 pt-28 sm:px-6 sm:pt-32">
        <LillyFlowerScatter />
        <div className="relative z-10 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Your conversations</span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Chat history</h1>
            <p className="mt-2 text-sm text-slate-600">Return to a conversation whenever you’re ready.</p>
          </div>
          {isAuthenticated && (
            <Button type="button" onClick={() => router.push("/chat?new=1")} className="rounded-2xl">
              <Plus className="size-4" aria-hidden="true" /> New chat
            </Button>
          )}
        </div>

        {message && <div role="alert" className="relative z-10 mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{message}</div>}

        {isLoading ? (
          <div className="glass-surface-strong relative z-10 rounded-3xl p-10"><LillyLoading label="Loading your chat history…" /></div>
        ) : isAuthenticated === false ? (
          <section className="glass-surface-strong relative z-10 overflow-hidden rounded-[2rem] px-6 py-10 text-center sm:px-12 sm:py-14">
            <span className="eyebrow">Private to your account</span>
            <h2 className="mt-4 text-2xl font-semibold">Sign in to revisit your chats</h2>
            <p className="mx-auto mb-7 mt-3 max-w-lg text-sm leading-6 text-slate-700">Your saved conversations will be ready here when you sign in.</p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild className="rounded-2xl"><Link href="/login">Sign in</Link></Button>
              <Button asChild variant="secondary" className="rounded-2xl"><Link href="/signup">Create an account</Link></Button>
            </div>
          </section>
        ) : (
          <section className="relative z-10 space-y-4">
            <div className="flex items-center justify-between px-1 text-sm text-slate-600">
              <span>{total} {total === 1 ? "conversation" : "conversations"}</span>
              {total > conversations.length && <span>Showing {conversations.length} of {total}</span>}
            </div>
            {conversations.length === 0 ? (
              <div className="glass-surface-strong rounded-3xl px-6 py-10 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-pink-200 bg-pink-50 text-pink-700"><MessageCircle className="size-5" aria-hidden="true" /></span>
                <h2 className="mt-4 text-xl font-semibold">No saved chats yet</h2>
                <p className="mt-2 text-sm text-slate-600">Start a conversation with Lilly and your saved chats will appear here.</p>
                <Button asChild className="mt-5 rounded-2xl"><Link href="/chat?new=1">Start chatting</Link></Button>
              </div>
            ) : conversations.map((conversation) => {
              return (
                <article key={conversation._id} className="glass-surface group flex flex-col gap-4 rounded-3xl p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-lg hover:shadow-pink-900/[0.06] sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <Link href={`/chat?conversation=${encodeURIComponent(conversation._id)}`} className="min-w-0 flex-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="truncate text-lg font-semibold text-slate-900">{conversation.title || "Conversation with Lilly"}</h2>
                      <span className="rounded-full border border-pink-200 bg-pink-50 px-2.5 py-1 text-xs font-medium text-pink-800">{conversation.messageCount} {conversation.messageCount === 1 ? "message" : "messages"}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-700">{conversation.lastMessage || "Continue this conversation with Lilly."}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <span>{new Date(conversation.updatedAt).toLocaleString()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-pink-700">Continue chat <ArrowRight className="size-3.5" aria-hidden="true" /></span>
                    </div>
                  </Link>
                  <Button type="button" variant="ghost" size="icon" onClick={() => void deleteConversation(conversation._id, conversation.title)} aria-label={`Delete ${conversation.title}`} title="Delete conversation" className="self-end text-slate-500 hover:text-rose-700 sm:self-center">
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </article>
              );
            })}
            {total > conversations.length && <div className="flex justify-center pt-2"><Button type="button" variant="secondary" onClick={() => void loadOlderConversations()} disabled={isLoadingMore}>{isLoadingMore ? "Loading…" : "Load older conversations"}</Button></div>}
          </section>
        )}

        <div className="relative z-10 mt-8 flex justify-end">
          <Button asChild size="sm" variant="secondary" className="rounded-2xl"><Link href="/chat"><ArrowLeft className="size-4" aria-hidden="true" /> Back to chat</Link></Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
