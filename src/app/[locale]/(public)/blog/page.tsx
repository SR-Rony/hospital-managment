import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { BLOG_POSTS } from "@/lib/content/blog";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("blog");
  return { title: t("title"), description: t("description") };
}

export default async function BlogPage() {
  const t = await getTranslations("blog");
  const locale = (await getLocale()) as AppLocale;

  const sorted = [...BLOG_POSTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return (
    <div>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">{localize(post.title, locale)}</CardTitle>
                <CardDescription>{localize(post.excerpt, locale)}</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {new Date(post.publishedAt).toLocaleDateString(
                  locale === "bn" ? "bn-BD" : "en-US",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  },
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
