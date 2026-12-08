import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HelpCircle, MessageCircle, Search, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useDataStore } from "@/stores/dataStore";
import { cn } from "@/lib/utils";

export default function FaqPage() {
  const faqs = useDataStore((state) => state.faqs);
  const hydrated = useDataStore((state) => state.hydrated);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(faqs.map((faq) => faq.category)))],
    [faqs],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return faqs.filter((faq) => {
      const inCategory = category === "All" || faq.category === category;
      const matches =
        !needle ||
        faq.question.toLowerCase().includes(needle) ||
        faq.answer.toLowerCase().includes(needle);
      return inCategory && matches;
    });
  }, [faqs, query, category]);

  return (
    <>
      <PageHeader
        title="Frequently asked questions"
        eyebrow="Help centre"
        subtitle="Clear answers about home service bookings, cash payments, shop staff hiring and your WorkSaathi demo account."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
        action={
          <Button asChild variant="outline" className="bg-white">
            <Link to="/contact">
              <MessageCircle className="h-4 w-4" /> Contact support
            </Link>
          </Button>
        }
      />

      <div className="container-page py-9">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
              <label htmlFor="faq-search" className="sr-only">
                Search the FAQ
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <Input
                  id="faq-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by topic, booking ID or question…"
                  className="pl-10"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors",
                      category === item
                        ? "border-brand-700 bg-brand-700 text-white"
                        : "border-line bg-white text-muted hover:border-brand-200 hover:text-brand-800",
                    )}
                  >
                    {item}
                    <span className={cn("ml-1.5", category === item ? "text-white/60" : "text-muted/60")}>
                      {item === "All" ? faqs.length : faqs.filter((faq) => faq.category === item).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-5 text-xs text-muted" aria-live="polite">
              Showing <span className="font-bold text-ink">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "answer" : "answers"}
              {category !== "All" ? ` in ${category}` : ""}
              {query.trim() ? ` matching “${query.trim()}”` : ""}.
            </p>

            {filtered.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={HelpCircle}
                  title="No matching answers"
                  description="Try a different search term or clear the category filter. Our demo support team can also help."
                  secondaryAction={
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setQuery("");
                          setCategory("All");
                        }}
                      >
                        Clear search
                      </Button>
                      <Button asChild>
                        <Link to="/contact">Contact support</Link>
                      </Button>
                    </div>
                  }
                />
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-line bg-white px-5 sm:px-6">
                <Accordion type="multiple" className="divide-y-0">
                  {filtered.map((faq) => (
                    <AccordionItem key={faq.id} value={faq.id}>
                      <AccordionTrigger>
                        <span className="flex items-start gap-3 pr-2 text-left">
                          <span className="mt-0.5 hidden rounded-md bg-brand-50 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand-700 sm:inline-block">
                            {faq.category}
                          </span>
                          <span>{faq.question}</span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="sm:pl-[70px]">{faq.answer}</div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}

            <p className="mt-4 text-[10px] leading-5 text-muted">
              Answers reflect the demo platform configured for Rampur, Uttar Pradesh. Policies may be simplified for
              this academic project.
            </p>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-brand-100 bg-brand-50 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm">
                <MessageCircle className="h-5 w-5" />
              </span>
              <h2 className="mt-3 text-sm font-extrabold text-brand-900">Still need an answer?</h2>
              <p className="mt-1.5 text-[11px] leading-5 text-brand-900/75">
                Use the demo contact form with your booking or hiring request ID. Support replies are simulated and never
                leave your browser.
              </p>
              <Button asChild size="sm" className="mt-4 w-full">
                <Link to="/contact">
                  Contact support <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">Quick links</h2>
              <div className="mt-3 space-y-1">
                {[
                  { label: "Manage my bookings", to: "/my-bookings" },
                  { label: "Hiring requests", to: "/my-hiring-requests" },
                  { label: "Saved addresses", to: "/profile/addresses" },
                  { label: "Cancellation policy", to: "/cancellation-policy" },
                  { label: "Terms & conditions", to: "/terms-and-conditions" },
                  { label: "Privacy policy", to: "/privacy-policy" },
                ].map((link) => (
                  <Link
                    key={link.to + link.label}
                    to={link.to}
                    className="flex items-center justify-between rounded-lg px-2 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-surface hover:text-brand-800"
                  >
                    {link.label}
                    <ArrowRight className="h-3 w-3 text-muted" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-700" />
                <p className="text-[11px] font-extrabold">Cash after service only</p>
              </div>
              <p className="mt-1.5 text-[10px] leading-5 text-muted">
                WorkSaathi never asks for card, UPI or wallet details. Pay your service professional in cash after the
                completed work, and shop wages directly to the agreed worker.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
