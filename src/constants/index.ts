export const SITE = {
  name: "WorkSaathi",
  tagline: "Trusted Local Services, Just a Click Away.",
  secondaryTagline: "Apne Shehar Mein, Apne Logon Ke Saath.",
  city: "Rampur",
  state: "Uttar Pradesh",
  country: "India",
  pincode: "244901",
  supportPhone: "+91 90000 24490",
  supportEmail: "support@worksaathi.example",
  address: "Civil Lines, Rampur, Uttar Pradesh 244901",
  copyright: `© ${new Date().getFullYear()} WorkSaathi. An independent academic demonstration project.`,
  workingHours: "7:00 AM – 9:00 PM, all days",
};

export const RAM_PUR_LOCALITIES = [
  "Civil Lines",
  "Shahabad Gate",
  "Jwala Nagar",
  "Ganj",
  "Chowk",
  "Meston Ganj",
  "Nala Par",
  "Topkhana",
  "Panwaria",
  "Modipur",
  "Ahmad Nagar",
  "Bilaspur",
  "Raza Nagar",
  "Krishna Nagar",
] as const;

export type Locality = (typeof RAM_PUR_LOCALITIES)[number];

export const SERVICE_AREA_PINCODES = ["244901", "244921", "244922"];

export const UNSUPPORTED_LOCATION_MESSAGE =
  "WorkSaathi is currently available only in selected areas of Rampur. We hope to serve your area soon!";

export const TIME_SLOTS = [
  "08:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "12:00 PM – 02:00 PM",
  "02:00 PM – 04:00 PM",
  "04:00 PM – 06:00 PM",
  "06:00 PM – 08:00 PM",
] as const;

export const WORKER_CATEGORIES = [
  "Shop Helper",
  "Sales Assistant",
  "Cashier",
  "Storekeeper",
  "Packing Assistant",
  "Delivery Assistant",
  "Inventory Assistant",
  "Office Assistant",
  "Computer Operator",
  "Data Entry Operator",
  "Receptionist",
  "Restaurant Helper",
  "Kitchen Assistant",
  "Cleaning Staff",
  "Security Guard",
  "Warehouse Helper",
] as const;

export const HIRING_TYPES = [
  "Hourly",
  "Half-day",
  "Full-day",
  "Weekly",
  "Monthly",
  "Temporary",
  "Part-time",
  "Full-time",
] as const;

export const WORKING_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const WORKING_HOURS_OPTIONS = [
  "08:00 AM – 12:00 PM",
  "09:00 AM – 06:00 PM",
  "10:00 AM – 08:00 PM",
  "12:00 PM – 09:00 PM",
  "Flexible shift",
] as const;

export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Professional Assigned",
  "On the Way",
  "In Progress",
  "Completed",
  "Cancelled",
] as const;

export const HIRING_STATUSES = [
  "Requested",
  "Under Review",
  "Accepted",
  "Worker Assigned",
  "Active",
  "Completed",
  "Cancelled",
] as const;

export const PAYMENT_STATUSES = ["Unpaid", "Paid", "Cancelled"] as const;

export const DEMO_ACCOUNTS = [
  {
    role: "Customer" as const,
    email: "customer@worksaathi.example",
    password: "Demo@123",
    description: "Book home services and track bookings",
  },
  {
    role: "Shop Owner" as const,
    email: "business@worksaathi.example",
    password: "Demo@123",
    description: "Hire shop staff and manage hiring requests",
  },
  {
    role: "Administrator" as const,
    email: "admin@worksaathi.example",
    password: "Admin@123",
    description: "Manage the full WorkSaathi platform",
  },
];

export const NOTIFICATION_LABELS = {
  en: {
    title: "Notifications",
    empty: "You're all caught up",
    markAll: "Mark all as read",
  },
  hi: {
    title: "सूचनाएँ",
    empty: "कोई नई सूचना नहीं है",
    markAll: "सभी पढ़ी हुई मार्क करें",
  },
};

export const SORT_LABELS: Record<string, string> = {
  popularity: "Most popular",
  "price-low": "Price: Low to High",
  "price-high": "Price: High to Low",
  rating: "Highest rated",
  newest: "Newest first",
};
