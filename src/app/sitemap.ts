import type { MetadataRoute } from "next";
import { env } from "@/config/env";
import { routing } from "@/i18n/routing";
import { DEPARTMENTS } from "@/lib/content/departments";
import { DOCTORS } from "@/lib/content/doctors";
import { BLOG_POSTS } from "@/lib/content/blog";

const STATIC_PATHS = [
  "",
  "/about",
  "/doctors",
  "/departments",
  "/services",
  "/appointments",
  "/blog",
  "/faq",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.APP_URL;
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const path of STATIC_PATHS) {
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
      });
    }

    for (const department of DEPARTMENTS) {
      entries.push({
        url: `${base}/${locale}/departments/${department.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }

    for (const doctor of DOCTORS) {
      entries.push({
        url: `${base}/${locale}/doctors/${doctor.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }

    for (const post of BLOG_POSTS) {
      entries.push({
        url: `${base}/${locale}/blog/${post.slug}`,
        lastModified: new Date(post.publishedAt),
        changeFrequency: "yearly",
        priority: 0.5,
      });
    }
  }

  return entries;
}
