import { Link } from "react-router-dom";
import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { toast } from "sonner";
import { RAM_PUR_LOCALITIES, SITE } from "@/constants";
import { Logo } from "@/components/common/Logo";
import { useTranslate } from "@/hooks/useApp";
import { useSettingsStore } from "@/stores/settingsStore";

const footerGroups = [
  {
    title: "WorkSaathi",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Our Services", to: "/services" },
      { label: "How It Works", to: "/#how-it-works" },
      { label: "Hire Staff", to: "/hire-staff" },
      { label: "Contact Us", to: "/contact" },
    ],
  },
  {
    title: "Customer Support",
    links: [
      { label: "Help Centre", to: "/contact" },
      { label: "FAQs", to: "/faq" },
      { label: "Cancellation Policy", to: "/cancellation-policy" },
      { label: "Terms and Conditions", to: "/terms-and-conditions" },
      { label: "Privacy Policy", to: "/privacy-policy" },
    ],
  },
];

export const Footer = () => {
  const t = useTranslate();
  const language = useSettingsStore((state) => state.language);
  const toggleLanguage = useSettingsStore((state) => state.toggleLanguage);

  const socialNotAvailable = (network: string) =>
    toast.info(`${network} is a demo placeholder`, {
      description: "WorkSaathi is an independent academic project and does not operate live social channels.",
    });

  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="container-page py-12 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.8fr_0.8fr_1fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-xs text-sm leading-6 text-white/65">
              Trusted home services and local shop staff hiring, built exclusively for the people and businesses of
              Rampur, Uttar Pradesh.
            </p>
            <p className="mt-4 text-sm font-bold text-brand-200">“{t("footer.madeFor")}”</p>
            <div className="mt-6 space-y-2.5 text-xs text-white/70">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-300" />
                {SITE.address}
              </p>
              <a href={`tel:${SITE.supportPhone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-white">
                <Phone className="h-3.5 w-3.5 text-brand-300" /> {SITE.supportPhone}
              </a>
              <a href={`mailto:${SITE.supportEmail}`} className="flex items-center gap-2 hover:text-white">
                <Mail className="h-3.5 w-3.5 text-brand-300" /> {SITE.supportEmail}
              </a>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-brand-300" /> {SITE.workingHours}
              </p>
            </div>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">{group.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-xs font-medium text-white/60 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">Service Areas</h3>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2.5">
              {RAM_PUR_LOCALITIES.map((locality) => (
                <li key={locality}>
                  <Link
                    to="/services"
                    title={`Services available in ${locality}, Rampur`}
                    className="text-xs font-medium text-white/60 transition-colors hover:text-white"
                  >
                    {locality}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="text-[11px] font-bold text-white/90">Rampur only, for now</p>
              <p className="mt-1 text-[10px] leading-4 text-white/50">
                WorkSaathi is exclusively available in selected areas of Rampur, PIN 244901. Other cities are not
                supported.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleLanguage}
              className="mt-4 text-xs font-bold text-brand-300 hover:text-white"
            >
              {language === "en" ? "हिंदी में देखें" : "View in English"} →
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            {[
              { Icon: Instagram, label: "Instagram" },
              { Icon: Facebook, label: "Facebook" },
              { Icon: Youtube, label: "YouTube" },
            ].map(({ Icon, label }) => (
              <button
                key={label}
                type="button"
                onClick={() => socialNotAvailable(label)}
                aria-label={`${label} (demo placeholder)`}
                title="Demo social channel"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/60 transition-colors hover:border-white/20 hover:text-white"
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
            <span className="ml-2 text-[10px] text-white/35">Demo social channels</span>
          </div>
          <div className="text-[11px] leading-5 text-white/40 sm:text-right">
            <p>{SITE.copyright}</p>
            <p>WorkSaathi is an independent academic demonstration project. Not affiliated with Urban Company.</p>
            <p className="mt-1">All names, reviews and transactions are fictional and for demonstration only.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
