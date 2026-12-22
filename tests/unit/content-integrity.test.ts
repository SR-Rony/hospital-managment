import { describe, it, expect } from "vitest";
import { DEPARTMENTS } from "@/lib/content/departments";
import { DOCTORS } from "@/lib/content/doctors";
import { BLOG_POSTS } from "@/lib/content/blog";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { localize } from "@/lib/content/types";

function hasUniqueSlugs(items: { slug: string }[]): boolean {
  const slugs = items.map((i) => i.slug);
  return new Set(slugs).size === slugs.length;
}

describe("content layer integrity", () => {
  it("has unique department slugs", () => {
    expect(hasUniqueSlugs(DEPARTMENTS)).toBe(true);
  });

  it("has unique doctor slugs", () => {
    expect(hasUniqueSlugs(DOCTORS)).toBe(true);
  });

  it("has unique blog post slugs", () => {
    expect(hasUniqueSlugs(BLOG_POSTS)).toBe(true);
  });

  it("every doctor references a department that actually exists", () => {
    const departmentSlugs = new Set(DEPARTMENTS.map((d) => d.slug));
    for (const doctor of DOCTORS) {
      expect(
        departmentSlugs.has(doctor.departmentSlug),
        `Doctor "${doctor.slug}" references unknown department "${doctor.departmentSlug}"`,
      ).toBe(true);
    }
  });

  it("every department, doctor, and blog post has both en and bn text for every localized field", () => {
    const checkLocalized = <T extends object>(obj: T, path: string) => {
      for (const [key, value] of Object.entries(obj)) {
        if (value && typeof value === "object" && "en" in value && "bn" in value) {
          const v = value as { en: string; bn: string };
          expect(v.en.length, `${path}.${key}.en should not be empty`).toBeGreaterThan(0);
          expect(v.bn.length, `${path}.${key}.bn should not be empty`).toBeGreaterThan(0);
        }
      }
    };

    DEPARTMENTS.forEach((d) => checkLocalized(d, `department:${d.slug}`));
    DOCTORS.forEach((d) => checkLocalized(d, `doctor:${d.slug}`));
    BLOG_POSTS.forEach((p) => checkLocalized(p, `blogPost:${p.slug}`));
    FAQ_ITEMS.forEach((f, i) => checkLocalized(f, `faq:${i}`));
  });

  it("every blog post has a valid, parseable publishedAt date", () => {
    for (const post of BLOG_POSTS) {
      expect(
        Number.isNaN(new Date(post.publishedAt).getTime()),
        `${post.slug} has an invalid date`,
      ).toBe(false);
    }
  });
});

describe("localize()", () => {
  it("returns the requested locale's text", () => {
    const text = { en: "Hello", bn: "হ্যালো" };
    expect(localize(text, "en")).toBe("Hello");
    expect(localize(text, "bn")).toBe("হ্যালো");
  });
});
