import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "../../_partials/header";
import Footer from "../../_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

export default function SupportSuccessPage() {
  return (
    <main className="floral-page flex min-h-screen flex-col bg-gradient-to-br from-white via-emerald-50 to-white text-slate-900">
      <Header />
      <LillyFlowerScatter />

      <section className="flex flex-1 items-center justify-center px-4 py-24">
        <div className="w-full max-w-lg rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-xl shadow-emerald-950/10">
          <CheckCircle2 className="mx-auto mb-5 h-12 w-12 text-emerald-700" />
          <h1 className="text-3xl font-bold">Thank you for supporting Lilly</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-700">
            This payment flow is currently marked as a test donation page. If
            you used Stripe test details, no real charge was made.
          </p>
          <div className="mt-6 flex justify-end">
            <Button asChild>
              <Link href="/">Back to Lilly</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
