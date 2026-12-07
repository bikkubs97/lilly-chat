"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  useEffect(() => {
    fetch("/api/session").then((response) => {
      if (response.ok) router.replace("/chat");
    }).catch(() => undefined);
  }, [router]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email || !password) {
      setError("Email and password are required.");
      setSuccess("");
      return;
    }

    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        setSuccess("");
        return;
      }

      setSuccess("Login successful! Redirecting...");
      setTimeout(() => {
        router.push("/chat"); // redirect after login
      }, 1500);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
      setSuccess("");
    }
  }

  return (
    <div className="app-background flex min-h-dvh flex-col text-slate-900">
      <Header />

      <main className="floral-page flex flex-1 items-start justify-center px-4 pb-10 pt-32 sm:items-center sm:px-6 sm:pb-16 sm:pt-28">
        <LillyFlowerScatter />
        <form
          onSubmit={handleLogin}
          className="glass-surface-strong w-full max-w-md space-y-5 rounded-[2rem] p-6 shadow-xl shadow-emerald-950/[0.08] sm:space-y-6 sm:p-9"
        >
          <div className="text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-pink-700">Welcome back</p>
            <h1 className="text-3xl font-bold text-slate-900">Sign in to Lilly</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">Pick up where you left off in your private space.</p>
          </div>

          {error && (
            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-800">{error}</p>
          )}
          {success && (
            <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-800">{success}</p>
          )}

          <label className="block space-y-2 text-sm font-medium text-slate-800">
            <span>Email</span>
            <input type="email" placeholder="you@example.com" autoComplete="email" className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300 sm:text-sm" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>

          <label className="block space-y-2 text-sm font-medium text-slate-800">
            <span>Password</span>
            <input type="password" placeholder="Your password" autoComplete="current-password" className="min-h-12 w-full rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-300 sm:text-sm" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>

          <div className="text-right">
            <Link href="/forgot-password" className="text-sm font-medium text-pink-700 underline decoration-pink-300 underline-offset-4 transition-colors hover:text-pink-900">
              Forgot password?
            </Link>
          </div>

          <Button className="w-full rounded-2xl shadow-md shadow-pink-900/10" size="lg">
            Login
          </Button>

          <p className="text-center text-sm text-slate-600">
            Don’t have an account?{" "}
            <Link href="/signup" className="font-semibold text-pink-700 underline decoration-pink-300 underline-offset-4 transition-colors hover:text-pink-900">
              Sign up
            </Link>
          </p>
        </form>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
