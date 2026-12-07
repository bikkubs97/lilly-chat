"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";
import LillyLoading from "@/components/illustrations/lilly-loading";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !token) {
      setError("This reset link is missing required information.");
      return;
    }

    if (!password || !confirmPassword) {
      setError("Password and confirmation are required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }

      setSuccess(data.message || "Password reset successful.");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md space-y-6 rounded-3xl border border-emerald-200 bg-white p-8 shadow-xl shadow-emerald-950/10"
    >
      <h1 className="text-3xl font-bold text-center text-slate-900">
        Choose a new password
      </h1>

      {error && (
        <p className="text-red-700 text-sm text-center font-medium">{error}</p>
      )}
      {success && (
        <p className="text-green-700 text-sm text-center font-medium">
          {success}
        </p>
      )}

      <input
        type="password"
        placeholder="New password"
        className="w-full rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      <input
        type="password"
        placeholder="Confirm new password"
        className="w-full rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        required
      />

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
        size="lg"
      >
        {isSubmitting ? "Saving..." : "Reset password"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Need a fresh link?{" "}
        <Link
          href="/forgot-password"
          className="font-medium text-pink-700 transition-colors hover:text-pink-700"
        >
          Start again
        </Link>
      </p>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="floral-page min-h-screen bg-gradient-to-br from-white via-emerald-50 to-white text-slate-900 flex flex-col">
      <Header />
      <LillyFlowerScatter />

      <section className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="rounded-3xl border border-emerald-900/10 bg-white/75 p-8 shadow-sm">
              <LillyLoading label="Loading reset form…" />
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
