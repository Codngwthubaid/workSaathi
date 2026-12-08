import { create } from "zustand";
import { addDays, formatISO } from "date-fns";
import type {
  Address,
  AppNotification,
  Banner,
  Booking,
  BookingStatus,
  Category,
  FAQ,
  HiringRequest,
  HiringStatus,
  PaymentStatus,
  Professional,
  Review,
  Service,
  StatusHistoryEntry,
  User,
  Worker,
} from "@/types";
import {
  initializeStorage,
  readCollection,
  writeCollection,
} from "@/lib/storage";
import { generateId, hashPassword } from "@/lib/utils";

interface Result {
  success: boolean;
  message: string;
}

interface NewBookingInput {
  userId: string;
  services: Booking["services"];
  addressId: string;
  date: string;
  timeSlot: string;
  instructions: string;
  total: number;
  professionalId?: string;
}

interface NewHiringInput {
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
}

interface NewUserInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: User["role"];
  avatar?: string;
  businessProfile?: User["businessProfile"];
}

interface DataState {
  hydrated: boolean;
  users: User[];
  services: Service[];
  categories: Category[];
  professionals: Professional[];
  workers: Worker[];
  bookings: Booking[];
  hiringRequests: HiringRequest[];
  reviews: Review[];
  addresses: Address[];
  notifications: AppNotification[];
  banners: Banner[];
  faqs: FAQ[];
  initialize: () => void;
  refresh: () => void;
  addUser: (input: NewUserInput) => Result & { user?: User };
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => Result;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => Result;
  addService: (service: Service) => void;
  updateService: (id: string, updates: Partial<Service>) => void;
  deleteService: (id: string) => Result;
  addProfessional: (professional: Professional) => void;
  updateProfessional: (id: string, updates: Partial<Professional>) => void;
  deleteProfessional: (id: string) => Result;
  addWorker: (worker: Worker) => void;
  updateWorker: (id: string, updates: Partial<Worker>) => void;
  deleteWorker: (id: string) => Result;
  addBanner: (banner: Banner) => void;
  updateBanner: (id: string, updates: Partial<Banner>) => void;
  deleteBanner: (id: string) => Result;
  addAddress: (address: Omit<Address, "id">) => Result & { address?: Address };
  updateAddress: (id: string, updates: Partial<Address>) => void;
  deleteAddress: (id: string) => Result;
  setDefaultAddress: (id: string, userId: string) => void;
  addBooking: (input: NewBookingInput) => Booking;
  updateBooking: (id: string, updates: Partial<Booking>) => void;
  updateBookingStatus: (id: string, status: BookingStatus, note?: string) => Result;
  updatePaymentStatus: (id: string, paymentStatus: PaymentStatus) => Result;
  rescheduleBooking: (id: string, date: string, timeSlot: string) => Result;
  cancelBooking: (id: string, reason: string) => Result;
  deleteBooking: (id: string) => Result;
  addHiringRequest: (input: NewHiringInput) => HiringRequest;
  updateHiringRequest: (id: string, updates: Partial<HiringRequest>) => void;
  updateHiringStatus: (id: string, status: HiringStatus, workerId?: string, note?: string) => Result;
  cancelHiringRequest: (id: string, reason: string) => Result;
  deleteHiringRequest: (id: string) => Result;
  addReview: (review: Omit<Review, "id" | "createdAt">) => Result;
  updateReview: (id: string, updates: Partial<Review>) => void;
  deleteReview: (id: string) => void;
  addNotification: (input: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  deleteNotification: (id: string) => void;
  addFaq: (faq: FAQ) => void;
  updateFaq: (id: string, updates: Partial<FAQ>) => void;
  deleteFaq: (id: string) => Result;
}

const loadState = () => ({
  users: readCollection<User>("users", []),
  services: readCollection<Service>("services", []),
  categories: readCollection<Category>("categories", []),
  professionals: readCollection<Professional>("professionals", []),
  workers: readCollection<Worker>("workers", []),
  bookings: readCollection<Booking>("bookings", []),
  hiringRequests: readCollection<HiringRequest>("hiringRequests", []),
  reviews: readCollection<Review>("reviews", []),
  addresses: readCollection<Address>("addresses", []),
  notifications: readCollection<AppNotification>("notifications", []),
  banners: readCollection<Banner>("banners", []),
  faqs: readCollection<FAQ>("faqs", []),
});

const nextBookingId = (bookings: Booking[]) => {
  const largest = bookings.reduce((max, booking) => {
    const numeric = Number(booking.id.replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 10000);
  return `WS${largest + 1}`;
};

const nextHiringId = (requests: HiringRequest[]) => {
  const largest = requests.reduce((max, request) => {
    const numeric = Number(request.id.replace(/\D/g, ""));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 10000);
  return `HIR${largest + 1}`;
};

const makeNotification = (input: Omit<AppNotification, "id" | "createdAt" | "read">): AppNotification => ({
  ...input,
  id: generateId("notif"),
  createdAt: new Date().toISOString(),
  read: false,
});

const normalizePhone = (phone: string) => phone.replace(/\D/g, "").slice(-10);

export const useDataStore = create<DataState>((set, get) => ({
  hydrated: false,
  users: [],
  services: [],
  categories: [],
  professionals: [],
  workers: [],
  bookings: [],
  hiringRequests: [],
  reviews: [],
  addresses: [],
  notifications: [],
  banners: [],
  faqs: [],

  initialize: () => {
    initializeStorage();
    set({ ...loadState(), hydrated: true });
  },

  refresh: () => set({ ...loadState(), hydrated: true }),

  addUser: (input) => {
    const users = get().users;
    const email = input.email.trim().toLowerCase();
    const phone = normalizePhone(input.phone);
    if (users.some((user) => user.email.toLowerCase() === email)) {
      return { success: false, message: "An account with this email already exists." };
    }
    if (users.some((user) => normalizePhone(user.phone) === phone)) {
      return { success: false, message: "An account with this mobile number already exists." };
    }
    const user: User = {
      id: generateId("usr"),
      fullName: input.fullName.trim(),
      email,
      phone: input.phone.trim(),
      passwordHash: hashPassword(input.password),
      role: input.role,
      avatar: input.avatar ?? "/images/people/women/w6.jpg",
      createdAt: new Date().toISOString(),
      notificationPreferences: {
        bookingUpdates: true,
        promotions: false,
        hiringUpdates: true,
        email: true,
        sms: true,
      },
      businessProfile: input.businessProfile,
    };
    const next = [user, ...users];
    writeCollection("users", next);
    set({ users: next });
    return { success: true, message: "Account created.", user };
  },

  updateUser: (id, updates) => {
    const next = get().users.map((user) => (user.id === id ? { ...user, ...updates } : user));
    writeCollection("users", next);
    set({ users: next });
  },

  deleteUser: (id) => {
    const { users, bookings, reviews, addresses, hiringRequests, notifications } = get();
    const user = users.find((entry) => entry.id === id);
    if (!user) return { success: false, message: "User not found." };
    if (user.role === "admin" && users.filter((entry) => entry.role === "admin").length <= 1) {
      return { success: false, message: "The last administrator account cannot be deleted." };
    }
    const userBookingIds = new Set(bookings.filter((booking) => booking.userId === id).map((booking) => booking.id));
    const nextBookings = bookings.filter((booking) => booking.userId !== id);
    const nextReviews = reviews.filter(
      (review) => review.userId !== id && !userBookingIds.has(review.bookingId),
    );
    const nextAddresses = addresses.filter((address) => address.userId !== id);
    const nextHires = hiringRequests.filter((request) => request.userId !== id);
    const nextNotifications = notifications.filter((notification) => notification.userId !== id);
    const nextUsers = users.filter((entry) => entry.id !== id);
    writeCollection("users", nextUsers);
    writeCollection("bookings", nextBookings);
    writeCollection("reviews", nextReviews);
    writeCollection("addresses", nextAddresses);
    writeCollection("hiringRequests", nextHires);
    writeCollection("notifications", nextNotifications);
    set({
      users: nextUsers,
      bookings: nextBookings,
      reviews: nextReviews,
      addresses: nextAddresses,
      hiringRequests: nextHires,
      notifications: nextNotifications,
    });
    return { success: true, message: `Removed ${user.fullName} and their related demo records.` };
  },

  addCategory: (category) => {
    const next = [...get().categories, category].sort((a, b) => a.displayOrder - b.displayOrder);
    writeCollection("categories", next);
    set({ categories: next });
  },
  updateCategory: (id, updates) => {
    const next = get().categories.map((category) => (category.id === id ? { ...category, ...updates } : category));
    writeCollection("categories", next);
    set({ categories: next });
  },
  deleteCategory: (id) => {
    if (get().services.some((service) => service.categoryId === id)) {
      return { success: false, message: "Move or delete this category's services before deleting the category." };
    }
    const next = get().categories.filter((category) => category.id !== id);
    writeCollection("categories", next);
    set({ categories: next });
    return { success: true, message: "Category deleted." };
  },

  addService: (service) => {
    const next = [service, ...get().services];
    writeCollection("services", next);
    set({ services: next });
  },
  updateService: (id, updates) => {
    const next = get().services.map((service) => (service.id === id ? { ...service, ...updates } : service));
    writeCollection("services", next);
    set({ services: next });
  },
  deleteService: (id) => {
    if (get().bookings.some((booking) => booking.services.some((item) => item.serviceId === id))) {
      return {
        success: false,
        message: "This service appears in booking history. Mark it unavailable instead of deleting it.",
      };
    }
    const next = get().services.filter((service) => service.id !== id);
    const nextReviews = get().reviews.filter((review) => review.serviceId !== id);
    writeCollection("services", next);
    writeCollection("reviews", nextReviews);
    set({ services: next, reviews: nextReviews });
    return { success: true, message: "Service deleted." };
  },

  addProfessional: (professional) => {
    const next = [professional, ...get().professionals];
    writeCollection("professionals", next);
    set({ professionals: next });
  },
  updateProfessional: (id, updates) => {
    const next = get().professionals.map((professional) =>
      professional.id === id ? { ...professional, ...updates } : professional,
    );
    writeCollection("professionals", next);
    set({ professionals: next });
  },
  deleteProfessional: (id) => {
    const nextProfessionals = get().professionals.filter((professional) => professional.id !== id);
    const nextBookings = get().bookings.map((booking) =>
      booking.professionalId === id ? { ...booking, professionalId: undefined } : booking,
    );
    writeCollection("professionals", nextProfessionals);
    writeCollection("bookings", nextBookings);
    set({ professionals: nextProfessionals, bookings: nextBookings });
    return { success: true, message: "Professional removed and related bookings unassigned." };
  },

  addWorker: (worker) => {
    const next = [worker, ...get().workers];
    writeCollection("workers", next);
    set({ workers: next });
  },
  updateWorker: (id, updates) => {
    const next = get().workers.map((worker) => (worker.id === id ? { ...worker, ...updates } : worker));
    writeCollection("workers", next);
    set({ workers: next });
  },
  deleteWorker: (id) => {
    const nextWorkers = get().workers.filter((worker) => worker.id !== id);
    const nextHires = get().hiringRequests.map((request) =>
      request.workerId === id ? { ...request, workerId: undefined } : request,
    );
    writeCollection("workers", nextWorkers);
    writeCollection("hiringRequests", nextHires);
    set({ workers: nextWorkers, hiringRequests: nextHires });
    return { success: true, message: "Worker removed and related hiring requests unassigned." };
  },

  addBanner: (banner) => {
    const next = [banner, ...get().banners];
    writeCollection("banners", next);
    set({ banners: next });
  },
  updateBanner: (id, updates) => {
    const next = get().banners.map((banner) => (banner.id === id ? { ...banner, ...updates } : banner));
    writeCollection("banners", next);
    set({ banners: next });
  },
  deleteBanner: (id) => {
    const next = get().banners.filter((banner) => banner.id !== id);
    writeCollection("banners", next);
    set({ banners: next });
    return { success: true, message: "Promotional banner deleted." };
  },

  addAddress: (address) => {
    const addresses = get().addresses;
    const userAddresses = addresses.filter((entry) => entry.userId === address.userId);
    const shouldBeDefault = address.isDefault || userAddresses.length === 0;
    const base: Address = {
      ...address,
      id: generateId("addr"),
      isDefault: shouldBeDefault,
    };
    let next = addresses;
    if (shouldBeDefault) {
      next = next.map((entry) =>
        entry.userId === address.userId ? { ...entry, isDefault: false } : entry,
      );
    }
    next = [...next, base];
    writeCollection("addresses", next);
    set({ addresses: next });
    return { success: true, message: "Address saved.", address: base };
  },
  updateAddress: (id, updates) => {
    const addresses = get().addresses;
    let next = addresses.map((address) => (address.id === id ? { ...address, ...updates } : address));
    if (updates.isDefault && updates.userId) {
      next = next.map((address) =>
        address.userId === updates.userId ? { ...address, isDefault: address.id === id } : address,
      );
    }
    writeCollection("addresses", next);
    set({ addresses: next });
  },
  deleteAddress: (id) => {
    const address = get().addresses.find((entry) => entry.id === id);
    if (!address) return { success: false, message: "Address not found." };
    if (get().bookings.some((booking) => booking.addressId === id)) {
      return {
        success: false,
        message: "This address is linked to a booking and cannot be deleted. Add a new address and make it default.",
      };
    }
    let next = get().addresses.filter((entry) => entry.id !== id);
    if (address.isDefault) {
      const replacement = next.find((entry) => entry.userId === address.userId);
      if (replacement) {
        next = next.map((entry) => (entry.id === replacement.id ? { ...entry, isDefault: true } : entry));
      }
    }
    writeCollection("addresses", next);
    set({ addresses: next });
    return { success: true, message: "Address removed." };
  },
  setDefaultAddress: (id, userId) => {
    const next = get().addresses.map((address) =>
      address.userId === userId ? { ...address, isDefault: address.id === id } : address,
    );
    writeCollection("addresses", next);
    set({ addresses: next });
  },

  addBooking: (input) => {
    const existing = get().bookings;
    const now = new Date().toISOString();
    const booking: Booking = {
      ...input,
      id: nextBookingId(existing),
      status: "Pending",
      paymentStatus: "Unpaid",
      paymentMethod: "Cash After Service",
      statusHistory: [{ status: "Pending", at: now, note: "Booking placed by customer." }],
      createdAt: now,
      updatedAt: now,
    };
    const next = [booking, ...existing];
    const notification = makeNotification({
      userId: booking.userId,
      title: "Booking confirmed",
      message: `Your booking ${booking.id} for ${booking.services.map((item) => item.name).join(", ")} has been placed. Pay in cash after the service.`,
      type: "booking",
      link: `/booking/success/${booking.id}`,
    });
    const nextNotifications = [notification, ...get().notifications];
    writeCollection("bookings", next);
    writeCollection("notifications", nextNotifications);
    set({ bookings: next, notifications: nextNotifications });
    return booking;
  },
  updateBooking: (id, updates) => {
    const next = get().bookings.map((booking) =>
      booking.id === id ? { ...booking, ...updates, updatedAt: new Date().toISOString() } : booking,
    );
    writeCollection("bookings", next);
    set({ bookings: next });
  },
  updateBookingStatus: (id, status, note) => {
    const booking = get().bookings.find((entry) => entry.id === id);
    if (!booking) return { success: false, message: "Booking not found." };
    if (booking.status === "Cancelled") {
      return { success: false, message: "A cancelled booking cannot be updated." };
    }
    const now = new Date().toISOString();
    const historyEntry: StatusHistoryEntry = { status, at: now, ...(note ? { note } : {}) };
    const next = get().bookings.map((entry) =>
      entry.id === id
        ? {
            ...entry,
            status,
            paymentStatus: status === "Cancelled" ? ("Cancelled" as PaymentStatus) : entry.paymentStatus,
            statusHistory: [...entry.statusHistory, historyEntry],
            completedAt: status === "Completed" ? now : entry.completedAt,
            updatedAt: now,
          }
        : entry,
    );
    const notification = makeNotification({
      userId: booking.userId,
      title: `Booking ${status.toLowerCase()}`,
      message: `Your booking ${booking.id} status is now ${status}.${note ? ` Note: ${note}` : ""}`,
      type: "booking",
      link: `/my-bookings/${booking.id}`,
    });
    const nextNotifications = [notification, ...get().notifications];
    writeCollection("bookings", next);
    writeCollection("notifications", nextNotifications);
    set({ bookings: next, notifications: nextNotifications });
    return { success: true, message: `Booking marked ${status}.` };
  },
  updatePaymentStatus: (id, paymentStatus) => {
    const booking = get().bookings.find((entry) => entry.id === id);
    if (!booking) return { success: false, message: "Booking not found." };
    if (paymentStatus === "Paid" && booking.status !== "Completed") {
      return { success: false, message: "Only completed bookings can be marked as paid." };
    }
    const now = new Date().toISOString();
    const next = get().bookings.map((entry) =>
      entry.id === id
        ? {
            ...entry,
            paymentStatus,
            paidAt: paymentStatus === "Paid" ? now : undefined,
            updatedAt: now,
          }
        : entry,
    );
    const notification = makeNotification({
      userId: booking.userId,
      title: paymentStatus === "Paid" ? "Cash payment recorded" : "Payment status updated",
      message:
        paymentStatus === "Paid"
          ? `Payment for ${booking.id} has been recorded as paid. Your printable receipt is now available.`
          : `Payment for ${booking.id} is now ${paymentStatus}.`,
      type: "booking",
      link: `/my-bookings/${booking.id}`,
    });
    const nextNotifications = [notification, ...get().notifications];
    writeCollection("bookings", next);
    writeCollection("notifications", nextNotifications);
    set({ bookings: next, notifications: nextNotifications });
    return { success: true, message: `Payment marked ${paymentStatus}.` };
  },
  rescheduleBooking: (id, date, timeSlot) => {
    const booking = get().bookings.find((entry) => entry.id === id);
    if (!booking) return { success: false, message: "Booking not found." };
    if (["Completed", "Cancelled"].includes(booking.status)) {
      return { success: false, message: "Completed or cancelled bookings cannot be rescheduled." };
    }
    const next = get().bookings.map((entry) =>
      entry.id === id
        ? { ...entry, date, timeSlot, updatedAt: new Date().toISOString() }
        : entry,
    );
    writeCollection("bookings", next);
    set({ bookings: next });
    return { success: true, message: `Booking rescheduled to ${date} (${timeSlot}).` };
  },
  cancelBooking: (id, reason) => {
    const booking = get().bookings.find((entry) => entry.id === id);
    if (!booking) return { success: false, message: "Booking not found." };
    if (["Completed", "Cancelled"].includes(booking.status)) {
      return { success: false, message: "Completed or cancelled bookings cannot be cancelled." };
    }
    const now = new Date().toISOString();
    const next = get().bookings.map((entry) =>
      entry.id === id
        ? {
            ...entry,
            status: "Cancelled" as BookingStatus,
            paymentStatus: entry.paymentStatus === "Paid" ? ("Paid" as PaymentStatus) : ("Cancelled" as PaymentStatus),
            cancelReason: reason,
            statusHistory: [
              ...entry.statusHistory,
              { status: "Cancelled" as BookingStatus, at: now, note: reason },
            ],
            updatedAt: now,
          }
        : entry,
    );
    const notification = makeNotification({
      userId: booking.userId,
      title: "Booking cancelled",
      message: `Your booking ${booking.id} has been cancelled. Reason: ${reason}`,
      type: "booking",
      link: `/my-bookings/${booking.id}`,
    });
    const nextNotifications = [notification, ...get().notifications];
    writeCollection("bookings", next);
    writeCollection("notifications", nextNotifications);
    set({ bookings: next, notifications: nextNotifications });
    return { success: true, message: "Booking cancelled." };
  },
  deleteBooking: (id) => {
    const booking = get().bookings.find((entry) => entry.id === id);
    if (!booking) return { success: false, message: "Booking not found." };
    const next = get().bookings.filter((entry) => entry.id !== id);
    const nextReviews = get().reviews.filter((review) => review.bookingId !== id);
    const nextNotifications = get().notifications.filter(
      (notification) => notification.link !== `/my-bookings/${id}` && notification.link !== `/booking/success/${id}`,
    );
    writeCollection("bookings", next);
    writeCollection("reviews", nextReviews);
    writeCollection("notifications", nextNotifications);
    set({ bookings: next, reviews: nextReviews, notifications: nextNotifications });
    return { success: true, message: `Booking ${id} and its linked reviews were deleted.` };
  },

  addHiringRequest: (input) => {
    const existing = get().hiringRequests;
    const now = new Date().toISOString();
    const request: HiringRequest = {
      ...input,
      id: nextHiringId(existing),
      status: "Requested",
      createdAt: now,
      updatedAt: now,
    };
    const next = [request, ...existing];
    const notification = makeNotification({
      userId: request.userId,
      title: "Hiring request submitted",
      message: `Your request ${request.id} for ${request.workersNeeded} ${request.workerCategory} staff member(s) has been submitted for review.`,
      type: "hiring",
      link: "/my-hiring-requests",
    });
    const nextNotifications = [notification, ...get().notifications];
    writeCollection("hiringRequests", next);
    writeCollection("notifications", nextNotifications);
    set({ hiringRequests: next, notifications: nextNotifications });
    return request;
  },
  updateHiringRequest: (id, updates) => {
    const next = get().hiringRequests.map((request) =>
      request.id === id ? { ...request, ...updates, updatedAt: new Date().toISOString() } : request,
    );
    writeCollection("hiringRequests", next);
    set({ hiringRequests: next });
  },
  updateHiringStatus: (id, status, workerId, note) => {
    const request = get().hiringRequests.find((entry) => entry.id === id);
    if (!request) return { success: false, message: "Hiring request not found." };
    if (request.status === "Cancelled") return { success: false, message: "Cancelled requests cannot be updated." };
    const next = get().hiringRequests.map((entry) =>
      entry.id === id
        ? {
            ...entry,
            status,
            workerId: workerId ?? entry.workerId,
            updatedAt: new Date().toISOString(),
          }
        : entry,
    );
    const notification = makeNotification({
      userId: request.userId,
      title: `Hiring request ${status.toLowerCase()}`,
      message: `Your hiring request ${request.id} is now ${status}.${note ? ` ${note}` : ""}`,
      type: "hiring",
      link: "/my-hiring-requests",
    });
    const nextNotifications = [notification, ...get().notifications];
    writeCollection("hiringRequests", next);
    writeCollection("notifications", nextNotifications);
    set({ hiringRequests: next, notifications: nextNotifications });
    return { success: true, message: `Hiring request marked ${status}.` };
  },
  cancelHiringRequest: (id, reason) => {
    const request = get().hiringRequests.find((entry) => entry.id === id);
    if (!request) return { success: false, message: "Hiring request not found." };
    if (["Completed", "Cancelled"].includes(request.status)) {
      return { success: false, message: "Completed or cancelled requests cannot be cancelled." };
    }
    if (request.status === "Active") {
      return { success: false, message: "Active hiring agreements must be closed by the administrator." };
    }
    const next = get().hiringRequests.map((entry) =>
      entry.id === id
        ? {
            ...entry,
            status: "Cancelled" as HiringStatus,
            cancelReason: reason,
            updatedAt: new Date().toISOString(),
          }
        : entry,
    );
    writeCollection("hiringRequests", next);
    set({ hiringRequests: next });
    return { success: true, message: "Hiring request cancelled." };
  },
  deleteHiringRequest: (id) => {
    const request = get().hiringRequests.find((entry) => entry.id === id);
    if (!request) return { success: false, message: "Hiring request not found." };
    const next = get().hiringRequests.filter((entry) => entry.id !== id);
    writeCollection("hiringRequests", next);
    set({ hiringRequests: next });
    return { success: true, message: `Hiring request ${id} deleted.` };
  },

  addReview: (input) => {
    const booking = get().bookings.find((entry) => entry.id === input.bookingId);
    if (!booking || booking.status !== "Completed") {
      return { success: false, message: "Only completed bookings can be reviewed." };
    }
    const alreadyReviewed = get().reviews.some(
      (review) =>
        review.bookingId === input.bookingId &&
        review.serviceId === input.serviceId &&
        review.userId === input.userId,
    );
    if (alreadyReviewed) {
      return { success: false, message: "You have already reviewed this service for this booking." };
    }
    const review: Review = {
      ...input,
      id: generateId("rev"),
      createdAt: new Date().toISOString(),
    };
    const next = [review, ...get().reviews];
    const services = get().services;
    const service = services.find((entry) => entry.id === input.serviceId);
    let nextServices = services;
    if (service) {
      const newCount = service.reviewCount + 1;
      const newRating = Number(
        ((service.rating * service.reviewCount + input.rating) / newCount).toFixed(1),
      );
      nextServices = services.map((entry) =>
        entry.id === service.id ? { ...entry, reviewCount: newCount, rating: newRating } : entry,
      );
    }
    const notification = makeNotification({
      userId: booking.userId,
      title: "Thank you for your review",
      message: `Your ${input.rating}-star review has been published. It helps other Rampur residents book with confidence.`,
      type: "review",
      link: `/services/${service?.slug ?? ""}`,
    });
    writeCollection("reviews", next);
    writeCollection("services", nextServices);
    writeCollection("notifications", [notification, ...get().notifications]);
    set({ reviews: next, services: nextServices, notifications: [notification, ...get().notifications] });
    return { success: true, message: "Review submitted. Thank you!" };
  },
  updateReview: (id, updates) => {
    const next = get().reviews.map((review) => (review.id === id ? { ...review, ...updates } : review));
    writeCollection("reviews", next);
    set({ reviews: next });
  },
  deleteReview: (id) => {
    const next = get().reviews.filter((review) => review.id !== id);
    writeCollection("reviews", next);
    set({ reviews: next });
  },

  addNotification: (input) => {
    const notification = makeNotification(input);
    const next = [notification, ...get().notifications];
    writeCollection("notifications", next);
    set({ notifications: next });
  },
  markNotificationRead: (id) => {
    const next = get().notifications.map((notification) =>
      notification.id === id ? { ...notification, read: true } : notification,
    );
    writeCollection("notifications", next);
    set({ notifications: next });
  },
  markAllNotificationsRead: (userId) => {
    const next = get().notifications.map((notification) =>
      notification.userId === userId || notification.userId === null
        ? { ...notification, read: true }
        : notification,
    );
    writeCollection("notifications", next);
    set({ notifications: next });
  },
  deleteNotification: (id) => {
    const next = get().notifications.filter((notification) => notification.id !== id);
    writeCollection("notifications", next);
    set({ notifications: next });
  },

  addFaq: (faq) => {
    const next = [faq, ...get().faqs];
    writeCollection("faqs", next);
    set({ faqs: next });
  },
  updateFaq: (id, updates) => {
    const next = get().faqs.map((faq) => (faq.id === id ? { ...faq, ...updates } : faq));
    writeCollection("faqs", next);
    set({ faqs: next });
  },
  deleteFaq: (id) => {
    const next = get().faqs.filter((faq) => faq.id !== id);
    writeCollection("faqs", next);
    set({ faqs: next });
    return { success: true, message: "FAQ deleted." };
  },
}));

export const nextReviewDate = () => formatISO(addDays(new Date(), 1));
