import type { LocalizedText } from "./types";

export interface ServiceContent {
  slug: string;
  icon: "flask-conical" | "scan-line" | "pill" | "activity" | "bed-double" | "ambulance";
  name: LocalizedText;
  summary: LocalizedText;
}

export const SERVICES: ServiceContent[] = [
  {
    slug: "laboratory-diagnostics",
    icon: "flask-conical",
    name: { en: "Laboratory Diagnostics", bn: "ল্যাবরেটরি ডায়াগনস্টিক্স" },
    summary: {
      en: "Full-panel lab testing with fast, verified results.",
      bn: "দ্রুত ও যাচাইকৃত ফলাফল সহ পূর্ণাঙ্গ ল্যাব পরীক্ষা।",
    },
  },
  {
    slug: "radiology-imaging",
    icon: "scan-line",
    name: { en: "Radiology & Imaging", bn: "রেডিওলজি ও ইমেজিং" },
    summary: {
      en: "X-ray, CT, MRI, and ultrasound imaging services.",
      bn: "এক্স-রে, সিটি, এমআরআই ও আল্ট্রাসাউন্ড ইমেজিং সেবা।",
    },
  },
  {
    slug: "pharmacy",
    icon: "pill",
    name: { en: "In-house Pharmacy", bn: "নিজস্ব ফার্মেসি" },
    summary: {
      en: "Prescription dispensing with tracked inventory and batch expiry.",
      bn: "ট্র্যাক করা মজুদ ও মেয়াদ সহ প্রেসক্রিপশন সরবরাহ।",
    },
  },
  {
    slug: "emergency-care",
    icon: "activity",
    name: { en: "24/7 Emergency Care", bn: "২৪/৭ জরুরি সেবা" },
    summary: {
      en: "Round-the-clock emergency department with rapid triage.",
      bn: "দ্রুত ট্রায়াজ সহ চব্বিশ ঘণ্টা জরুরি বিভাগ।",
    },
  },
  {
    slug: "inpatient-admissions",
    icon: "bed-double",
    name: { en: "Inpatient Admissions", bn: "ইনপেশেন্ট ভর্তি" },
    summary: {
      en: "Ward, room, and bed management for admitted patients.",
      bn: "ভর্তিকৃত রোগীদের জন্য ওয়ার্ড, রুম ও বেড ব্যবস্থাপনা।",
    },
  },
  {
    slug: "ambulance-service",
    icon: "ambulance",
    name: { en: "Ambulance Service", bn: "অ্যাম্বুলেন্স সেবা" },
    summary: {
      en: "Emergency transport coordinated with our care teams.",
      bn: "আমাদের কেয়ার টিমের সাথে সমন্বিত জরুরি পরিবহন।",
    },
  },
];
