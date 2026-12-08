"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

export default function SignupPage() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [comfortNote, setComfortNote] = useState("");
  const [comfortNoteUse, setComfortNoteUse] = useState("when-helpful");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Regex for strong password: at least one letter, one number, one special character
  const strongPasswordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&^_-]).*$/;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Reset messages
    setError("");
    setSuccess("");

    // Required fields validation
    if (!nickname.trim() || !email.trim() || !password || !rePassword) {
      setError("All fields are required.");
      return;
    }

    // Nickname length
    if (nickname.trim().length < 3) {
      setError("Nickname must be at least 3 characters long.");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Password length
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    // Strong password check
    if (!strongPasswordRegex.test(password)) {
      setError(
        "Password must contain at least one letter, one number, and one special character."
      );
      return;
    }

    // Password match
    if (password !== rePassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, email, password, comfortNote, comfortNoteUse }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || data.message || "Signup failed.");
        return;
      }

      const data = await res.json();
      setSuccess(data.verificationLink || data.message || "Signup successful. Please check your email to verify your account.");
      if (!data.verificationLink) {
        setTimeout(() => router.push("/login"), 3000);
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <main className="app-background floral-page flex min-h-screen flex-col text-slate-900">
      <Header />
      <LillyFlowerScatter />

      <section className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-28 sm:px-6 sm:pb-16">
        <form
          onSubmit={handleSubmit}
          className="glass-surface-strong w-full max-w-md space-y-5 rounded-[2rem] p-6 shadow-xl shadow-emerald-950/[0.08] sm:space-y-6 sm:p-9"
        >
          <div className="text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-pink-700">A gentle place to begin</p>
            <h1 className="text-3xl font-bold text-slate-900">Create your account</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">Save your journal, moodboard, and conversations in one private space.</p>
          </div>

          {error && (
            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-800">{error}</p>
          )}

          {success && (
            <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-800">{success}</p>
          )}

          <div className="space-y-4">
            <label className="block space-y-2 text-sm font-medium text-slate-800">
              <span>Nickname</span>
              <input type="text" autoComplete="nickname" placeholder="How should Lilly address you?" value={nickname} onChange={(e) => setNickname(e.target.value)} className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300" />
            </label>
            <label className="block space-y-2 text-sm font-medium text-slate-800">
              <span>Email</span>
              <input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300" />
            </label>
            <label className="block space-y-2 text-sm font-medium text-slate-800">
              <span>Password</span>
              <input type="password" autoComplete="new-password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300" />
            </label>
            <label className="block space-y-2 text-sm font-medium text-slate-800">
              <span>Confirm password</span>
              <input type="password" autoComplete="new-password" placeholder="Enter your password again" value={rePassword} onChange={(e) => setRePassword(e.target.value)} className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300" />
            </label>
          </div>

          <fieldset className="space-y-3 rounded-2xl border border-pink-200/80 bg-pink-50/50 p-4">
            <legend className="px-1 text-sm font-semibold text-slate-800">A little more about you <span className="font-normal text-slate-500">(optional)</span></legend>
            <p className="text-xs leading-5 text-slate-600">Share a place, moment, or memory that feels comforting. Lilly can use this as context in chats. You can skip it or change it later in your profile.</p>
            <label htmlFor="comfort-note" className="sr-only">A comforting place, moment, or memory</label>
            <textarea id="comfort-note" maxLength={1200} rows={3} value={comfortNote} onChange={(event) => setComfortNote(event.target.value)} placeholder="Maybe a beach at sunset, your grandmother's garden, or a song that brings you peace…" className="w-full resize-y rounded-xl border border-emerald-200/80 bg-white/85 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300" />
            <label className="block space-y-1.5 text-xs font-medium text-slate-700">
              <span>When should Lilly bring it up?</span>
              <select value={comfortNoteUse} onChange={(event) => setComfortNoteUse(event.target.value)} className="min-h-10 w-full rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-pink-300">
                <option value="when-helpful">When it seems relevant and helpful</option>
                <option value="only-when-asked">Only when I ask for it</option>
              </select>
            </label>
            <p className="text-xs text-slate-500">If provided, this note is stored with your account and sent to OpenAI as part of chat requests.</p>
          </fieldset>

          <Button type="submit" className="w-full rounded-2xl shadow-md shadow-pink-900/10" size="lg">
            Sign Up
          </Button>

          <p className="border-t border-emerald-900/10 pt-5 text-center text-sm text-slate-600">
            Already have an account? <Link href="/login" className="font-semibold text-pink-700 underline decoration-pink-300 underline-offset-4 transition-colors hover:text-pink-900">Sign in</Link>
          </p>
        </form>
      </section>

      <Footer />
    </main>
  );
}
