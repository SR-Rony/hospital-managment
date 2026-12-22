import type { LocalizedText } from "./types";

export interface BlogPostContent {
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  authorName: LocalizedText;
  publishedAt: string; // ISO date
}

export const BLOG_POSTS: BlogPostContent[] = [
  {
    slug: "understanding-annual-checkups",
    title: {
      en: "Why Annual Checkups Matter More Than You Think",
      bn: "বার্ষিক চেকআপ কেন আপনার ভাবনার চেয়েও গুরুত্বপূর্ণ",
    },
    excerpt: {
      en: "Regular checkups catch problems early, when they're easiest to treat. Here's what to expect.",
      bn: "নিয়মিত চেকআপ সমস্যা প্রাথমিক পর্যায়ে ধরতে সাহায্য করে, যখন তা চিকিৎসা করা সবচেয়ে সহজ। এখানে যা আশা করা যায়।",
    },
    body: {
      en: "An annual checkup is one of the simplest ways to stay ahead of health problems. During a routine visit, your doctor reviews your medical history, checks vital signs, and may recommend screenings based on your age and risk factors. Many chronic conditions — including high blood pressure, diabetes, and certain cancers — have few or no symptoms in their early stages, which is exactly when they're most treatable. Beyond the tests themselves, a yearly visit is also a chance to build a relationship with a doctor who knows your history, making it easier to have honest conversations about your health.",
      bn: "স্বাস্থ্য সমস্যার আগে থাকার সবচেয়ে সহজ উপায়গুলোর একটি হলো বার্ষিক চেকআপ। নিয়মিত ভিজিটের সময়, আপনার ডাক্তার আপনার চিকিৎসা ইতিহাস পর্যালোচনা করেন, গুরুত্বপূর্ণ লক্ষণ পরীক্ষা করেন, এবং আপনার বয়স ও ঝুঁকির কারণ অনুযায়ী স্ক্রিনিং সুপারিশ করতে পারেন। উচ্চ রক্তচাপ, ডায়াবেটিস এবং নির্দিষ্ট কিছু ক্যান্সার সহ অনেক দীর্ঘস্থায়ী রোগের প্রাথমিক পর্যায়ে সামান্য বা কোনো লক্ষণ থাকে না।",
    },
    authorName: { en: "Prantik Hospital Care Team", bn: "প্রান্তিক হাসপাতাল কেয়ার টিম" },
    publishedAt: "2026-06-15",
  },
  {
    slug: "managing-diabetes-daily-life",
    title: {
      en: "Managing Diabetes in Daily Life: Practical Tips",
      bn: "দৈনন্দিন জীবনে ডায়াবেটিস ব্যবস্থাপনা: ব্যবহারিক পরামর্শ",
    },
    excerpt: {
      en: "Small, consistent habits make the biggest difference in long-term diabetes management.",
      bn: "দীর্ঘমেয়াদী ডায়াবেটিস ব্যবস্থাপনায় ছোট, নিয়মিত অভ্যাসই সবচেয়ে বড় পার্থক্য তৈরি করে।",
    },
    body: {
      en: "Living well with diabetes is less about dramatic changes and more about consistency. Monitoring blood sugar at the times your doctor recommends, eating balanced meals at regular intervals, and staying physically active all contribute to steadier glucose levels. Sleep and stress also play a bigger role than many people realize — both can affect blood sugar even when diet and medication stay the same. If you're newly diagnosed, our internal medicine team can help you build a plan that fits your routine rather than asking you to overhaul everything at once.",
      bn: "ডায়াবেটিস নিয়ে ভালোভাবে বেঁচে থাকা নাটকীয় পরিবর্তনের চেয়ে ধারাবাহিকতার উপর বেশি নির্ভর করে। আপনার ডাক্তারের সুপারিশকৃত সময়ে রক্তে শর্করা পর্যবেক্ষণ, নিয়মিত বিরতিতে সুষম খাবার এবং শারীরিকভাবে সক্রিয় থাকা সবই স্থিতিশীল গ্লুকোজ মাত্রায় অবদান রাখে।",
    },
    authorName: { en: "Dr. Tanvir Hasan", bn: "ডা. তানভীর হাসান" },
    publishedAt: "2026-05-02",
  },
  {
    slug: "when-to-see-a-doctor-for-back-pain",
    title: { en: "When to See a Doctor for Back Pain", bn: "পিঠের ব্যথায় কখন ডাক্তার দেখাবেন" },
    excerpt: {
      en: "Most back pain resolves on its own, but a few warning signs mean it's time for an evaluation.",
      bn: "বেশিরভাগ পিঠের ব্যথা নিজে থেকেই সেরে যায়, তবে কিছু সতর্কতা লক্ষণ মানে মূল্যায়নের সময় এসেছে।",
    },
    body: {
      en: "Back pain is one of the most common reasons people miss work, and most cases improve within a few weeks with rest, gentle movement, and over-the-counter pain relief. However, certain signs warrant prompt medical attention: pain following an injury, numbness or weakness in the legs, loss of bladder or bowel control, or pain that worsens at night. Our orthopedics team evaluates persistent or severe back pain with a combination of physical examination and, when needed, imaging to identify the underlying cause and recommend an appropriate treatment path.",
      bn: "পিঠের ব্যথা মানুষের কাজ মিস করার সবচেয়ে সাধারণ কারণগুলোর একটি, এবং বেশিরভাগ ক্ষেত্রে বিশ্রাম, হালকা নড়াচড়া এবং ব্যথানাশক ওষুধে কয়েক সপ্তাহের মধ্যে উন্নতি হয়। তবে কিছু লক্ষণ দ্রুত চিকিৎসা মনোযোগের দাবি রাখে।",
    },
    authorName: { en: "Dr. Imran Chowdhury", bn: "ডা. ইমরান চৌধুরী" },
    publishedAt: "2026-03-20",
  },
];

export function getBlogPostBySlug(slug: string): BlogPostContent | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
