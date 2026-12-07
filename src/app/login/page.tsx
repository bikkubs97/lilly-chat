"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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

      <main className="floral-page flex flex-1 items-center justify-center px-4 pb-10 pt-28 sm:px-6 sm:py-16">
        <LillyFlowerScatter />
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md space-y-5 rounded-3xl border border-emerald-200 bg-white p-5 shadow-xl shadow-emerald-950/10 sm:space-y-6 sm:p-8"
        >
          <h1 className="text-3xl font-bold text-center text-slate-900">
            Login to Lilly
          </h1>

          {error && (
            <p className="text-red-700 text-sm text-center font-medium">{error}</p>
          )}
          {success && (
            <p className="text-green-700 text-sm text-center font-medium">{success}</p>
          )}

          <input
            type="email"
            placeholder="Email"
            autoComplete="email"
            className="min-h-12 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400 sm:text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            className="min-h-12 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400 sm:text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="text-right">
            <a
              href="/forgot-password"
              className="text-sm font-medium text-pink-700 transition-colors hover:text-pink-700"
            >
              Forgot password?
            </a>
          </div>

          <Button className="w-full" size="lg">
            Login
          </Button>

          <p className="text-center text-sm text-slate-600">
            Don’t have an account?{" "}
            <a
              href="/signup"
              className="font-medium text-pink-700 transition-colors hover:text-pink-700"
            >
              Sign up
            </a>
          </p>
        </form>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
