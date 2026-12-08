import type {
  Address,
  AppNotification,
  AppSettings,
  Banner,
  Booking,
  Category,
  FAQ,
  HiringRequest,
  Professional,
  Review,
  SeedVersion,
  Service,
  User,
  Worker,
} from "@/types";
import {
  addresses,
  banners,
  bookings,
  faqs,
  hiringRequests,
  reviews,
  seedNotifications,
} from "@/data/seed";
import { categories, services } from "@/data/services";
import { customerUsers, users } from "@/data/users";
import { professionals } from "@/data/professionals";
import { workers } from "@/data/workers";

export const STORAGE_KEYS = {
  users: "worksaathi_users",
  services: "worksaathi_services",
  categories: "worksaathi_categories",
  professionals: "worksaathi_professionals",
  workers: "worksaathi_workers",
  bookings: "worksaathi_bookings",
  hiringRequests: "worksaathi_hiring_requests",
  reviews: "worksaathi_reviews",
  addresses: "worksaathi_addresses",
  cart: "worksaathi_cart",
  favourites: "worksaathi_favourites",
  auth: "worksaathi_auth",
  notifications: "worksaathi_notifications",
  settings: "worksaathi_settings",
  seedVersion: "worksaathi_seed_version",
  banners: "worksaathi_banners",
  faqs: "worksaathi_faqs",
} as const;

export const SEED_VERSION = 2;
const SEED_DATE = new Date().toISOString();

export const defaultSettings: AppSettings = {
  language: "en",
  notificationSound: true,
  compactMode: false,
  demoNoticeDismissed: false,
};

export type AppCollection =
  | "users"
  | "services"
  | "categories"
  | "professionals"
  | "workers"
  | "bookings"
  | "hiringRequests"
  | "reviews"
  | "addresses"
  | "cart"
  | "favourites"
  | "notifications"
  | "settings"
  | "banners"
  | "faqs";

export interface SeedSnapshot {
  users: User[];
  services: Service[];
  categories: Category[];
  professionals: Professional[];
  workers: Worker[];
  bookings: Booking[];
  hiringRequests: HiringRequest[];
  reviews: Review[];
  addresses: Address[];
  cart: unknown[];
  favourites: string[];
  notifications: AppNotification[];
  settings: AppSettings;
  banners: Banner[];
  faqs: FAQ[];
}

export const createSeedSnapshot = (): SeedSnapshot => ({
  users: clone(users),
  services: clone(services),
  categories: clone(categories),
  professionals: clone(professionals),
  workers: clone(workers),
  bookings: clone(bookings),
  hiringRequests: clone(hiringRequests),
  reviews: clone(reviews),
  addresses: clone(addresses),
  cart: [],
  favourites: [],
  notifications: clone(seedNotifications),
  settings: clone(defaultSettings),
  banners: clone(banners),
  faqs: clone(faqs),
});

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const keyFor = (collection: AppCollection): string => STORAGE_KEYS[collection];

const isStorageAvailable = () => {
  try {
    const testKey = "__worksaathi_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
};

export const storageAvailable = isStorageAvailable;

const memoryStorage = new Map<string, string>();

export const writeKey = (key: string, value: unknown) => {
  try {
    const serialized = JSON.stringify(value);
    if (isStorageAvailable()) {
      window.localStorage.setItem(key, serialized);
    } else {
      memoryStorage.set(key, serialized);
    }
  } catch (error) {
    console.error(`WorkSaathi: unable to write ${key}`, error);
  }
};

export const readRawKey = (key: string): string | null => {
  try {
    if (isStorageAvailable()) return window.localStorage.getItem(key);
    return memoryStorage.get(key) ?? null;
  } catch {
    return null;
  }
};

export const readKey = <T,>(key: string, fallback: T): T => {
  const raw = readRawKey(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    // Preserve the corrupted value for debugging instead of silently losing it.
    try {
      if (isStorageAvailable()) {
        window.localStorage.setItem(`${key}__corrupt_backup`, raw);
        window.localStorage.removeItem(key);
      }
    } catch {
      // Storage may be unavailable; the app continues with in-memory data.
    }
    console.warn(`WorkSaathi: recovered corrupted LocalStorage key ${key}`, error);
    return fallback;
  }
};

export const readArray = <T,>(key: string, fallback: T[]): T[] => {
  const value = readKey<unknown>(key, fallback);
  return Array.isArray(value) ? (value as T[]) : fallback;
};

export const readCollection = <T,>(collection: AppCollection, fallback: T[]): T[] =>
  readArray<T>(keyFor(collection), fallback);

export const writeCollection = <T,>(collection: AppCollection, value: T[]) => {
  writeKey(keyFor(collection), value);
  window.dispatchEvent(new CustomEvent("worksaathi:storage-updated", { detail: { collection } }));
};

export const createRecord = <T extends { id: string }>(collection: AppCollection, record: T): T[] => {
  const records = readCollection<T>(collection, []);
  const next = [record, ...records];
  writeCollection(collection, next);
  return next;
};

export const updateRecord = <T extends { id: string }>(
  collection: AppCollection,
  id: string,
  updates: Partial<T>,
): T[] => {
  const records = readCollection<T>(collection, []);
  const next = records.map((record) => (record.id === id ? { ...record, ...updates } : record));
  writeCollection(collection, next);
  return next;
};

export const deleteRecord = <T extends { id: string }>(collection: AppCollection, id: string): T[] => {
  const records = readCollection<T>(collection, []);
  const next = records.filter((record) => record.id !== id);
  writeCollection(collection, next);
  return next;
};

const seedAll = () => {
  const snapshot = createSeedSnapshot();
  writeKey(STORAGE_KEYS.users, snapshot.users);
  writeKey(STORAGE_KEYS.services, snapshot.services);
  writeKey(STORAGE_KEYS.categories, snapshot.categories);
  writeKey(STORAGE_KEYS.professionals, snapshot.professionals);
  writeKey(STORAGE_KEYS.workers, snapshot.workers);
  writeKey(STORAGE_KEYS.bookings, snapshot.bookings);
  writeKey(STORAGE_KEYS.hiringRequests, snapshot.hiringRequests);
  writeKey(STORAGE_KEYS.reviews, snapshot.reviews);
  writeKey(STORAGE_KEYS.addresses, snapshot.addresses);
  writeKey(STORAGE_KEYS.cart, snapshot.cart);
  writeKey(STORAGE_KEYS.favourites, snapshot.favourites);
  writeKey(STORAGE_KEYS.notifications, snapshot.notifications);
  writeKey(STORAGE_KEYS.settings, snapshot.settings);
  writeKey(STORAGE_KEYS.banners, snapshot.banners);
  writeKey(STORAGE_KEYS.faqs, snapshot.faqs);
  writeKey(STORAGE_KEYS.seedVersion, {
    version: SEED_VERSION,
    seededAt: SEED_DATE,
    migrationNotes: "Initial WorkSaathi demo dataset",
  } satisfies SeedVersion);
};

export const initializeStorage = () => {
  const version = readKey<SeedVersion | null>(STORAGE_KEYS.seedVersion, null);
  if (!version) {
    seedAll();
    return { seeded: true, migrated: false };
  }

  if (version.version < SEED_VERSION) {
    migrateStorage(version);
    return { seeded: false, migrated: true };
  }

  // Self-heal missing collections without overwriting existing records.
  const snapshot = createSeedSnapshot();
  const defaults: Record<AppCollection, unknown> = {
    users: snapshot.users,
    services: snapshot.services,
    categories: snapshot.categories,
    professionals: snapshot.professionals,
    workers: snapshot.workers,
    bookings: snapshot.bookings,
    hiringRequests: snapshot.hiringRequests,
    reviews: snapshot.reviews,
    addresses: snapshot.addresses,
    cart: snapshot.cart,
    favourites: snapshot.favourites,
    notifications: snapshot.notifications,
    settings: snapshot.settings,
    banners: snapshot.banners,
    faqs: snapshot.faqs,
  };
  (Object.keys(defaults) as AppCollection[]).forEach((collection) => {
    if (readRawKey(keyFor(collection)) === null) {
      writeKey(keyFor(collection), defaults[collection]);
    }
  });
  if (readRawKey(STORAGE_KEYS.auth) === null) writeKey(STORAGE_KEYS.auth, null);
  return { seeded: false, migrated: false };
};

const migrateStorage = (existing: SeedVersion) => {
  // Version 1 → 2: adds the banners/faqs collections and notification defaults.
  // Existing records are preserved; only missing keys are populated.
  const snapshot = createSeedSnapshot();
  if (readRawKey(STORAGE_KEYS.banners) === null) writeKey(STORAGE_KEYS.banners, snapshot.banners);
  if (readRawKey(STORAGE_KEYS.faqs) === null) writeKey(STORAGE_KEYS.faqs, snapshot.faqs);
  if (readRawKey(STORAGE_KEYS.notifications) === null) writeKey(STORAGE_KEYS.notifications, snapshot.notifications);
  if (readRawKey(STORAGE_KEYS.settings) === null) writeKey(STORAGE_KEYS.settings, snapshot.settings);
  if (readRawKey(STORAGE_KEYS.seedVersion) === null) {
    writeKey(STORAGE_KEYS.seedVersion, {
      version: SEED_VERSION,
      seededAt: SEED_DATE,
      migrationNotes: `Migrated from v${existing.version}: added banners and FAQs`,
    });
  } else {
    writeKey(STORAGE_KEYS.seedVersion, {
      version: SEED_VERSION,
      seededAt: existing.seededAt,
      migrationNotes: `Migrated from v${existing.version}: added banners and FAQs`,
    });
  }
};

export const resetApplicationData = () => {
  try {
    if (!isStorageAvailable()) return;
    const keysToRemove: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith("worksaathi_")) keysToRemove.push(key);
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch (error) {
    console.error("WorkSaathi: reset failed", error);
  }
  seedAll();
  window.dispatchEvent(new CustomEvent("worksaathi:storage-updated", { detail: { collection: "reset" } }));
};

export const exportAllData = () => {
  const data = {
    exportedAt: new Date().toISOString(),
    app: "WorkSaathi",
    version: SEED_VERSION,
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
  };
  return JSON.stringify(data, null, 2);
};

export interface RelationshipIssue {
  entity: string;
  id: string;
  issue: string;
}

export const validateRelationships = (): RelationshipIssue[] => {
  const issues: RelationshipIssue[] = [];
  const allUsers = readCollection<User>("users", []);
  const allServices = readCollection<Service>("services", []);
  const allCategories = readCollection<Category>("categories", []);
  const allBookings = readCollection<Booking>("bookings", []);
  const allReviews = readCollection<Review>("reviews", []);
  const allAddresses = readCollection<Address>("addresses", []);
  const allHires = readCollection<HiringRequest>("hiringRequests", []);
  const allProfessionals = readCollection<Professional>("professionals", []);
  const allWorkers = readCollection<Worker>("workers", []);
  const bookingById = new Map(allBookings.map((booking) => [booking.id, booking]));
  const userIds = new Set(allUsers.map((user) => user.id));
  const serviceIds = new Set(allServices.map((service) => service.id));
  const categoryIds = new Set(allCategories.map((category) => category.id));
  const workerIds = new Set(allWorkers.map((worker) => worker.id));

  allServices.forEach((service) => {
    if (!categoryIds.has(service.categoryId)) {
      issues.push({ entity: "Service", id: service.id, issue: "References a category that does not exist." });
    }
  });
  allBookings.forEach((booking) => {
    if (!userIds.has(booking.userId)) {
      issues.push({ entity: "Booking", id: booking.id, issue: "References a missing customer." });
    }
    if (!allAddresses.some((address) => address.id === booking.addressId && address.userId === booking.userId)) {
      issues.push({ entity: "Booking", id: booking.id, issue: "References an invalid service address." });
    }
    booking.services.forEach((item) => {
      if (!serviceIds.has(item.serviceId)) {
        issues.push({ entity: "Booking", id: booking.id, issue: `References a missing service (${item.serviceId}).` });
      }
    });
    if (booking.professionalId && !allProfessionals.some((professional) => professional.id === booking.professionalId)) {
      issues.push({ entity: "Booking", id: booking.id, issue: "References a missing professional." });
    }
  });
  allReviews.forEach((review) => {
    const booking = bookingById.get(review.bookingId);
    if (!booking) {
      issues.push({ entity: "Review", id: review.id, issue: "References a missing booking." });
    } else if (booking.status !== "Completed") {
      issues.push({ entity: "Review", id: review.id, issue: "References a booking that is not completed." });
    }
    if (!userIds.has(review.userId)) {
      issues.push({ entity: "Review", id: review.id, issue: "References a missing user." });
    }
    if (!serviceIds.has(review.serviceId)) {
      issues.push({ entity: "Review", id: review.id, issue: "References a missing service." });
    }
  });
  allHires.forEach((request) => {
    if (!userIds.has(request.userId)) {
      issues.push({ entity: "Hiring request", id: request.id, issue: "References a missing shop owner." });
    }
    if (request.workerId && !workerIds.has(request.workerId)) {
      issues.push({ entity: "Hiring request", id: request.id, issue: "References a missing worker." });
    }
  });
  return issues;
};

export const ALL_STORAGE_KEYS = Object.values(STORAGE_KEYS);
