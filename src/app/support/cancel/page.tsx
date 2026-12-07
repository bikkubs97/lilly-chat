import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "../../_partials/header";
import Footer from "../../_partials/footer";
import LillyFlowerScatter from "@/components/illustrations/lilly-flower-scatter";

export default function SupportCancelPage() {
  return (
    <main className="floral-page flex min-h-screen flex-col bg-gradient-to-br from-white via-emerald-50 to-white text-slate-900">
      <Header />
      <LillyFlowerScatter />

      <section className="flex flex-1 items-center justify-center px-4 py-24">
        <div className="w-full max-w-lg rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-xl shadow-emerald-950/10">
          <Heart className="mx-auto mb-5 h-12 w-12 text-pink-700" />
          <h1 className="text-3xl font-bold">Donation canceled</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-700">
            No payment was completed. You can return to Lilly or try the test
            donation checkout again whenever you like.
          </p>
          <div className="mt-6 flex flex-col items-end gap-3 sm:flex-row sm:justify-end">
            <Button asChild>
              <Link href="/">Back to Lilly</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/#support-lilly">Try again</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
