import { LegalPage, type LegalSection } from "@/components/common/LegalPage";

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "Scope of this policy",
    paragraphs: [
      "This cancellation and rescheduling policy explains how demo bookings and hiring requests can be changed in WorkSaathi. It is illustrative only and creates no real-world rights or obligations.",
      "Because WorkSaathi is frontend-only, every action below is simulated in your browser and stored in LocalStorage.",
    ],
  },
  {
    id: "customer-cancellation",
    title: "Cancelling a service booking",
    paragraphs: [
      "You may cancel an upcoming booking from My Bookings before it reaches Completed or Cancelled status. Open the booking, choose Cancel Booking, provide a short reason and confirm.",
      "After cancellation, the status becomes Cancelled and the payment status is set to Cancelled unless a demo cash payment was already recorded. The slot is released in the demo data. A cancelled booking cannot be reactivated; place a new booking instead.",
    ],
  },
  {
    id: "rescheduling",
    title: "Rescheduling a booking",
    paragraphs: [
      "Upcoming bookings can be rescheduled from the booking list or details page. Choose a new date and an available two-hour slot. Past dates and slots that have already begun for the current day cannot be selected.",
      "Completed and cancelled bookings cannot be rescheduled. Rescheduling does not change the service price or the Cash After Service method.",
    ],
  },
  {
    id: "completed-services",
    title: "Completed services",
    paragraphs: [
      "Completed bookings cannot be cancelled or rescheduled. If work has been completed, the booking may be reviewed. Any concern about the quality of a demo service should be raised through the contact page with the booking ID.",
      "A revisit or correction is not guaranteed. Any such outcome in a real marketplace would depend on the service warranty and inspection.",
    ],
  },
  {
    id: "cash-payment",
    title: "Cash payment and refunds",
    paragraphs: [
      "New bookings start as Unpaid. Cash is notionally paid only after a service is completed, and an administrator records the payment as Paid. No online money movement occurs.",
      "Because this is a demonstration, there are no real refunds, cancellation fees or settlement processes. Any refund language in the interface is illustrative and does not involve actual funds.",
    ],
  },
  {
    id: "hiring-cancellation",
    title: "Cancelling a hiring request",
    paragraphs: [
      "A hiring request can be cancelled while its status is Requested, Under Review, Accepted or Worker Assigned. Provide a reason and confirm. The request remains in your history as Cancelled.",
      "Active hiring agreements cannot be cancelled from the shop owner account in this demo. They must be closed with administrator support. Completed and already-cancelled requests cannot be cancelled again.",
    ],
  },
  {
    id: "hiring-changes",
    title: "Changing hiring terms",
    paragraphs: [
      "Working hours, duties, start date and proposed wages are submitted with the request. Before a worker is assigned, changes can be discussed in a real workflow; this demo does not provide an in-app chat or amendment form.",
      "A cancelled request cannot be edited. Post a fresh hiring request with the updated requirement instead.",
    ],
  },
  {
    id: "admin-actions",
    title: "Administrator actions",
    paragraphs: [
      "Administrators can update booking statuses, record cash payments, update hiring statuses and reset demo data. Resetting data permanently removes all locally stored bookings, hiring requests, reviews and accounts and restores the original seed dataset.",
      "Export any records you need before using the reset option. WorkSaathi cannot recover data after LocalStorage is cleared.",
    ],
  },
  {
    id: "no-shows",
    title: "No-shows and late changes",
    paragraphs: [
      "Because no real visits occur, no-show handling is not implemented. In a production marketplace, repeated late cancellations could affect account standing and future availability. That behaviour is outside the scope of this academic demo.",
    ],
  },
  {
    id: "support",
    title: "Questions",
    paragraphs: [
      "For help with a demo booking or hiring request, contact support with the booking ID (WSxxxxx) or hiring request ID (HIRxxxxx). All contact channels are fictional.",
    ],
  },
];

export default function CancellationPolicyPage() {
  return (
    <LegalPage
      title="Cancellation & Rescheduling Policy"
      subtitle="How to cancel or reschedule a demo service booking, and how shop hiring requests can be withdrawn before work begins."
      updated="01 December 2026"
      sections={sections}
    />
  );
}
