"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "../_partials/header";
import Footer from "../_partials/footer";
import { Button } from "@/components/ui/button";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";
import LillyLoading from "@/components/illustrations/lilly-loading";

function VerifyEmailCard() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";
  const [message, setMessage] = useState("Verifying your email...");
  const [error, setError] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    async function verifyEmail() {
      if (!email || !token) {
        setMessage("");
        setError("This verification link is missing required information.");
        return;
      }

      try {
        const response = await fetch("/api/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, token }),
        });

        const data = await response.json();

        if (!response.ok) {
          setMessage("");
          setError(data.error || "Unable to verify your email.");
          return;
        }

        setIsVerified(true);
        setMessage(data.message || "Email verified successfully.");
      } catch (err) {
        console.error(err);
        setMessage("");
        setError("Something went wrong. Please try again.");
      }
    }

    verifyEmail();
  }, [email, token]);

  return (
    <div className="w-full max-w-md rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-xl shadow-emerald-950/10">
      <h1 className="text-3xl font-bold text-slate-900">Verify email</h1>

      {message && (
        <p className="mt-5 text-sm font-medium text-green-700">{message}</p>
      )}

      {error && (
        <p className="mt-5 text-sm font-medium text-red-700">{error}</p>
      )}

      <div className="mt-8 flex justify-end">
        <Button asChild size="lg">
          <Link href={isVerified ? "/login" : "/signup"}>
            {isVerified ? "Go to login" : "Back to signup"}
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="floral-page flex min-h-screen flex-col bg-gradient-to-br from-white via-emerald-50 to-white text-slate-900">
      <Header />
      <LillyFlowerScatter />

      <section className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="rounded-3xl border border-emerald-900/10 bg-white/75 p-8 shadow-sm">
              <LillyLoading label="Loading verification…" />
            </div>
          }
        >
          <VerifyEmailCard />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
