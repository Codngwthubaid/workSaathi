import type { BusinessProfile, User } from "@/types";
import { hashPassword } from "@/lib/utils";
import { RAM_PUR_LOCALITIES } from "@/constants";

const createdAt = "2025-01-12T09:30:00.000Z";
const defaultPreferences = {
  bookingUpdates: true,
  promotions: false,
  hiringUpdates: true,
  email: true,
  sms: true,
};

const customerNames = [
  "Ayesha Khan",
  "Rohan Verma",
  "Priya Sharma",
  "Mohd Faizan",
  "Sana Parveen",
  "Vikram Singh",
  "Neha Agarwal",
  "Arjun Saxena",
  "Aafia Siddiqui",
  "Karan Yadav",
  "Ritika Gupta",
  "Shahid Ali",
  "Pooja Mishra",
  "Aman Khan",
  "Sneha Bajpai",
  "Zoya Ansari",
  "Harpreet Singh",
  "Divya Joshi",
  "Abhishek Rawat",
  "Farah Naaz",
];

const shopNames = [
  "Imran Qureshi",
  "Rakesh Agarwal",
  "Meena Sharma",
  "Salman Khan",
  "Vikas Gupta",
  "Shabnam Bano",
  "Deepak Yadav",
  "Anjali Saxena",
  "Naeem Ahmed",
  "Ritu Singh",
];

const customerEmails = [
  "customer@worksaathi.example",
  "rohan.verma@example.com",
  "priya.sharma@example.com",
  "mohd.faizan@example.com",
  "sana.parveen@example.com",
  "vikram.singh@example.com",
  "neha.agarwal@example.com",
  "arjun.saxena@example.com",
  "aafia.siddiqui@example.com",
  "karan.yadav@example.com",
  "ritika.gupta@example.com",
  "shahid.ali@example.com",
  "pooja.mishra@example.com",
  "aman.khan@example.com",
  "sneha.bajpai@example.com",
  "zoya.ansari@example.com",
  "harpreet.singh@example.com",
  "divya.joshi@example.com",
  "abhishek.rawat@example.com",
  "farah.naaz@example.com",
];

const shopEmails = [
  "business@worksaathi.example",
  "rakesh.agarwal@example.com",
  "meena.sharma@example.com",
  "salman.khan@example.com",
  "vikas.gupta@example.com",
  "shabnam.bano@example.com",
  "deepak.yadav@example.com",
  "anjali.saxena@example.com",
  "naeem.ahmed@example.com",
  "ritu.singh@example.com",
];

const phones = [
  "9000024490",
  "9812345671",
  "9823456782",
  "9834567893",
  "9845678904",
  "9856789015",
  "9867890126",
  "9878901237",
  "9889012348",
  "9890123459",
  "9012345671",
  "9023456782",
  "9034567893",
  "9045678904",
  "9056789015",
  "9067890126",
  "9078901237",
  "9089012348",
  "9090123459",
  "9101234561",
  "9112345672",
  "9123456783",
  "9134567894",
  "9145678905",
  "9156789016",
  "9167890127",
  "9178901238",
  "9189012349",
  "9190123450",
  "9201234561",
];

const businessDetails: Omit<BusinessProfile, "ownerName">[] = [
  {
    shopName: "Qureshi General Store",
    businessType: "Grocery & General Store",
    address: "Shop 14, Ganj Bazaar, near Jama Masjid",
    locality: "Ganj",
    phone: "9000024490",
    description: "A family-run neighbourhood store serving Rampur since 2008. We stock daily essentials, home care products and seasonal goods.",
  },
  {
    shopName: "Agarwal Electronics",
    businessType: "Electronics & Appliances",
    address: "21, Civil Lines Main Road",
    locality: "Civil Lines",
    phone: "9812345671",
    description: "Trusted electronics retailer for fans, coolers, small appliances and accessories with in-store demo support.",
  },
  {
    shopName: "Sharma Fashion House",
    businessType: "Clothing & Fashion",
    address: "8, Shahabad Gate Market",
    locality: "Shahabad Gate",
    phone: "9823456782",
    description: "Everyday wear, festive collections and alterations under one roof in the heart of Shahabad Gate.",
  },
  {
    shopName: "Khan Brothers Hardware",
    businessType: "Hardware & Building Material",
    address: "Shop 5, Jwala Nagar Road",
    locality: "Jwala Nagar",
    phone: "9834567893",
    description: "Hardware, paint, sanitary supplies and contractor support for homes and small projects.",
  },
  {
    shopName: "Gupta Kirana & Snacks",
    businessType: "Grocery & Snacks",
    address: "Shop 3, Chowk Kothi",
    locality: "Chowk",
    phone: "9845678904",
    description: "Daily kirana, packaged snacks, cold drinks and quick home delivery within Chowk.",
  },
  {
    shopName: "Bano Boutique",
    businessType: "Boutique & Tailoring",
    address: "12-A, Meston Ganj",
    locality: "Meston Ganj",
    phone: "9856789015",
    description: "Custom tailoring, festive collections and boutique accessories for women and children.",
  },
  {
    shopName: "Yadav Mobile Point",
    businessType: "Mobile & Accessories",
    address: "Shop 7, Nala Par Main Market",
    locality: "Nala Par",
    phone: "9867890126",
    description: "Mobile accessories, repairs, recharge and activation support for all major networks.",
  },
  {
    shopName: "Saxena Home Decor",
    businessType: "Home Decor & Furnishing",
    address: "16, Civil Lines, opposite Degree College",
    locality: "Civil Lines",
    phone: "9878901237",
    description: "Curtains, upholstery, decor accents and custom furnishing for Rampur homes.",
  },
  {
    shopName: "Ahmed Restaurant & Caterers",
    businessType: "Restaurant & Catering",
    address: "4, Topkhana Road",
    locality: "Topkhana",
    phone: "9889012349",
    description: "Local favourites, biryani, snacks and catering for family functions and small events.",
  },
  {
    shopName: "Singh Dairy & Bakery",
    businessType: "Dairy & Bakery",
    address: "Shop 9, Panwaria Crossing",
    locality: "Panwaria",
    phone: "9890123450",
    description: "Fresh milk, paneer, bakery items and morning essentials delivered around Panwaria.",
  },
];

const demoBusiness: BusinessProfile = {
  ...businessDetails[0],
  ownerName: shopNames[0],
  gstin: "09ABCDE1234F1Z5",
};

const customerAvatars = [
  "/images/people/women/w1.jpg",
  "/images/people/men/m1.jpg",
  "/images/people/women/w2.jpg",
  "/images/people/men/m2.jpg",
  "/images/people/women/w3.jpg",
  "/images/people/men/m3.jpg",
  "/images/people/women/w4.jpg",
  "/images/people/men/m4.jpg",
  "/images/people/women/w5.jpg",
  "/images/people/men/m5.jpg",
  "/images/people/women/w6.jpg",
  "/images/people/men/m6.jpg",
  "/images/people/women/w7.jpg",
  "/images/people/men/m7.jpg",
  "/images/people/women/w8.jpg",
  "/images/people/women/w9.jpg",
  "/images/people/men/m8.jpg",
  "/images/people/women/w10.jpg",
  "/images/people/men/m9.jpg",
  "/images/people/women/w11.jpg",
];

const shopAvatars = [
  "/images/people/men/m10.jpg",
  "/images/people/men/m11.jpg",
  "/images/people/women/w12.jpg",
  "/images/people/men/m12.jpg",
  "/images/people/men/m13.jpg",
  "/images/people/women/w13.jpg",
  "/images/people/men/m14.jpg",
  "/images/people/women/w14.jpg",
  "/images/people/men/m15.jpg",
  "/images/people/women/w15.jpg",
];

const makeUser = (
  index: number,
  role: User["role"],
  fullName: string,
  email: string,
  phone: string,
  avatar: string,
  id: string,
  password: string,
  business?: Omit<BusinessProfile, "ownerName">,
): User => ({
  id,
  fullName,
  email,
  phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`,
  passwordHash: hashPassword(password),
  role,
  avatar,
  createdAt,
  notificationPreferences: { ...defaultPreferences },
  ...(business ? { businessProfile: { ...business, ownerName: fullName } } : {}),
});

export const customerUsers: User[] = customerNames.map((name, index) =>
  makeUser(
    index,
    "customer",
    name,
    customerEmails[index],
    phones[index],
    customerAvatars[index],
    index === 0 ? "usr_demo_customer" : `usr_customer_${String(index + 1).padStart(2, "0")}`,
    "Demo@123",
  ),
);

export const shopOwners: User[] = shopNames.map((name, index) =>
  makeUser(
    index,
    "shop_owner",
    name,
    shopEmails[index],
    phones[index + 20],
    shopAvatars[index],
    index === 0 ? "usr_demo_business" : `usr_shop_${String(index + 1).padStart(2, "0")}`,
    "Demo@123",
    businessDetails[index],
  ),
);

// Ensure the primary demo business includes the canonical demo shop details.
shopOwners[0] = {
  ...shopOwners[0],
  businessProfile: demoBusiness,
};

export const adminUser: User = {
  ...makeUser(0, "admin", "Sameera Zaidi", "admin@worksaathi.example", "+91 90000 24491", "/images/people/women/w16.jpg", "usr_admin_01", "Admin@123"),
  notificationPreferences: { ...defaultPreferences, promotions: true },
};

export const users: User[] = [...customerUsers, ...shopOwners, adminUser];

export const passwords: Record<string, string> = {
  [customerUsers[0].id]: "Demo@123",
  [shopOwners[0].id]: "Demo@123",
  [adminUser.id]: "Admin@123",
};

export const localAreas = RAM_PUR_LOCALITIES;
