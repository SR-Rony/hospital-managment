import type { LocalizedText } from "./types";

export interface FaqItemContent {
  question: LocalizedText;
  answer: LocalizedText;
}

export const FAQ_ITEMS: FaqItemContent[] = [
  {
    question: { en: "How do I book an appointment?", bn: "আমি কীভাবে অ্যাপয়েন্টমেন্ট বুক করব?" },
    answer: {
      en: "You can call our appointment desk directly, or create a patient account to request an appointment online. Online self-service booking with live availability is being built out in a later phase.",
      bn: "আপনি সরাসরি আমাদের অ্যাপয়েন্টমেন্ট ডেস্কে কল করতে পারেন, অথবা অনলাইনে অ্যাপয়েন্টমেন্টের অনুরোধ করতে একটি পেশেন্ট অ্যাকাউন্ট তৈরি করতে পারেন।",
    },
  },
  {
    question: {
      en: "What should I bring to my first visit?",
      bn: "আমার প্রথম ভিজিটে কী নিয়ে আসা উচিত?",
    },
    answer: {
      en: "Please bring a valid photo ID, any previous medical records or referral letters, and a list of medications you're currently taking.",
      bn: "অনুগ্রহ করে একটি বৈধ ফটো আইডি, পূর্ববর্তী কোনো চিকিৎসা রেকর্ড বা রেফারেল লেটার, এবং আপনি বর্তমানে যে ওষুধগুলো সেবন করছেন তার তালিকা নিয়ে আসুন।",
    },
  },
  {
    question: { en: "Do you accept health insurance?", bn: "আপনারা কি স্বাস্থ্য বীমা গ্রহণ করেন?" },
    answer: {
      en: "We work with a number of insurance providers. Please contact our billing desk to confirm coverage for your specific plan before your visit.",
      bn: "আমরা বেশ কয়েকটি বীমা প্রদানকারীর সাথে কাজ করি। আপনার ভিজিটের আগে আপনার নির্দিষ্ট প্ল্যানের কভারেজ নিশ্চিত করতে আমাদের বিলিং ডেস্কে যোগাযোগ করুন।",
    },
  },
  {
    question: {
      en: "How can I access my lab results?",
      bn: "আমি কীভাবে আমার ল্যাব ফলাফল দেখতে পারি?",
    },
    answer: {
      en: "Verified lab results are available in your patient portal once your doctor has reviewed them. You'll also receive a notification when new results are ready.",
      bn: "আপনার ডাক্তার পর্যালোচনা করার পর যাচাইকৃত ল্যাব ফলাফল আপনার পেশেন্ট পোর্টালে পাওয়া যাবে। নতুন ফলাফল প্রস্তুত হলে আপনি একটি বিজ্ঞপ্তিও পাবেন।",
    },
  },
  {
    question: {
      en: "What are your emergency department hours?",
      bn: "আপনাদের জরুরি বিভাগের সময়সূচী কী?",
    },
    answer: {
      en: "Our emergency department is open 24 hours a day, every day of the year.",
      bn: "আমাদের জরুরি বিভাগ বছরের প্রতিদিন ২৪ ঘণ্টা খোলা থাকে।",
    },
  },
];
