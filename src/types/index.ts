export type Role = "customer" | "shop_owner" | "admin";

export type AccountType = Exclude<Role, "admin">;

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: Role;
  avatar: string;
  createdAt: string;
  notificationPreferences: {
    bookingUpdates: boolean;
    promotions: boolean;
    hiringUpdates: boolean;
    email: boolean;
    sms: boolean;
  };
  businessProfile?: BusinessProfile;
}

export interface BusinessProfile {
  shopName: string;
  businessType: string;
  ownerName: string;
  address: string;
  locality: string;
  phone: string;
  gstin?: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  shortName: string;
  description: string;
  image: string;
  icon: string;
  accent: string;
  displayOrder: number;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  subcategory: string;
  shortDescription: string;
  description: string;
  originalPrice: number;
  price: number;
  priceNote: string;
  duration: string;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  includedWork: string[];
  excludedWork: string[];
  instructions: string[];
  warranty: string;
  popular: boolean;
  available: boolean;
  createdAt: string;
}

export interface Professional {
  id: string;
  name: string;
  avatar: string;
  categoryId: string;
  skills: string[];
  locality: string;
  languages: string[];
  experienceYears: number;
  completedJobs: number;
  rating: number;
  reviewCount: number;
  available: boolean;
  verified: boolean;
  phone: string;
  bio: string;
}

export type WorkerAvailability = "Available" | "Busy" | "On Leave";

export interface Worker {
  id: string;
  fullName: string;
  avatar: string;
  category: string;
  skills: string[];
  locality: string;
  languages: string[];
  experienceYears: number;
  availability: WorkerAvailability;
  preferredWorkTypes: string[];
  expectedWage: number;
  wageUnit: "hour" | "day" | "month";
  rating: number;
  reviewCount: number;
  bio: string;
  verified: boolean;
  phone: string;
}

export type AddressType = "Home" | "Work" | "Shop" | "Other";

export interface Address {
  id: string;
  userId: string;
  label: string;
  house: string;
  building: string;
  street: string;
  locality: string;
  landmark: string;
  pincode: string;
  contactName: string;
  contactPhone: string;
  type: AddressType;
  isDefault: boolean;
}

export interface BookingItem {
  serviceId: string;
  name: string;
  price: number;
  quantity: number;
  duration: string;
}

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Professional Assigned"
  | "On the Way"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Unpaid" | "Paid" | "Cancelled";

export interface StatusHistoryEntry {
  status: BookingStatus;
  at: string;
  note?: string;
}

export interface Booking {
  id: string;
  userId: string;
  services: BookingItem[];
  addressId: string;
  date: string;
  timeSlot: string;
  instructions: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: "Cash After Service";
  total: number;
  professionalId?: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  cancelReason?: string;
  completedAt?: string;
  paidAt?: string;
}

export type HiringStatus =
  | "Requested"
  | "Under Review"
  | "Accepted"
  | "Worker Assigned"
  | "Active"
  | "Completed"
  | "Cancelled";

export interface HiringRequest {
  id: string;
  userId: string;
  shopName: string;
  businessType: string;
  shopAddress: string;
  ownerName: string;
  contactNumber: string;
  workerCategory: string;
  workersNeeded: number;
  hiringType: string;
  startDate: string;
  endDate?: string;
  workingHours: string;
  workingDays: string[];
  wages: number;
  responsibilities: string;
  instructions: string;
  status: HiringStatus;
  workerId?: string;
  createdAt: string;
  updatedAt: string;
  cancelReason?: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  serviceId: string;
  bookingId: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  link: string;
  image: string;
  theme: "purple" | "green" | "amber" | "navy";
  active: boolean;
  createdAt: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface CartItem {
  serviceId: string;
  quantity: number;
}

export interface AuthSession {
  userId: string;
  loggedInAt: string;
}

export interface AppNotification {
  id: string;
  userId: string | null;
  title: string;
  message: string;
  type: "booking" | "hiring" | "promo" | "system" | "review";
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface AppSettings {
  language: "en" | "hi";
  notificationSound: boolean;
  compactMode: boolean;
  demoNoticeDismissed: boolean;
}

export interface SeedVersion {
  version: number;
  seededAt: string;
  migrationNotes: string;
}

export type SortOption =
  | "popularity"
  | "price-low"
  | "price-high"
  | "rating"
  | "newest";

export interface SearchFilters {
  query: string;
  categoryId: string;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  availability: "all" | "available";
  sort: SortOption;
}
