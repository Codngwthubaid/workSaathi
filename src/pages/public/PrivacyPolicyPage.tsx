import { LegalPage, type LegalSection } from "@/components/common/LegalPage";

const sections: LegalSection[] = [
  {
    id: "overview",
    title: "Overview",
    paragraphs: [
      "WorkSaathi is a frontend-only demonstration of a hyperlocal home services and shop staff hiring marketplace for Rampur, Uttar Pradesh. It is being developed as a final-year academic project and does not operate as a commercial business.",
      "This privacy policy explains what fictional demo information the application stores, where it is stored, and what limitations apply. By using the demo, you acknowledge that no real service, payment, employment or legal relationship is created.",
    ],
  },
  {
    id: "data-we-store",
    title: "Information stored in the demo",
    paragraphs: [
      "All information entered into WorkSaathi is stored locally in your own browser using LocalStorage. Nothing is transmitted to a server, analytics provider, advertising network or third party.",
    ],
    bullets: [
      "Account details you enter during registration, including name, email, mobile number and a non-cryptographic demo password hash.",
      "Service addresses, contact names, contact numbers and Rampur locality information.",
      "Bookings, hiring requests, reviews, favourites, notifications and notification preferences.",
      "Cart contents and recently viewed services.",
      "App settings such as language, compact mode and demo notice status.",
    ],
  },
  {
    id: "passwords",
    title: "Passwords and authentication",
    paragraphs: [
      "Passwords are hashed with a simple, non-cryptographic JavaScript function purely to avoid storing the literal password string. This is not production-grade security and can be reversed or bypassed by anyone with access to your browser.",
      "The login system is simulated. Do not enter a real password, real email account password or any sensitive credential. Demo accounts are provided for evaluation purposes.",
    ],
  },
  {
    id: "local-storage",
    title: "LocalStorage and data retention",
    paragraphs: [
      "Your data remains on this device until you clear browser storage, use the reset option in Admin → Settings, or your browser evicts site data. WorkSaathi cannot recover data that is cleared.",
      "If LocalStorage is unavailable, the app falls back to in-memory storage for the current tab. In that case, data is lost when the tab is closed.",
      "Corrupted storage entries may be backed up under a key ending in __corrupt_backup while the app recovers with seed data.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and tracking",
    paragraphs: [
      "WorkSaathi does not set advertising cookies, use tracking pixels or call external analytics services. The application loads its fonts and images from the local project bundle; no user data is shared with image or font providers.",
    ],
  },
  {
    id: "third-parties",
    title: "Third-party services",
    paragraphs: [
      "There is no payment gateway, map API, SMS provider, email provider or external database connected to this project. Buttons that appear to contact support, call a worker or open social channels are demo interactions only.",
    ],
  },
  {
    id: "your-choices",
    title: "Your choices",
    paragraphs: [
      "You can edit your profile and addresses, change notification preferences, clear favourites and cancel eligible bookings from within the app. Administrators can export or reset all demo data from the admin dashboard.",
      "To remove everything immediately, clear this site's data in your browser settings. This also removes your demo session and any bookings you created.",
    ],
  },
  {
    id: "children",
    title: "Children's privacy",
    paragraphs: [
      "WorkSaathi is an academic demonstration intended for college evaluation and general audiences. It does not knowingly collect information from children. Because all data stays in the browser, no operator receives it in any case.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    paragraphs: [
      "This policy may be updated as the academic project evolves. The effective date above reflects the current demonstration version. Continued use of the demo after changes indicates acceptance of the updated illustrative policy.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    paragraphs: [
      "For questions about this demonstration, use the contact page or write to support@worksaathi.example. The address, phone number and email are fictional and do not reach a real organisation.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      subtitle="How this local-only academic demo handles the information you enter, where it is stored and why it never leaves your browser."
      updated="01 December 2026"
      sections={sections}
    />
  );
}
