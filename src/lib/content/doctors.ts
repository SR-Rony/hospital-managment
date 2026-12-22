import type { LocalizedText } from "./types";

export interface DoctorContent {
  slug: string;
  initials: string;
  name: LocalizedText;
  departmentSlug: string;
  specialty: LocalizedText;
  bio: LocalizedText;
  yearsExperience: number;
}

// Synthetic demo data only — a real doctor directory backed by the
// Doctor/User models ships in Phase 8.
export const DOCTORS: DoctorContent[] = [
  {
    slug: "ayesha-rahman",
    initials: "AR",
    name: { en: "Dr. Ayesha Rahman", bn: "ডা. আয়েশা রহমান" },
    departmentSlug: "cardiology",
    specialty: { en: "Cardiology", bn: "কার্ডিওলজি" },
    bio: {
      en: "Dr. Rahman specializes in interventional cardiology with a focus on preventive heart health and long-term patient care.",
      bn: "ডা. রহমান ইন্টারভেনশনাল কার্ডিওলজিতে বিশেষজ্ঞ, প্রতিরোধমূলক হৃদস্বাস্থ্য ও দীর্ঘমেয়াদী রোগী পরিচর্যার উপর বিশেষ মনোযোগ সহ।",
    },
    yearsExperience: 14,
  },
  {
    slug: "farhan-kabir",
    initials: "FK",
    name: { en: "Dr. Farhan Kabir", bn: "ডা. ফরহান কবির" },
    departmentSlug: "neurology",
    specialty: { en: "Neurology", bn: "নিউরোলজি" },
    bio: {
      en: "Dr. Kabir treats a wide range of neurological conditions, with particular expertise in stroke care and epilepsy management.",
      bn: "ডা. কবির বিস্তৃত পরিসরের স্নায়বিক সমস্যার চিকিৎসা করেন, স্ট্রোক কেয়ার ও মৃগীরোগ ব্যবস্থাপনায় বিশেষ দক্ষতা সহ।",
    },
    yearsExperience: 11,
  },
  {
    slug: "nusrat-jahan",
    initials: "NJ",
    name: { en: "Dr. Nusrat Jahan", bn: "ডা. নুসরাত জাহান" },
    departmentSlug: "pediatrics",
    specialty: { en: "Pediatrics", bn: "পেডিয়াট্রিক্স" },
    bio: {
      en: "Dr. Jahan is dedicated to child health from infancy through adolescence, with a gentle, family-centered approach.",
      bn: "ডা. জাহান শৈশব থেকে কৈশোর পর্যন্ত শিশুস্বাস্থ্যে নিবেদিত, একটি কোমল, পরিবার-কেন্দ্রিক পদ্ধতিতে।",
    },
    yearsExperience: 9,
  },
  {
    slug: "imran-chowdhury",
    initials: "IC",
    name: { en: "Dr. Imran Chowdhury", bn: "ডা. ইমরান চৌধুরী" },
    departmentSlug: "orthopedics",
    specialty: { en: "Orthopedics", bn: "অর্থোপেডিক্স" },
    bio: {
      en: "Dr. Chowdhury focuses on joint replacement and sports medicine, helping patients regain mobility and confidence.",
      bn: "ডা. চৌধুরী জয়েন্ট প্রতিস্থাপন ও স্পোর্টস মেডিসিনে মনোযোগ দেন, রোগীদের চলাফেরার ক্ষমতা ও আত্মবিশ্বাস ফিরে পেতে সাহায্য করেন।",
    },
    yearsExperience: 16,
  },
  {
    slug: "shirin-akter",
    initials: "SA",
    name: { en: "Dr. Shirin Akter", bn: "ডা. শিরিন আক্তার" },
    departmentSlug: "ophthalmology",
    specialty: { en: "Ophthalmology", bn: "চক্ষুবিজ্ঞান" },
    bio: {
      en: "Dr. Akter specializes in cataract and glaucoma treatment, using the latest diagnostic technology.",
      bn: "ডা. আক্তার ছানি ও গ্লুকোমা চিকিৎসায় বিশেষজ্ঞ, সর্বশেষ ডায়াগনস্টিক প্রযুক্তি ব্যবহার করে।",
    },
    yearsExperience: 8,
  },
  {
    slug: "tanvir-hasan",
    initials: "TH",
    name: { en: "Dr. Tanvir Hasan", bn: "ডা. তানভীর হাসান" },
    departmentSlug: "internal-medicine",
    specialty: { en: "Internal Medicine", bn: "ইন্টারনাল মেডিসিন" },
    bio: {
      en: "Dr. Hasan provides comprehensive adult primary care, with a focus on chronic disease management and preventive health.",
      bn: "ডা. হাসান দীর্ঘস্থায়ী রোগ ব্যবস্থাপনা ও প্রতিরোধমূলক স্বাস্থ্যের উপর মনোযোগ সহ প্রাপ্তবয়স্কদের পূর্ণাঙ্গ প্রাথমিক সেবা প্রদান করেন।",
    },
    yearsExperience: 12,
  },
];

export function getDoctorBySlug(slug: string): DoctorContent | undefined {
  return DOCTORS.find((d) => d.slug === slug);
}

export function getDoctorsByDepartment(departmentSlug: string): DoctorContent[] {
  return DOCTORS.filter((d) => d.departmentSlug === departmentSlug);
}
