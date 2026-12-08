import { addDays, format, formatISO, subDays } from "date-fns";
import type {
  Address,
  AppNotification,
  Banner,
  Booking,
  BookingStatus,
  FAQ,
  HiringRequest,
  HiringStatus,
  PaymentStatus,
  Review,
  StatusHistoryEntry,
} from "@/types";
import { customerUsers, shopOwners, users } from "@/data/users";
import { professionals } from "@/data/professionals";
import { workers } from "@/data/workers";
import { services } from "@/data/services";
import { RAM_PUR_LOCALITIES, TIME_SLOTS } from "@/constants";

const today = new Date();
const dateOnly = (date: Date) => format(date, "yyyy-MM-dd");

export const addresses: Address[] = customerUsers.flatMap((user, index) => {
  const locality = RAM_PUR_LOCALITIES[index % RAM_PUR_LOCALITIES.length];
  const base: Address = {
    id: `addr_${String(index + 1).padStart(3, "0")}`,
    userId: user.id,
    label: index === 0 ? "Home" : index % 3 === 0 ? "Shop" : "Home",
    house: `${12 + index * 3}`,
    building: index === 0 ? "Gulistan Villa" : `${["Rampur Heights", "Neelam Enclave", "Ganga Residency", "Aashiyana Homes", "Kothi No."][index % 5]}`,
    street: ["Station Road", "Meston Ganj Road", "Jwala Nagar Main Street", "Ganj Bazaar", "Civil Lines Road"][index % 5],
    locality,
    landmark: ["Near Civil Lines Park", "Opposite Degree College", "Near Jama Masjid", "Behind Bus Stand", "Near District Hospital"][index % 5],
    pincode: "244901",
    contactName: user.fullName,
    contactPhone: user.phone,
    type: index === 0 ? "Home" : index % 3 === 0 ? "Shop" : index % 2 === 0 ? "Work" : "Home",
    isDefault: true,
  };
  return [base];
});

// Add a second address for ten customers, including the demo customer.
customerUsers.slice(0, 10).forEach((user, index) => {
  const locality = RAM_PUR_LOCALITIES[(index + 3) % RAM_PUR_LOCALITIES.length];
  addresses.push({
    id: `addr_${String(addresses.length + 1).padStart(3, "0")}`,
    userId: user.id,
    label: index === 0 ? "Shop" : "Work",
    house: `Shop ${8 + index * 2}`,
    building: index === 0 ? "Qureshi General Store" : `${["Saxena Complex", "Bazaar Arcade", "Rampur Trade Centre"][index % 3]}`,
    street: ["Ganj Bazaar", "Civil Lines Market", "Shahabad Gate Road"][index % 3],
    locality,
    landmark: "Near main market parking",
    pincode: "244901",
    contactName: user.fullName,
    contactPhone: user.phone,
    type: index === 0 ? "Shop" : "Work",
    isDefault: false,
  });
});

const defaultAddressFor = (userId: string) =>
  addresses.find((address) => address.userId === userId && address.isDefault) ||
  addresses.find((address) => address.userId === userId);

const professionalForCategory = (categoryId: string, bookingIndex: number) => {
  const matches = professionals.filter((professional) => professional.categoryId === categoryId);
  return matches[bookingIndex % matches.length];
};

const completedStatuses: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Professional Assigned",
  "On the Way",
  "In Progress",
  "Completed",
];
const cancelledStatuses: BookingStatus[] = ["Pending", "Confirmed", "Cancelled"];
const activeSequences: Record<BookingStatus, BookingStatus[]> = {
  Pending: ["Pending"],
  Confirmed: ["Pending", "Confirmed"],
  "Professional Assigned": ["Pending", "Confirmed", "Professional Assigned"],
  "On the Way": ["Pending", "Confirmed", "Professional Assigned", "On the Way"],
  "In Progress": ["Pending", "Confirmed", "Professional Assigned", "On the Way", "In Progress"],
  Completed: completedStatuses,
  Cancelled: cancelledStatuses,
};

const buildStatusHistory = (status: BookingStatus, bookingDate: Date, cancellationReason?: string): StatusHistoryEntry[] => {
  const sequence = activeSequences[status];
  return sequence.map((entry, index) => ({
    status: entry,
    at: formatISO(addDays(subDays(bookingDate, 2), index * 0.25)),
    ...(entry === "Cancelled" ? { note: cancellationReason || "Cancelled by customer" } : {}),
  }));
};

const cancellations = [
  "Plans changed and I no longer need the service.",
  "The visit timing no longer works for me.",
  "Issue was resolved locally before the scheduled visit.",
  "I booked the wrong service and will rebook.",
  "Emergency at home; need to reschedule later.",
];

export const bookings: Booking[] = Array.from({ length: 86 }, (_, index) => {
  const customer = customerUsers[index % customerUsers.length];
  const address = defaultAddressFor(customer.id)!;
  const isCompleted = index < 60;
  const isCancelled = index >= 60 && index < 65;
  const itemCount = isCompleted ? 3 : index % 3 === 0 ? 2 : 1;
  const selectedServices = Array.from({ length: itemCount }, (_, serviceOffset) =>
    services[(index * 7 + serviceOffset * 29 + 3) % services.length],
  );
  let status: BookingStatus;
  if (isCompleted) status = "Completed";
  else if (isCancelled) status = "Cancelled";
  else if (index < 75) status = "Confirmed";
  else if (index < 81) status = "Pending";
  else if (index < 83) status = "On the Way";
  else if (index < 85) status = "In Progress";
  else status = "Professional Assigned";

  const daysOffset = isCompleted
    ? -5 - (index * 2) % 145
    : isCancelled
      ? -8 - (index % 5) * 3
      : status === "On the Way" || status === "In Progress"
        ? 0
        : 1 + (index % 9);
  const bookingDate = addDays(today, daysOffset);
  const paymentStatus: PaymentStatus = isCancelled ? "Cancelled" : isCompleted ? (index % 6 === 0 ? "Unpaid" : "Paid") : "Unpaid";
  const pro = status === "Pending" || status === "Cancelled" ? undefined : professionalForCategory(selectedServices[0].categoryId, index);
  const cancelReason = isCancelled ? cancellations[index % cancellations.length] : undefined;
  const createdAt = subDays(bookingDate, 2);
  return {
    id: `WS${String(10001 + index)}`,
    userId: customer.id,
    services: selectedServices.map((service) => ({
      serviceId: service.id,
      name: service.name,
      price: service.price,
      quantity: 1,
      duration: service.duration,
    })),
    addressId: address.id,
    date: dateOnly(bookingDate),
    timeSlot: TIME_SLOTS[index % TIME_SLOTS.length],
    instructions:
      index % 4 === 0
        ? "Please call before arriving. The intercom is not working."
        : index % 4 === 1
          ? "Park near the main gate; the lane is narrow."
          : index % 4 === 2
            ? "An adult will be available at home during the selected slot."
            : "",
    status,
    paymentStatus,
    paymentMethod: "Cash After Service",
    total: selectedServices.reduce((sum, service) => sum + service.price, 0),
    professionalId: pro?.id,
    statusHistory: buildStatusHistory(status, bookingDate, cancelReason),
    createdAt: formatISO(createdAt),
    updatedAt: formatISO(addDays(createdAt, 1)),
    cancelReason,
    completedAt: isCompleted ? formatISO(bookingDate) : undefined,
    paidAt: paymentStatus === "Paid" ? formatISO(addDays(bookingDate, 0.5)) : undefined,
  };
});

const reviewTitles = [
  "Neat, quick and professional",
  "Exactly what I needed",
  "Reliable local service",
  "Good work, fair price",
  "On time and courteous",
  "Will book again",
  "Very satisfied with the visit",
  "Smooth experience from start to finish",
  "Careful about cleanliness",
  "Helpful and knowledgeable",
];

const reviewComments = [
  "The professional arrived on time and explained the issue clearly before starting. The work was neat and the final price matched what was shown in the app.",
  "I booked this for my parents' home in Rampur. They were polite, finished without rushing, and cleaned up afterwards. Very smooth experience.",
  "Good quality work and helpful advice for avoiding the same problem again. The team called ahead and kept me updated.",
  "The technician carried the basic tools and completed the job in one visit. Communication over the phone was also very clear.",
  "Booked in the evening slot and got a confirmation quickly. The work was done carefully and the area was left tidy.",
  "Honest service without unnecessary upselling. They showed me what was wrong and gave me options before proceeding.",
  "The professional was patient with my questions and demonstrated how everything works after completing the task. Recommended for local homes.",
  "Value for money and no hidden charges. It was easy to pay in cash after checking the completed work.",
  "Second time booking this service through WorkSaathi. Consistent quality and courteous behaviour from the professional.",
  "The visit was well organised and the instructions I added in the booking were followed properly. Happy with the result.",
  "Work was completed same day and I received a follow-up message about care instructions. Appreciate the attention to detail.",
  "Very professional approach. They used a mat to keep the floor clean and spent time testing everything before leaving.",
  "The booking process was straightforward and the professional called 15 minutes before arrival. Great local experience.",
  "Resolved a problem that another technician could not fix. Explained the root cause in simple language and charged fairly.",
  "Polite, punctual and careful. Even my neighbours asked for the booking details after seeing the work in our home.",
];

const completedBookings = bookings.filter((booking) => booking.status === "Completed");
const reviewCustomers = new Map(customerUsers.map((user) => [user.id, user]));

export const reviews: Review[] = completedBookings
  .slice(0, 50)
  .flatMap((booking, bookingIndex) =>
    booking.services.slice(0, 3).map((item, itemIndex) => {
      const user = reviewCustomers.get(booking.userId)!;
      const rating = [5, 5, 4, 5, 4, 5][(bookingIndex + itemIndex) % 6];
      return {
        id: `rev_${String(bookingIndex * 3 + itemIndex + 1).padStart(4, "0")}`,
        userId: user.id,
        userName: user.fullName,
        userAvatar: user.avatar,
        serviceId: item.serviceId,
        bookingId: booking.id,
        rating,
        title: reviewTitles[(bookingIndex + itemIndex) % reviewTitles.length],
        comment: `${reviewComments[(bookingIndex * 2 + itemIndex) % reviewComments.length]} Service: ${item.name}.`,
        createdAt: formatISO(addDays(new Date(booking.completedAt!), 1.5)),
      } satisfies Review;
    }),
  );

const workerForCategory = (category: string) => workers.find((worker) => worker.category === category);

const hiringStatuses: HiringStatus[] = [
  "Active",
  "Completed",
  "Under Review",
  "Requested",
  "Worker Assigned",
  "Accepted",
  "Active",
  "Completed",
  "Requested",
  "Cancelled",
  "Under Review",
  "Active",
  "Worker Assigned",
  "Completed",
  "Accepted",
  "Requested",
  "Cancelled",
  "Active",
  "Completed",
  "Under Review",
];

const responsibilities = [
  "Assist walk-in customers, arrange shelves and keep the billing counter area organised.",
  "Support daily sales, pack customer orders and help with stock checking at closing time.",
  "Handle billing, maintain the cash drawer and prepare a simple end-of-day summary.",
  "Receive stock, verify quantities and maintain a clean, well-labelled storage area.",
  "Welcome guests, manage appointment calls and coordinate basic front-desk tasks.",
  "Support the kitchen during peak hours, maintain hygiene and assist with prep work.",
  "Keep the shop floor and trial rooms tidy, assist customers and coordinate with the sales team.",
  "Load and unload deliveries, arrange stock and help the dispatch team during busy hours.",
];

const hiringWorkerCategories = [
  "Shop Helper",
  "Sales Assistant",
  "Cashier",
  "Storekeeper",
  "Receptionist",
  "Kitchen Assistant",
  "Cleaning Staff",
  "Warehouse Helper",
];

export const hiringRequests: HiringRequest[] = Array.from({ length: 20 }, (_, index) => {
  const owner = shopOwners[index % shopOwners.length];
  const business = owner.businessProfile!;
  const status = hiringStatuses[index];
  const category = hiringWorkerCategories[index % hiringWorkerCategories.length];
  const worker = ["Worker Assigned", "Active", "Completed"].includes(status) ? workerForCategory(category) : undefined;
  const daysOffset = ["Completed"].includes(status) ? -30 - index * 2 : ["Active", "Worker Assigned"].includes(status) ? -5 + index : 5 + index;
  const startDate = addDays(today, daysOffset);
  const endDate = ["Completed", "Active", "Worker Assigned", "Accepted"].includes(status) && index % 2 === 0
    ? addDays(startDate, 30)
    : undefined;
  const expectedWage = worker?.expectedWage ?? 450;
  return {
    id: `HIR${String(10001 + index)}`,
    userId: owner.id,
    shopName: business.shopName,
    businessType: business.businessType,
    shopAddress: `${business.address}, ${business.locality}, Rampur`,
    ownerName: owner.fullName,
    contactNumber: owner.phone,
    workerCategory: category,
    workersNeeded: 1 + (index % 3),
    hiringType: ["Full-time", "Monthly", "Part-time", "Temporary", "Full-day"][index % 5],
    startDate: dateOnly(startDate),
    endDate: endDate ? dateOnly(endDate) : undefined,
    workingHours: ["09:00 AM – 06:00 PM", "10:00 AM – 08:00 PM", "08:00 AM – 12:00 PM"][index % 3],
    workingDays: index % 2 === 0 ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] : ["Monday", "Wednesday", "Friday", "Saturday"],
    wages: index % 5 === 1 ? 9000 + index * 350 : expectedWage * (index % 5 === 0 ? 26 : 1),
    responsibilities: responsibilities[index % responsibilities.length],
    instructions:
      index % 3 === 0
        ? "Preference for someone who lives nearby and can start this week."
        : index % 3 === 1
          ? "Please ensure the candidate can communicate in Hindi and handle customers politely."
          : "Final schedule and payment terms will be confirmed during the shop visit.",
    status,
    workerId: worker?.id,
    createdAt: formatISO(subDays(startDate, 4)),
    updatedAt: formatISO(subDays(startDate, 1)),
    cancelReason: status === "Cancelled" ? "Requirement changed; owner may post a fresh request later." : undefined,
  } satisfies HiringRequest;
});

export const banners: Banner[] = [
  {
    id: "ban_001",
    title: "Make your home monsoon-ready",
    subtitle: "Deep cleaning, waterproofing and plumbing checks from ₹499. Verified Rampur professionals, transparent pricing.",
    cta: "Explore home care",
    link: "/services",
    image: "/images/services/cleaning-1.jpg",
    theme: "purple",
    active: true,
    createdAt: formatISO(subDays(today, 40)),
  },
  {
    id: "ban_002",
    title: "AC service before the summer rush",
    subtitle: "Professional deep cleaning and cooling check for split and window ACs. Book a trusted local technician today.",
    cta: "Book AC service",
    link: "/services/ac-service",
    image: "/images/services/appliance-1.jpg",
    theme: "green",
    active: true,
    createdAt: formatISO(subDays(today, 35)),
  },
  {
    id: "ban_003",
    title: "Great shops need great people",
    subtitle: "Hire shop helpers, cashiers and sales assistants from your own neighbourhood. Pay wages directly in cash.",
    cta: "Hire local staff",
    link: "/hire-staff",
    image: "/images/services/shop-1.jpg",
    theme: "amber",
    active: true,
    createdAt: formatISO(subDays(today, 30)),
  },
  {
    id: "ban_004",
    title: "Give every room a fresh start",
    subtitle: "Interior painting and waterproofing by experienced local painters. Free on-site assessment for larger jobs.",
    cta: "See painting services",
    link: "/services/category/painting-waterproofing",
    image: "/images/services/painting-1.jpg",
    theme: "navy",
    active: true,
    createdAt: formatISO(subDays(today, 25)),
  },
  {
    id: "ban_005",
    title: "Small fixes, handled properly",
    subtitle: "Taps, switches, furniture and fittings — one reliable handyman visit for the little jobs on your list.",
    cta: "Book a handyman",
    link: "/services/handyman-visit",
    image: "/images/services/plumbing-2.jpg",
    theme: "purple",
    active: true,
    createdAt: formatISO(subDays(today, 20)),
  },
];

export const faqs: FAQ[] = [
  { id: "faq_001", category: "Booking", question: "How do I book a service on WorkSaathi?", answer: "Choose a service, add it to your cart, and complete the multi-step checkout. You will select a service address, date and time slot before confirming. Your booking receives a unique ID and appears under My Bookings." },
  { id: "faq_002", category: "Booking", question: "Can I book a service for today?", answer: "Yes, same-day booking is available when an eligible professional is free. Available slots are displayed at checkout. Past dates and completed time slots cannot be selected." },
  { id: "faq_003", category: "Booking", question: "Can I reschedule a booking?", answer: "Open the booking from My Bookings and choose Reschedule. You can select a new future date and an available time slot, provided the booking has not been completed or cancelled." },
  { id: "faq_004", category: "Booking", question: "How do I cancel a booking?", answer: "Go to My Bookings, open the booking and select Cancel Booking. Add a short reason and confirm. The booking status becomes Cancelled and the cancellation is reflected in your booking history." },
  { id: "faq_005", category: "Payment", question: "What payment methods are accepted?", answer: "WorkSaathi currently supports Cash After Service only. Pay the service professional in cash after the work is successfully completed. No online payment gateway is used in this demonstration project." },
  { id: "faq_006", category: "Payment", question: "Will I get a receipt after payment?", answer: "Yes. Once the administrator records your cash payment as Paid, a printable service receipt becomes available from the booking details page." },
  { id: "faq_007", category: "Payment", question: "Are material charges included in the listed price?", answer: "Each service page clearly states whether the price is a starting charge, inspection fee or labour charge. Materials and spare parts are usually billed separately and discussed before the work begins." },
  { id: "faq_008", category: "Services", question: "Are the professionals verified?", answer: "Professionals listed on WorkSaathi carry a clearly labelled demo verification status. In a production platform, verification would include identity, skill and background checks. This app uses fictional demo data only." },
  { id: "faq_009", category: "Services", question: "What if I am not satisfied with the service?", answer: "Please contact our demo support team with your booking ID. A revisit may be arranged depending on the service warranty. This is an academic demonstration and no real service is delivered." },
  { id: "faq_010", category: "Services", question: "How is the service price calculated?", answer: "The service card shows the starting price for the selected scope. The final amount may include approved materials, additional units or a different scope. The price note on each service page explains what is included." },
  { id: "faq_011", category: "Services", question: "Do you serve locations outside Rampur?", answer: "No. WorkSaathi is currently available only within selected localities of Rampur, Uttar Pradesh 244901. Checkout blocks addresses outside the configured service areas." },
  { id: "faq_012", category: "Hiring", question: "How does shop staff hiring work?", answer: "A shop owner posts a hiring request with the role, schedule, duration and proposed wages. WorkSaathi reviews the request, identifies suitable local workers and updates the request status. Hiring is a request-and-agreement workflow, not instant employment." },
  { id: "faq_013", category: "Hiring", question: "How are worker wages paid?", answer: "All worker wages are settled directly in cash between the shop owner and the worker according to the agreed payment schedule. WorkSaathi does not process salaries or charge a commission in this demo." },
  { id: "faq_014", category: "Hiring", question: "Can I hire someone for just one day?", answer: "Yes. Hiring types include hourly, half-day, full-day, weekly and monthly arrangements. Select the arrangement that fits your requirement when submitting the hiring request." },
  { id: "faq_015", category: "Hiring", question: "Can I cancel a hiring request?", answer: "You can cancel a hiring request while it is Requested, Under Review or Accepted. Open My Hiring Requests and select Cancel Request. Completed and cancelled requests remain in your history." },
  { id: "faq_016", category: "Account", question: "How do I create an account?", answer: "Select Register, choose Customer or Shop Owner, and provide your name, email, mobile number and password. All fields are validated before your demo account is created and stored in LocalStorage." },
  { id: "faq_017", category: "Account", question: "Can I log in with my mobile number?", answer: "Yes. The login form accepts either your registered email address or mobile number along with your password." },
  { id: "faq_018", category: "Account", question: "Is my LocalStorage data secure?", answer: "No. This is a frontend-only academic demonstration. LocalStorage authentication is not production-grade security. Do not enter real sensitive information, passwords or payment details." },
  { id: "faq_019", category: "Demo", question: "How do I access the admin dashboard?", answer: "Use the administrator demo credentials on the login page: admin@worksaathi.example with password Admin@123. The admin dashboard is protected by a frontend-only role check." },
  { id: "faq_020", category: "Demo", question: "How do I reset the demo data?", answer: "Sign in as the administrator and open Admin → Settings → Reset demo data. This clears all WorkSaathi LocalStorage records and reinitialises the original seed data. Export important demo records before resetting." },
];

export const seedNotifications: AppNotification[] = [
  {
    id: "notif_001",
    userId: customerUsers[0].id,
    title: "Your booking is confirmed",
    message: "Booking WS10001 has been completed. We would love to hear about your experience.",
    type: "booking",
    read: false,
    createdAt: formatISO(subDays(today, 2)),
    link: "/my-bookings/WS10001",
  },
  {
    id: "notif_002",
    userId: customerUsers[0].id,
    title: "Rate your recent service",
    message: "Share a quick review for your last completed booking and help other Rampur residents choose with confidence.",
    type: "review",
    read: false,
    createdAt: formatISO(subDays(today, 1)),
    link: "/my-bookings",
  },
  {
    id: "notif_003",
    userId: customerUsers[0].id,
    title: "Monsoon home-care offer",
    message: "Selected deep cleaning and waterproofing services are available with demo discounts this week.",
    type: "promo",
    read: true,
    createdAt: formatISO(subDays(today, 6)),
    link: "/services",
  },
  {
    id: "notif_004",
    userId: shopOwners[0].id,
    title: "Hiring request received",
    message: "Your request HIR10001 is active. Keep an eye on updates from the WorkSaathi team.",
    type: "hiring",
    read: false,
    createdAt: formatISO(subDays(today, 3)),
    link: "/my-hiring-requests",
  },
  {
    id: "notif_005",
    userId: shopOwners[0].id,
    title: "Worker profile reminder",
    message: "You can review your shortlisted worker's demo contact details before confirming a schedule.",
    type: "system",
    read: true,
    createdAt: formatISO(subDays(today, 7)),
    link: "/my-hiring-requests",
  },
  {
    id: "notif_006",
    userId: users.find((user) => user.role === "admin")!.id,
    title: "Platform data initialised",
    message: "Demo services, users, bookings and hiring requests are ready for review.",
    type: "system",
    read: false,
    createdAt: formatISO(subDays(today, 10)),
    link: "/admin",
  },
];

export const demoStats = {
  customers: customerUsers.length,
  businesses: shopOwners.length,
  professionals: professionals.length,
  workers: workers.length,
  completedJobs: 2400,
  localities: RAM_PUR_LOCALITIES.length,
};
