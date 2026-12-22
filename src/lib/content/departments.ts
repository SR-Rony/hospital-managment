import type { LocalizedText } from "./types";

export interface DepartmentContent {
  slug: string;
  icon: "heart-pulse" | "brain" | "bone" | "baby" | "eye" | "stethoscope" | "syringe" | "ear";
  name: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
}

export const DEPARTMENTS: DepartmentContent[] = [
  {
    slug: "cardiology",
    icon: "heart-pulse",
    name: { en: "Cardiology", bn: "কার্ডিওলজি" },
    summary: {
      en: "Comprehensive heart care, from diagnostics to interventional cardiology.",
      bn: "রোগ নির্ণয় থেকে ইন্টারভেনশনাল কার্ডিওলজি পর্যন্ত পূর্ণাঙ্গ হৃদরোগ সেবা।",
    },
    description: {
      en: "Our cardiology team provides comprehensive diagnosis and treatment for heart and vascular conditions, including ECG, echocardiography, stress testing, and interventional procedures. We work closely with emergency and internal medicine to coordinate care for patients with complex cardiac needs.",
      bn: "আমাদের কার্ডিওলজি টিম হৃদরোগ ও রক্তনালীর সমস্যার পূর্ণাঙ্গ নির্ণয় ও চিকিৎসা প্রদান করে, যার মধ্যে রয়েছে ইসিজি, ইকোকার্ডিওগ্রাফি, স্ট্রেস টেস্ট এবং ইন্টারভেনশনাল পদ্ধতি। জটিল হৃদরোগ সমস্যার রোগীদের যত্নের সমন্বয়ে আমরা জরুরি ও ইন্টারনাল মেডিসিন বিভাগের সাথে ঘনিষ্ঠভাবে কাজ করি।",
    },
  },
  {
    slug: "neurology",
    icon: "brain",
    name: { en: "Neurology", bn: "নিউরোলজি" },
    summary: {
      en: "Care for conditions affecting the brain, spine, and nervous system.",
      bn: "মস্তিষ্ক, মেরুদণ্ড ও স্নায়ুতন্ত্রের সমস্যার চিকিৎসা।",
    },
    description: {
      en: "Our neurology department diagnoses and manages conditions of the brain, spine, and peripheral nerves — from headaches and epilepsy to stroke and movement disorders — supported by on-site imaging and diagnostics.",
      bn: "আমাদের নিউরোলজি বিভাগ মস্তিষ্ক, মেরুদণ্ড ও পেরিফেরাল স্নায়ুর সমস্যা নির্ণয় ও ব্যবস্থাপনা করে — মাথাব্যথা ও মৃগীরোগ থেকে শুরু করে স্ট্রোক ও মুভমেন্ট ডিসঅর্ডার পর্যন্ত — যা অন-সাইট ইমেজিং ও ডায়াগনস্টিক দ্বারা সমর্থিত।",
    },
  },
  {
    slug: "orthopedics",
    icon: "bone",
    name: { en: "Orthopedics", bn: "অর্থোপেডিক্স" },
    summary: {
      en: "Bone, joint, and musculoskeletal care, including sports injuries.",
      bn: "হাড়, জয়েন্ট ও পেশীবহুল সমস্যার চিকিৎসা, খেলাধুলার আঘাত সহ।",
    },
    description: {
      en: "From fractures and joint replacement to sports injuries and chronic back pain, our orthopedic team combines surgical and non-surgical treatment plans tailored to each patient's mobility goals.",
      bn: "ফ্র্যাকচার ও জয়েন্ট প্রতিস্থাপন থেকে শুরু করে খেলাধুলার আঘাত ও দীর্ঘস্থায়ী পিঠের ব্যথা পর্যন্ত, আমাদের অর্থোপেডিক টিম প্রতিটি রোগীর চলাফেরার লক্ষ্য অনুযায়ী সার্জিক্যাল ও নন-সার্জিক্যাল চিকিৎসা পরিকল্পনা প্রদান করে।",
    },
  },
  {
    slug: "pediatrics",
    icon: "baby",
    name: { en: "Pediatrics", bn: "পেডিয়াট্রিক্স" },
    summary: {
      en: "Dedicated care for infants, children, and adolescents.",
      bn: "শিশু ও কিশোর-কিশোরীদের জন্য নিবেদিত সেবা।",
    },
    description: {
      en: "Our pediatric team provides preventive care, vaccinations, and treatment for acute and chronic conditions in infants, children, and adolescents, in a child-friendly environment designed to put young patients at ease.",
      bn: "আমাদের পেডিয়াট্রিক টিম শিশু-বান্ধব পরিবেশে শিশু ও কিশোর-কিশোরীদের জন্য প্রতিরোধমূলক সেবা, টিকাদান এবং তীব্র ও দীর্ঘস্থায়ী রোগের চিকিৎসা প্রদান করে।",
    },
  },
  {
    slug: "ophthalmology",
    icon: "eye",
    name: { en: "Ophthalmology", bn: "চক্ষুবিজ্ঞান" },
    summary: {
      en: "Eye examinations, surgery, and vision care.",
      bn: "চোখ পরীক্ষা, অস্ত্রোপচার ও দৃষ্টি সেবা।",
    },
    description: {
      en: "Comprehensive eye care including routine examinations, cataract surgery, glaucoma management, and treatment of retinal conditions, using modern diagnostic imaging.",
      bn: "নিয়মিত চোখ পরীক্ষা, ছানি অস্ত্রোপচার, গ্লুকোমা ব্যবস্থাপনা এবং রেটিনার সমস্যার চিকিৎসা সহ পূর্ণাঙ্গ চক্ষু সেবা, আধুনিক ডায়াগনস্টিক ইমেজিং ব্যবহার করে।",
    },
  },
  {
    slug: "internal-medicine",
    icon: "stethoscope",
    name: { en: "Internal Medicine", bn: "ইন্টারনাল মেডিসিন" },
    summary: {
      en: "General adult medicine and chronic condition management.",
      bn: "প্রাপ্তবয়স্কদের সাধারণ চিকিৎসা ও দীর্ঘস্থায়ী রোগ ব্যবস্থাপনা।",
    },
    description: {
      en: "Our internal medicine physicians manage a broad range of adult health concerns — from diabetes and hypertension to preventive screenings — often serving as the coordinating point for care across specialties.",
      bn: "আমাদের ইন্টারনাল মেডিসিন চিকিৎসকরা প্রাপ্তবয়স্কদের স্বাস্থ্য সংক্রান্ত বিস্তৃত পরিসরের সমস্যা ব্যবস্থাপনা করেন — ডায়াবেটিস ও উচ্চ রক্তচাপ থেকে প্রতিরোধমূলক স্ক্রিনিং পর্যন্ত।",
    },
  },
  {
    slug: "general-surgery",
    icon: "syringe",
    name: { en: "General Surgery", bn: "জেনারেল সার্জারি" },
    summary: {
      en: "A broad range of surgical procedures with modern techniques.",
      bn: "আধুনিক কৌশলে বিস্তৃত পরিসরের সার্জিক্যাল পদ্ধতি।",
    },
    description: {
      en: "Our general surgery team performs a wide range of procedures using modern, minimally invasive techniques where appropriate, supported by a dedicated pre- and post-operative care team.",
      bn: "আমাদের জেনারেল সার্জারি টিম উপযুক্ত ক্ষেত্রে আধুনিক, ন্যূনতম আক্রমণাত্মক কৌশল ব্যবহার করে বিস্তৃত পরিসরের পদ্ধতি সম্পাদন করে।",
    },
  },
  {
    slug: "ent",
    icon: "ear",
    name: { en: "ENT", bn: "ইএনটি" },
    summary: {
      en: "Ear, nose, and throat diagnosis and treatment.",
      bn: "কান, নাক ও গলার রোগ নির্ণয় ও চিকিৎসা।",
    },
    description: {
      en: "Diagnosis and treatment of ear, nose, and throat conditions, including hearing loss, sinus issues, and voice disorders, for both adult and pediatric patients.",
      bn: "প্রাপ্তবয়স্ক ও শিশু উভয় রোগীদের জন্য শ্রবণশক্তি হ্রাস, সাইনাসের সমস্যা এবং কণ্ঠস্বরের ব্যাধি সহ কান, নাক ও গলার সমস্যার নির্ণয় ও চিকিৎসা।",
    },
  },
];

export function getDepartmentBySlug(slug: string): DepartmentContent | undefined {
  return DEPARTMENTS.find((d) => d.slug === slug);
}
