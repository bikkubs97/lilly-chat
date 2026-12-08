"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const router = useRouter();
  const [comfortNote, setComfortNote] = useState("");
  const [comfortNoteUse, setComfortNoteUse] = useState("when-helpful");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/profile", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) { router.replace("/login"); return; }
      const profile = await response.json();
      setComfortNote(profile.comfortNote || "");
      setComfortNoteUse(profile.comfortNoteUse || "when-helpful");
    }).catch(() => setError("Could not load your profile. Please try again.")).finally(() => setLoading(false));
  }, [router]);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comfortNote, comfortNoteUse }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save your profile.");
      setMessage("Your comfort note has been saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save your profile.");
    } finally { setSaving(false); }
  }

  return <main className="app-background floral-page flex min-h-screen flex-col text-slate-900">
    <Header /><LillyFlowerScatter />
    <section className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-28 sm:px-6">
      <form onSubmit={saveProfile} className="glass-surface-strong w-full max-w-xl space-y-5 rounded-[2rem] p-6 shadow-xl shadow-emerald-950/[0.08] sm:p-9">
        <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-700">Your profile</p><h1 className="mt-2 text-3xl font-bold">Comfort note</h1><p className="mt-2 text-sm leading-6 text-slate-600">Save a place, moment, or memory that may help you feel grounded. This is optional, private to your account, and you can edit or clear it whenever you like.</p></div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
        <label htmlFor="comfort-note" className="block space-y-2 text-sm font-medium">What would you like Lilly to know?
          <textarea id="comfort-note" disabled={loading} maxLength={1200} rows={5} value={comfortNote} onChange={(event) => setComfortNote(event.target.value)} placeholder="A place, moment, memory, or small detail that feels comforting…" className="w-full rounded-2xl border border-emerald-200/80 bg-white/80 px-4 py-3 font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300" />
        </label>
        <label className="block space-y-2 text-sm font-medium">When may Lilly bring it up?
          <select disabled={loading} value={comfortNoteUse} onChange={(event) => setComfortNoteUse(event.target.value)} className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/80 px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-pink-300">
            <option value="when-helpful">When it seems relevant and helpful</option><option value="only-when-asked">Only when I ask for it</option>
          </select>
        </label>
        <p className="text-xs leading-5 text-slate-500">When you chat, this note is included in the request sent to OpenAI. Clear the text and save to remove it from future chats.</p>
        <Button type="submit" disabled={loading || saving} className="w-full rounded-2xl" size="lg">{saving ? "Saving…" : "Save changes"}</Button>
      </form>
    </section>
    <Footer />
  </main>;
}
