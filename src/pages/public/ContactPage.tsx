import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  ShieldCheck,
  Store,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema } from "@/lib/validation";
import { SITE } from "@/constants";

type ContactFormValues = z.infer<typeof contactSchema>;

const supportChannels = [
  {
    icon: Phone,
    label: "Call the demo helpline",
    value: SITE.supportPhone,
    detail: "Mon–Sun, 7:00 AM – 9:00 PM",
    href: `tel:${SITE.supportPhone.replace(/\s/g, "")}`,
    action: "Call now",
  },
  {
    icon: Mail,
    label: "Email support",
    value: SITE.supportEmail,
    detail: "We reply within 1–2 working days in a real deployment",
    href: `mailto:${SITE.supportEmail}`,
    action: "Write to us",
  },
  {
    icon: MapPin,
    label: "Visit the service hub",
    value: SITE.address,
    detail: "Appointments only · no walk-in payments",
    href: undefined,
    action: undefined,
  },
  {
    icon: Clock,
    label: "Support hours",
    value: SITE.workingHours,
    detail: "Hiring requests are reviewed on working days",
    href: undefined,
    action: undefined,
  },
];

const helpTopics = [
  {
    icon: UsersRound,
    title: "Home service bookings",
    description: "Help with a new booking, rescheduling, cancellation, professional assignment or a completed service.",
    link: "/my-bookings",
    linkLabel: "Open my bookings",
  },
  {
    icon: Store,
    title: "Shop staff hiring",
    description: "Questions about worker availability, hiring agreements, wages, working hours or an active request.",
    link: "/my-hiring-requests",
    linkLabel: "View hiring requests",
  },
  {
    icon: ShieldCheck,
    title: "Account & privacy",
    description: "Profile updates, saved addresses, notification preferences or exporting your local demo data.",
    link: "/profile",
    linkLabel: "Manage my account",
  },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
  });

  const onSubmit = (values: ContactFormValues) => {
    // Frontend-only demo: no network request is made and no message leaves the browser.
    setSubmitted(true);
    reset();
    toast.success("Message recorded for this demo session.", {
      description: "WorkSaathi is a frontend-only academic project — no real support ticket was created.",
    });
    void values;
  };

  return (
    <>
      <PageHeader
        title="We're here to help"
        eyebrow="Contact & support"
        subtitle="Questions about a booking, a hiring request or the demo platform? Reach the WorkSaathi support desk using any of the options below."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <div className="container-page py-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <section aria-labelledby="contact-form-title">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <MessageSquareText className="h-5 w-5" />
                </span>
                <div>
                  <h2 id="contact-form-title" className="text-lg font-extrabold">
                    Send us a message
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Tell us what happened and include your booking or request ID when relevant. All fields marked with *
                    are required.
                  </p>
                </div>
              </div>

              {submitted ? (
                <div className="mt-6 rounded-2xl border border-green-200 bg-green-50/70 p-6 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </span>
                  <h3 className="mt-3 text-base font-extrabold">Your message has been recorded</h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-muted">
                    Thank you for contacting WorkSaathi. This is a simulated support form for an academic project — no
                    message was sent to an external inbox and no ticket number was generated.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <Button size="sm" onClick={() => setSubmitted(false)}>
                      Send another message
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/faq">Browse FAQs</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name">Full name *</Label>
                      <Input id="contact-name" placeholder="Your name" autoComplete="name" {...register("name")} />
                      {errors.name && <p className="text-[11px] font-semibold text-red-600">{errors.name.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email">Email address *</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        {...register("email")}
                      />
                      {errors.email && <p className="text-[11px] font-semibold text-red-600">{errors.email.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-phone">Mobile number</Label>
                      <Input id="contact-phone" type="tel" placeholder="+91 98765 43210" {...register("phone")} />
                      {errors.phone && <p className="text-[11px] font-semibold text-red-600">{errors.phone.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-subject">Subject *</Label>
                      <Input id="contact-subject" placeholder="e.g. Reschedule booking WS10042" {...register("subject")} />
                      {errors.subject && (
                        <p className="text-[11px] font-semibold text-red-600">{errors.subject.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message">How can we help? *</Label>
                    <Textarea
                      id="contact-message"
                      rows={6}
                      placeholder="Share the booking or hiring request ID, what happened and what outcome you would like."
                      {...register("message")}
                    />
                    <div className="flex items-start justify-between gap-3">
                      {errors.message ? (
                        <p className="text-[11px] font-semibold text-red-600">{errors.message.message}</p>
                      ) : (
                        <p className="text-[10px] text-muted">Do not include real passwords, card details or sensitive data.</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-sm text-[10px] leading-4 text-muted">
                      By submitting, you understand that this is a simulated demo form. No external service receives this
                      message.
                    </p>
                    <Button type="submit" disabled={isSubmitting} className="shrink-0">
                      <Send className="h-4 w-4" /> Submit message
                    </Button>
                  </div>
                </form>
              )}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {helpTopics.map((topic) => (
                <div key={topic.title} className="flex flex-col rounded-2xl border border-line bg-white p-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <topic.icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-xs font-extrabold">{topic.title}</h3>
                  <p className="mt-1 flex-1 text-[11px] leading-5 text-muted">{topic.description}</p>
                  <Link
                    to={topic.link}
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-brand-700 hover:text-brand-900"
                  >
                    {topic.linkLabel} <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-extrabold">Support channels</h2>
              <div className="mt-4 space-y-4">
                {supportChannels.map((channel) => (
                  <div key={channel.label} className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <channel.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">{channel.label}</p>
                      <p className="mt-0.5 break-words text-xs font-bold text-ink">{channel.value}</p>
                      <p className="mt-0.5 text-[10px] leading-4 text-muted">{channel.detail}</p>
                      {channel.href && channel.action && (
                        <a
                          href={channel.href}
                          className="mt-1 inline-flex items-center gap-1 text-[10px] font-extrabold text-brand-700 hover:underline"
                        >
                          {channel.action} <ArrowRight className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50 p-5">
              <div className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-brand-700" />
                <h2 className="text-sm font-extrabold text-brand-900">Before you write in</h2>
              </div>
              <ul className="mt-3 space-y-2.5 text-[11px] leading-5 text-brand-900/80">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                  Keep your booking ID (for example WS10021) or hiring request ID (HIR10005) handy.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                  For cash payment queries, confirm whether the booking is marked Completed before asking about a receipt.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                  Check the FAQ page first — most booking, payment and hiring questions are answered there.
                </li>
              </ul>
              <Button asChild size="sm" variant="outline" className="mt-4 w-full bg-white">
                <Link to="/faq">
                  Read the FAQs <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-amber-800">Demo notice</p>
              <p className="mt-1.5 text-[11px] leading-5 text-amber-900/80">
                WorkSaathi is an independent academic demonstration. Phone numbers, email addresses and the service hub
                address are fictional demo placeholders. No real support, repairs or employment services are provided.
              </p>
            </div>
          </aside>
        </div>

        <section className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <SectionHeading
            eyebrow="While you're here"
            title="Find the right help, faster"
            subtitle="Skip the wait — most common tasks can be completed directly from your account."
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Track a booking", to: "/my-bookings", description: "Status, professional and receipt" },
              { label: "Reschedule or cancel", to: "/my-bookings", description: "Manage an upcoming visit" },
              { label: "Hire shop staff", to: "/hire-staff", description: "Browse 30+ demo workers" },
              { label: "Update addresses", to: "/profile/addresses", description: "Keep service locations current" },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="group rounded-xl border border-line bg-white p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/40"
              >
                <p className="text-xs font-extrabold group-hover:text-brand-800">{item.label}</p>
                <p className="mt-1 text-[10px] leading-4 text-muted">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
