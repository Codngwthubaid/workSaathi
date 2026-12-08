import { z } from "zod";
import { RAM_PUR_LOCALITIES, SERVICE_AREA_PINCODES, TIME_SLOTS, WORKER_CATEGORIES, HIRING_TYPES } from "@/constants";

const phoneRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/;
const pincodeRegex = /^\d{6}$/;

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Enter your email address or 10-digit mobile number")
    .refine(
      (value) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || /^(\+91[\s-]?)?[6-9]\d{9}$/.test(value.replace(/\s/g, "")),
      "Enter a valid email address or Indian mobile number",
    ),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, "Enter your full name").max(60, "Name is too long"),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().regex(phoneRegex, "Enter a valid 10-digit Indian mobile number"),
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string(),
    accountType: z.enum(["customer", "shop_owner"]),
    terms: z.literal(true, { errorMap: () => ({ message: "Please accept the terms and privacy policy" }) }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your registered email or mobile number"),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/\d/, "Include a number"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const addressSchema = z.object({
  label: z.string().trim().min(2, "Add a label such as Home or Shop").max(24, "Keep the label short"),
  house: z.string().trim().min(1, "Enter a house or shop number").max(40),
  building: z.string().trim().max(80).optional().default(""),
  street: z.string().trim().min(3, "Enter the street or area name").max(100),
  locality: z.enum(RAM_PUR_LOCALITIES, {
    errorMap: () => ({ message: "Select a supported Rampur locality" }),
  }),
  landmark: z.string().trim().max(100).optional().default(""),
  pincode: z
    .string()
    .trim()
    .regex(pincodeRegex, "Enter a valid 6-digit PIN code")
    .refine((value) => SERVICE_AREA_PINCODES.includes(value), "WorkSaathi currently serves only selected Rampur PIN codes"),
  contactName: z.string().trim().min(3, "Enter a contact name"),
  contactPhone: z.string().trim().regex(phoneRegex, "Enter a valid Indian mobile number"),
  type: z.enum(["Home", "Work", "Shop", "Other"]),
  isDefault: z.boolean().default(false),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export const checkoutSchema = z.object({
  addressId: z.string().min(1, "Select a service address"),
  date: z.string().min(1, "Select a booking date"),
  timeSlot: z.enum(TIME_SLOTS, { errorMap: () => ({ message: "Select a valid time slot" }) }),
  instructions: z.string().max(300, "Keep instructions under 300 characters").optional().default(""),
  paymentMethod: z.literal("Cash After Service"),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const reviewSchema = z.object({
  rating: z.number().min(1, "Select a rating").max(5),
  title: z.string().trim().max(80).optional().default(""),
  comment: z.string().trim().min(12, "Write at least 12 characters").max(500, "Keep your review under 500 characters"),
});

export const hiringSchema = z
  .object({
    shopName: z.string().trim().min(2, "Enter your shop name"),
    businessType: z.string().trim().min(2, "Enter your business type"),
    shopAddress: z.string().trim().min(8, "Enter the full shop address"),
    ownerName: z.string().trim().min(3, "Enter the owner or manager name"),
    contactNumber: z.string().trim().regex(phoneRegex, "Enter a valid Indian mobile number"),
    workerCategory: z.enum(WORKER_CATEGORIES, {
      errorMap: () => ({ message: "Select a worker category" }),
    }),
    workersNeeded: z.coerce.number().int().min(1, "At least one worker is required").max(25, "Maximum 25 workers per request"),
    hiringType: z.enum(HIRING_TYPES, { errorMap: () => ({ message: "Select a hiring type" }) }),
    startDate: z.string().min(1, "Select a start date"),
    endDate: z.string().optional().default(""),
    workingHours: z.string().min(1, "Select working hours"),
    workingDays: z.array(z.string()).min(1, "Select at least one working day"),
    wages: z.coerce.number().min(100, "Proposed wages must be at least ₹100"),
    responsibilities: z.string().trim().min(15, "Describe the job responsibilities").max(500),
    instructions: z.string().trim().max(300).optional().default(""),
    agreeToTerms: z.literal(true, { errorMap: () => ({ message: "Please confirm the hiring terms" }) }),
  })
  .refine((values) => !values.endDate || values.endDate >= values.startDate, {
    path: ["endDate"],
    message: "End date cannot be before the start date",
  });

export type HiringFormValues = z.infer<typeof hiringSchema>;

export const profileSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid mobile number"),
});

export const businessProfileSchema = z.object({
  shopName: z.string().trim().min(2, "Enter the shop name"),
  businessType: z.string().trim().min(2, "Enter the business type"),
  ownerName: z.string().trim().min(3, "Enter the owner name"),
  address: z.string().trim().min(8, "Enter the shop address"),
  locality: z.enum(RAM_PUR_LOCALITIES, { errorMap: () => ({ message: "Select a supported locality" }) }),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number"),
  gstin: z.string().trim().max(20).optional().default(""),
  description: z.string().trim().min(20, "Write at least 20 characters").max(500),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid mobile number").optional().or(z.literal("")),
  subject: z.string().trim().min(4, "Enter a subject"),
  message: z.string().trim().min(20, "Write at least 20 characters").max(600, "Message is too long"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/\d/, "Include a number"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
