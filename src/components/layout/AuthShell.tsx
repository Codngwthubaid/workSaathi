import { BadgeCheck, Banknote, MapPin, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { SITE } from "@/constants";
import { SafeImage } from "@/components/common/SafeImage";
import { Logo } from "@/components/common/Logo";

export const AuthShell = ({
  title,
  subtitle,
  children,
  sideTitle = "Local help, just around the corner.",
  sideText = "Book trusted home services or find the right people for your shop — built specially for Rampur.",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  sideTitle?: string;
  sideText?: string;
}) => (
  <section className="border-b border-line bg-surface">
    <div className="container-page grid gap-6 py-8 sm:py-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-stretch lg:gap-8">
      <div className="relative hidden min-h-[600px] overflow-hidden rounded-3xl bg-ink lg:block">
        <SafeImage
          src="/images/hero/hero-3.jpg"
          alt="Local cleaning professional at work in a Rampur home"
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        <div className="relative flex h-full flex-col justify-between p-8">
          <Logo inverted />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.15em] text-white backdrop-blur">
              <MapPin className="h-3 w-3" /> Rampur · 244901
            </span>
            <h2 className="mt-4 max-w-md text-3xl font-extrabold leading-tight text-white">{sideTitle}</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/65">{sideText}</p>
            <div className="mt-7 grid gap-2.5">
              {[
                { Icon: ShieldCheck, text: "Verified local professionals" },
                { Icon: Banknote, text: "Cash after service only" },
                { Icon: BadgeCheck, text: "Transparent demo prices & records" },
              ].map(({ Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-xs font-semibold text-white/80 backdrop-blur-sm"
                >
                  <Icon className="h-4 w-4 text-brand-300" /> {text}
                </div>
              ))}
            </div>
            <p className="mt-6 text-[10px] leading-4 text-white/35">
              {SITE.copyright} This is an academic demonstration. Authentication uses LocalStorage and is not
              production-grade security.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <div className="mb-6">
            <p className="eyebrow mb-2">WorkSaathi account</p>
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>
          </div>
          {children}
          <p className="mt-6 text-center text-[10px] leading-4 text-muted">
            By continuing, you agree to our{" "}
            <Link to="/terms-and-conditions" className="font-semibold text-brand-700 hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy-policy" className="font-semibold text-brand-700 hover:underline">
              Privacy Policy
            </Link>
            . Demo app only — never use real passwords.
          </p>
        </div>
      </div>
    </div>
  </section>
);
