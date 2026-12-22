import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/content/blog";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  const title = localize(post.title, locale as AppLocale);
  const excerpt = localize(post.excerpt, locale as AppLocale);

  return {
    title,
    description: excerpt,
    openGraph: {
      title,
      description: excerpt,
      type: "article",
      publishedTime: post.publishedAt,
    },
    twitter: { card: "summary", title, description: excerpt },
    alternates: { canonical: `/blog/${slug}` },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  const t = await getTranslations("blog");
  const locale = (await getLocale()) as AppLocale;

  if (!post) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: localize(post.title, locale),
    description: localize(post.excerpt, locale),
    datePublished: post.publishedAt,
    author: { "@type": "Person", name: localize(post.authorName, locale) },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="border-b border-border bg-secondary/30">
        <div className="container space-y-4 py-10">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/blog">{t("title")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{localize(post.title, locale)}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {localize(post.title, locale)}
          </h1>
          <p className="text-sm text-muted-foreground">
            {localize(post.authorName, locale)} ·{" "}
            {t("publishedOn", {
              date: new Date(post.publishedAt).toLocaleDateString(
                locale === "bn" ? "bn-BD" : "en-US",
                {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                },
              ),
            })}
          </p>
        </div>
      </div>

      <article className="container max-w-3xl py-14">
        <p className="whitespace-pre-line leading-relaxed text-foreground">
          {localize(post.body, locale)}
        </p>
      </article>
    </div>
  );
}
