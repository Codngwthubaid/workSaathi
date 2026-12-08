import { Link } from "react-router-dom";
import { ArrowLeft, FileText, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalPageProps {
  title: string;
  subtitle: string;
  updated: string;
  sections: LegalSection[];
}

export const LegalPage = ({ title, subtitle, updated, sections }: LegalPageProps) => (
  <>
    <PageHeader
      title={title}
      subtitle={subtitle}
      eyebrow="WorkSaathi policies"
      breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/contact">
            <ArrowLeft className="h-3.5 w-3.5" /> Contact support
          </Link>
        </Button>
      }
    />

    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-2xl border border-line bg-white p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">On this page</p>
            <nav className="mt-2 space-y-0.5" aria-label="Policy sections">
              {sections.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:bg-surface hover:text-brand-800"
                >
                  <span className="w-4 shrink-0 text-[9px] font-extrabold text-brand-500">{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </a>
              ))}
            </nav>
            <div className="mt-3 rounded-xl bg-surface p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-extrabold">
                <FileText className="h-3 w-3 text-brand-700" /> Last updated
              </p>
              <p className="mt-0.5 text-[10px] text-muted">{updated}</p>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="flex items-start gap-2 text-[11px] leading-5 text-amber-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <span className="font-extrabold">Academic demonstration only.</span> WorkSaathi is a frontend-only college
                project. The policies below are illustrative, not legally binding, and no real services, payments or
                employment are provided. Do not rely on them for a real commercial transaction.
              </span>
            </p>
          </div>

          <article className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">WorkSaathi · Rampur, Uttar Pradesh</p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>
            <p className="mt-2 text-[10px] font-semibold text-muted">Effective date: {updated}</p>
            <div className="mt-6 space-y-7">
              {sections.map((section, index) => (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2 className="flex items-baseline gap-2 text-base font-extrabold">
                    <span className="text-[10px] font-extrabold text-brand-500">{String(index + 1).padStart(2, "0")}</span>
                    {section.title}
                  </h2>
                  <div className="mt-2 space-y-2">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="text-[12px] leading-6 text-muted">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets && (
                      <ul className="mt-1 space-y-1.5">
                        {section.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2 text-[12px] leading-6 text-muted">
                            <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-8 rounded-xl bg-surface p-4">
              <p className="text-xs font-extrabold">Questions about this policy?</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">
                Contact the demo WorkSaathi team at support@worksaathi.example or +91 90000 24490. This contact information
                is fictional.
              </p>
              <Button asChild size="sm" className="mt-3">
                <Link to="/contact">Contact us</Link>
              </Button>
            </div>
          </article>
        </div>
      </div>
    </div>
  </>
);
