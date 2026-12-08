import type { Professional } from "@/types";
import { RAM_PUR_LOCALITIES } from "@/constants";

const categories = [
  "cat_plumbing",
  "cat_electrical",
  "cat_cleaning",
  "cat_appliance",
  "cat_carpentry",
  "cat_painting",
  "cat_pest",
  "cat_maintenance",
  "cat_installation",
];

const skillsByCategory: Record<string, string[]> = {
  cat_plumbing: ["Leak detection", "Tap & mixer fitting", "Toilet repair", "Pipeline work", "Water tank setup"],
  cat_electrical: ["Fan & light fitting", "Switchboard repair", "Wiring safety", "MCB & inverter", "Fault detection"],
  cat_cleaning: ["Deep cleaning", "Kitchen degreasing", "Sofa shampooing", "Bathroom sanitisation", "Floor scrubbing"],
  cat_appliance: ["AC service & repair", "Refrigerator repair", "Washing machine repair", "Geyser repair", "Small appliances"],
  cat_carpentry: ["Door repair", "Furniture assembly", "Wardrobe fitting", "Locks & hardware", "Wood polish"],
  cat_painting: ["Interior painting", "Texture finish", "Wall putty", "Waterproofing", "Spray painting"],
  cat_pest: ["General pest control", "Cockroach gel", "Termite treatment", "Rodent control", "Sanitisation"],
  cat_maintenance: ["Handyman repairs", "Wall mounting", "Tile work", "Silicone sealing", "Home inspection"],
  cat_installation: ["TV mounting", "AC installation", "Geyser fitting", "Chimney setup", "Appliance setup"],
};

const names = [
  "Arif Mansoori", "Sunil Kumar", "Rashid Ali", "Dinesh Prajapati", "Imtiaz Hussain",
  "Ravi Shankar", "Mohd Naseem", "Pankaj Kumar", "Sajid Ansari", "Harish Chandra",
  "Firoz Khan", "Ajay Pal", "Shakeel Ahmad", "Manoj Verma", "Nadeem Qureshi",
  "Ramesh Yadav", "Salim Sheikh", "Vijay Kumar", "Anees Ahmad", "Sanjay Gangwar",
  "Zubair Khan", "Pramod Saini", "Irfan Ali", "Kuldeep Singh", "Javed Akhtar",
  "Ashok Kumar", "Naushad Ali", "Brijesh Sharma", "Faheem Raza", "Suresh Pal",
  "Danish Ansari", "Om Prakash", "Shahid Hussain", "Mahesh Chandra", "Tariq Aziz",
  "Anil Kashyap", "Wasim Ahmad", "Rajkumar Singh", "Naveen Kumar", "Yusuf Ali",
];

const phones = [
  "9311001121", "9311001122", "9311001123", "9311001124", "9311001125",
  "9311001126", "9311001127", "9311001128", "9311001129", "9311001130",
  "9311001131", "9311001132", "9311001133", "9311001134", "9311001135",
  "9311001136", "9311001137", "9311001138", "9311001139", "9311001140",
];

export const professionals: Professional[] = names.map((name, index) => {
  const categoryId = categories[index % categories.length];
  const skills = skillsByCategory[categoryId];
  const locality = RAM_PUR_LOCALITIES[index % RAM_PUR_LOCALITIES.length];
  return {
    id: `pro_${String(index + 1).padStart(3, "0")}`,
    name,
    avatar: `/images/people/men/m${(index % 40) + 1}.jpg`,
    categoryId,
    skills: [skills[index % skills.length], skills[(index + 1) % skills.length], skills[(index + 2) % skills.length]],
    locality,
    languages: index % 3 === 0 ? ["Hindi", "English"] : index % 3 === 1 ? ["Hindi", "Urdu"] : ["Hindi"],
    experienceYears: 3 + ((index * 3) % 12),
    completedJobs: 84 + ((index * 53) % 820),
    rating: Number((4.5 + ((index * 3) % 5) / 10).toFixed(1)),
    reviewCount: 28 + ((index * 17) % 230),
    available: index % 7 !== 0,
    verified: true,
    phone: `+91 ${phones[index % phones.length].slice(0, 5)} ${phones[index % phones.length].slice(5)}`,
    bio: `${name} is a ${skills[0].toLowerCase()} specialist serving ${locality}, Rampur. Known for punctual visits and neat workmanship, ${name.split(" ")[0]} has completed hundreds of local jobs with a focus on honest, transparent service.`,
  } satisfies Professional;
});
