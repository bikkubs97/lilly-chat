"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setResetLink("");

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to create a reset link.");
        return;
      }

      setSuccess(data.message || "Password reset email sent.");
      if (data.resetLink) {
        setResetLink(data.resetLink);
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="floral-page min-h-screen bg-gradient-to-br from-white via-emerald-50 to-white text-slate-900 flex flex-col">
      <Header />
      <LillyFlowerScatter />

      <section className="flex-1 flex items-center justify-center px-4 py-12">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md space-y-6 rounded-3xl border border-emerald-200 bg-white p-8 shadow-xl shadow-emerald-950/10"
        >
          <h1 className="text-3xl font-bold text-center text-slate-900">
            Reset your password
          </h1>

          {error && (
            <p className="text-red-700 text-sm text-center font-medium">{error}</p>
          )}
          {success && (
            <p className="text-green-700 text-sm text-center font-medium">
              {success}
            </p>
          )}
          {success && (
            <p className="text-sm text-center text-slate-700">
              If you do not see the email in a minute, check your spam or junk
              folder.
            </p>
          )}

          <input
            type="email"
            placeholder="Email"
            className="w-full rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          {resetLink && (
            <Link
              href={resetLink}
              className="block break-all rounded-lg border border-pink-300/40 bg-emerald-50 p-3 text-sm text-pink-800 transition hover:border-pink-300"
            >
              Open reset link
            </Link>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
            size="lg"
          >
            {isSubmitting ? "Creating link..." : "Create reset link"}
          </Button>

          <p className="text-center text-sm text-slate-600">
            Remembered it?{" "}
            <Link
              href="/login"
              className="font-medium text-pink-700 transition-colors hover:text-pink-700"
            >
              Log in
            </Link>
          </p>
        </form>
      </section>

      <Footer />
    </main>
  );
}
