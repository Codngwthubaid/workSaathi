import type { Worker, WorkerAvailability } from "@/types";
import { RAM_PUR_LOCALITIES, WORKER_CATEGORIES } from "@/constants";

type WorkerSeed = [
  name: string,
  category: string,
  locality: string,
  experience: number,
  wage: number,
  wageUnit: Worker["wageUnit"],
  availability: WorkerAvailability,
  skills: string[],
  workTypes: string[],
];

const seeds: WorkerSeed[] = [
  ["Mohd Sameer", "Shop Helper", "Ganj", 3, 450, "day", "Available", ["Shop upkeep", "Customer assistance", "Stock arrangement"], ["Full-day", "Monthly", "Temporary"]],
  ["Kajal Verma", "Sales Assistant", "Civil Lines", 2, 550, "day", "Available", ["Retail sales", "Billing support", "Product display"], ["Full-time", "Part-time", "Monthly"]],
  ["Arman Khan", "Cashier", "Chowk", 4, 700, "day", "Busy", ["Cash handling", "UPI billing", "Daily accounts"], ["Full-time", "Monthly"]],
  ["Nazia Bano", "Receptionist", "Meston Ganj", 3, 9000, "month", "Available", ["Front desk", "Appointment handling", "Basic computer work"], ["Full-time", "Part-time"]],
  ["Sonu Yadav", "Delivery Assistant", "Nala Par", 2, 450, "day", "Available", ["Local delivery", "Route knowledge", "Customer handling"], ["Full-day", "Hourly", "Temporary"]],
  ["Rehan Ali", "Storekeeper", "Shahabad Gate", 5, 12000, "month", "Available", ["Stock records", "Store organisation", "Inventory checks"], ["Full-time", "Monthly"]],
  ["Pooja Saini", "Packing Assistant", "Jwala Nagar", 1, 350, "day", "Available", ["Order packing", "Label checking", "Quality checks"], ["Half-day", "Full-day", "Temporary"]],
  ["Imran Sheikh", "Inventory Assistant", "Topkhana", 3, 9000, "month", "Busy", ["Stock counting", "Entry validation", "Shelf mapping"], ["Full-time", "Monthly"]],
  ["Vikas Kumar", "Computer Operator", "Civil Lines", 4, 13000, "month", "Available", ["MS Office", "Data entry", "Printing & scanning"], ["Full-time", "Monthly"]],
  ["Shalini Gupta", "Data Entry Operator", "Krishna Nagar", 2, 800, "day", "Available", ["Typing speed", "Excel", "Record verification"], ["Part-time", "Hourly"]],
  ["Abrar Ahmad", "Office Assistant", "Panwaria", 2, 9000, "month", "Available", ["File management", "Errands", "Basic correspondence"], ["Full-time", "Monthly"]],
  ["Rukhsar Jahan", "Restaurant Helper", "Chowk", 2, 400, "day", "Available", ["Table service", "Order taking", "Cleanliness"], ["Full-day", "Temporary"]],
  ["Ankit Pal", "Kitchen Assistant", "Meston Ganj", 3, 500, "day", "Available", ["Food prep", "Utensil handling", "Kitchen hygiene"], ["Full-day", "Monthly"]],
  ["Mamta Devi", "Cleaning Staff", "Ganj", 6, 450, "day", "Available", ["Housekeeping", "Floor care", "Bathroom cleaning"], ["Part-time", "Full-day", "Monthly"]],
  ["Randhir Singh", "Security Guard", "Shahabad Gate", 8, 15000, "month", "Available", ["Gate duty", "Visitor logging", "Night surveillance"], ["Full-time", "Monthly"]],
  ["Sartaj Khan", "Warehouse Helper", "Modipur", 3, 500, "day", "Busy", ["Loading", "Stock movement", "Packing support"], ["Full-day", "Temporary"]],
  ["Nitin Sharma", "Shop Helper", "Civil Lines", 1, 350, "day", "Available", ["Shop cleanup", "Customer help", "Delivery support"], ["Hourly", "Half-day"]],
  ["Seema Bano", "Sales Assistant", "Chowk", 4, 10000, "month", "Available", ["Ladies wear sales", "Billing", "Stock display"], ["Full-time", "Monthly"]],
  ["Faisal Khan", "Cashier", "Topkhana", 2, 500, "day", "Available", ["POS billing", "Cash reconciliation", "Customer service"], ["Full-day", "Part-time"]],
  ["Anjali Saxena", "Data Entry Operator", "Civil Lines", 3, 1000, "day", "Available", ["Excel reports", "Hindi typing", "Data cleanup"], ["Part-time", "Hourly"]],
  ["Guddu Prasad", "Delivery Assistant", "Nala Par", 1, 400, "day", "Available", ["Two-wheeler delivery", "Rampur routes", "Cash collection"], ["Full-day", "Temporary"]],
  ["Tanya Kapoor", "Receptionist", "Civil Lines", 2, 8000, "month", "Busy", ["Client greeting", "Calls", "Appointment scheduling"], ["Part-time", "Monthly"]],
  ["Shakir Ali", "Storekeeper", "Ganj", 7, 14000, "month", "Available", ["Godown management", "Stock audit", "Dispatch"], ["Full-time", "Monthly"]],
  ["Preeti Yadav", "Packing Assistant", "Jwala Nagar", 2, 300, "day", "Available", ["Gift packing", "Order checks", "Labelling"], ["Half-day", "Hourly"]],
  ["Aasif Mansoori", "Inventory Assistant", "Shahabad Gate", 2, 7500, "month", "Available", ["Inventory tracking", "Barcode sorting", "Store support"], ["Full-time", "Monthly"]],
  ["Neelam Gupta", "Office Assistant", "Panwaria", 5, 11000, "month", "Available", ["Office coordination", "Vendor follow-up", "Records"], ["Full-time", "Monthly"]],
  ["Rohit Kashyap", "Computer Operator", "Modipur", 3, 11000, "month", "Available", ["Data entry", "Invoice generation", "Tally basics"], ["Full-time", "Part-time"]],
  ["Heena Ansari", "Restaurant Helper", "Chowk", 1, 350, "day", "Available", ["Service support", "Menu assistance", "Dining cleanup"], ["Part-time", "Hourly"]],
  ["Ajmal Khan", "Kitchen Assistant", "Topkhana", 4, 550, "day", "Busy", ["Prep cooking", "Inventory handling", "Hygiene"], ["Full-day", "Monthly"]],
  ["Sarita Devi", "Cleaning Staff", "Krishna Nagar", 4, 9000, "month", "Available", ["Office cleaning", "Deep cleaning", "Waste sorting"], ["Full-time", "Part-time"]],
  ["Jagdish Singh", "Security Guard", "Civil Lines", 10, 16000, "month", "Available", ["Premises security", "CCTV monitoring", "Emergency handling"], ["Full-time", "Monthly"]],
  ["Mukesh Yadav", "Warehouse Helper", "Nala Par", 2, 450, "day", "Available", ["Warehouse loading", "Sticker work", "Dispatch prep"], ["Full-day", "Temporary"]],
  ["Sana Qureshi", "Shop Helper", "Meston Ganj", 2, 7500, "month", "Available", ["Boutique support", "Customer assistance", "Display setup"], ["Part-time", "Monthly"]],
  ["Ajay Gangwar", "Sales Assistant", "Modipur", 3, 9500, "month", "Available", ["Shop sales", "Local promotions", "Billing help"], ["Full-time", "Monthly"]],
];

const categorySkills: Record<string, string[]> = {
  "Shop Helper": ["Shop upkeep", "Customer assistance", "Stock arrangement"],
  "Sales Assistant": ["Retail sales", "Billing support", "Customer care"],
  Cashier: ["Cash handling", "UPI billing", "Daily accounts"],
  Storekeeper: ["Stock records", "Store organisation", "Dispatch"],
  "Packing Assistant": ["Order packing", "Quality checks", "Labelling"],
  "Delivery Assistant": ["Local delivery", "Customer handling", "Route planning"],
  "Inventory Assistant": ["Stock tracking", "Data entry", "Shelf mapping"],
  "Office Assistant": ["Office coordination", "Errands", "Record keeping"],
  "Computer Operator": ["MS Office", "Data entry", "Printing"],
  "Data Entry Operator": ["Excel", "Typing speed", "Record verification"],
  Receptionist: ["Front desk", "Calls", "Appointment handling"],
  "Restaurant Helper": ["Table service", "Order taking", "Dining cleanup"],
  "Kitchen Assistant": ["Food prep", "Hygiene", "Utensil handling"],
  "Cleaning Staff": ["Housekeeping", "Floor care", "Sanitisation"],
  "Security Guard": ["Visitor logging", "Surveillance", "Emergency handling"],
  "Warehouse Helper": ["Loading", "Stock movement", "Dispatch support"],
};

const femaleWorkerNames = new Set([
  "Kajal Verma",
  "Nazia Bano",
  "Pooja Saini",
  "Shalini Gupta",
  "Rukhsar Jahan",
  "Mamta Devi",
  "Seema Bano",
  "Anjali Saxena",
  "Tanya Kapoor",
  "Preeti Yadav",
  "Neelam Gupta",
  "Heena Ansari",
  "Sarita Devi",
  "Sana Qureshi",
]);

let maleWorkerIndex = 0;
let femaleWorkerIndex = 0;

export const workers: Worker[] = seeds.map((seed, index) => {
  const [fullName, category, locality, experience, wage, wageUnit, availability, skills, workTypes] = seed;
  const isFemale = femaleWorkerNames.has(fullName);
  const avatar = isFemale
    ? `/images/people/women/w${(femaleWorkerIndex++ % 30) + 1}.jpg`
    : `/images/people/men/m${(maleWorkerIndex++ % 40) + 1}.jpg`;
  return {
    id: `wrk_${String(index + 1).padStart(3, "0")}`,
    fullName,
    avatar,
    category,
    skills: Array.from(new Set([...skills, ...categorySkills[category]])).slice(0, 4),
    locality,
    languages: index % 4 === 0 ? ["Hindi", "English"] : index % 4 === 1 ? ["Hindi", "Urdu"] : ["Hindi"],
    experienceYears: experience,
    availability,
    preferredWorkTypes: workTypes,
    expectedWage: wage,
    wageUnit,
    rating: Number((4.3 + ((index * 3) % 7) / 10).toFixed(1)),
    reviewCount: 12 + ((index * 13) % 96),
    bio: `${fullName} is a reliable ${category.toLowerCase()} based in ${locality}, Rampur, with ${experience}+ year${experience === 1 ? "" : "s"} of local experience. ${fullName.split(" ")[0]} is known for punctuality, polite customer handling and a dependable work ethic.`,
    verified: true,
    phone: `+91 9${String(700000000 + index * 13791).padStart(9, "0")}`,
  } satisfies Worker;
});

export const workerCategoryCount = WORKER_CATEGORIES.map((category) => ({
  category,
  count: workers.filter((worker) => worker.category === category).length,
})).filter((entry) => entry.count > 0);

export const workerLocalities = RAM_PUR_LOCALITIES;
