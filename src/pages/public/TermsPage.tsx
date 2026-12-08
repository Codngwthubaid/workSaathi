import { LegalPage, type LegalSection } from "@/components/common/LegalPage";

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of terms",
    paragraphs: [
      "By accessing or using WorkSaathi, you agree to these illustrative terms. If you do not agree, please do not use the demonstration.",
      "WorkSaathi is an independent academic project built to demonstrate a hyperlocal service marketplace and staff hiring workflow. It is not affiliated with Urban Company or any real service provider.",
    ],
  },
  {
    id: "demo-nature",
    title: "Demonstration nature of the service",
    paragraphs: [
      "All services, professionals, workers, shops, reviews, bookings, wages, addresses and payments are fictional. No real professional will visit your home, no worker will be employed and no money will be collected.",
      "The application is frontend-only and uses LocalStorage. It is not a live marketplace, employment agency or payment intermediary.",
    ],
  },
  {
    id: "accounts",
    title: "Demo accounts and security",
    paragraphs: [
      "You are responsible for the information you enter into the demo. Do not use real passwords, financial details, identity documents or another person's personal information.",
      "Authentication is simulated and is not secure. Anyone with access to the browser profile may be able to read or modify LocalStorage records.",
    ],
  },
  {
    id: "bookings",
    title: "Bookings and service scope",
    paragraphs: [
      "A booking confirms a fictional request only. Status labels such as Confirmed, Professional Assigned, On the Way and Completed are simulated and may be changed by an administrator.",
      "Prices shown are illustrative starting prices in Indian Rupees. Where a scope is listed, materials, spare parts and additional work are described as excluded or subject to approval.",
    ],
  },
  {
    id: "cash-payment",
    title: "Cash After Service",
    paragraphs: [
      "Cash After Service is the only displayable payment method. No online payment, card, UPI, wallet, net banking or payment gateway is integrated. Payment statuses are demo records and do not represent real financial transactions.",
      "A printable receipt generated after an administrator marks a completed booking as Paid is a demo document, not a GST invoice or proof of payment.",
    ],
  },
  {
    id: "hiring",
    title: "Shop staff hiring",
    paragraphs: [
      "Hiring is a request-and-agreement workflow, not an offer or guarantee of employment. WorkSaathi does not act as an employer, recruiter, labour contractor or payroll provider in this demo.",
      "Wages, working hours, duties and duration must be agreed directly between the shop owner and worker. All wages are stated as cash settlements. No real worker is contacted.",
    ],
  },
  {
    id: "reviews",
    title: "Reviews and content",
    paragraphs: [
      "Reviews may only be submitted in the demo for completed bookings and are linked to the relevant service. Seed reviews and testimonials are fictional.",
      "Do not submit unlawful, abusive, discriminatory or misleading content. Administrators may remove demo reviews to maintain a clean evaluation dataset.",
    ],
  },
  {
    id: "location",
    title: "Rampur-only service area",
    paragraphs: [
      "WorkSaathi is restricted to selected localities in Rampur, Uttar Pradesh. Addresses with unsupported localities or PIN codes cannot complete checkout. Supported PIN codes currently include 244901, 244921 and 244922.",
      "No maps or geolocation services are used. Locality selection is configurable within the demo.",
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    paragraphs: [
      "WorkSaathi branding, interface copy and original code are part of an academic project. Reference marketplace patterns are used for educational inspiration only. Third-party demo images remain subject to their respective source terms.",
      "You may not present this demonstration as a real commercial service or as an official Urban Company product.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    paragraphs: [
      "The demo is provided as-is for educational evaluation, without warranties of availability, accuracy or fitness for a particular purpose. The project authors are not liable for any loss arising from reliance on fictional data or from clearing browser storage.",
    ],
  },
  {
    id: "changes",
    title: "Changes and governing terms",
    paragraphs: [
      "These illustrative terms may be updated as the project develops. Any dispute relating to this academic demonstration would be governed by applicable Indian law, subject to the fictional nature of the records. This clause is not legal advice.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      subtitle="The ground rules for using this academic WorkSaathi demonstration, including its fictional bookings, cash-only display and hiring workflow."
      updated="01 December 2026"
      sections={sections}
    />
  );
}
