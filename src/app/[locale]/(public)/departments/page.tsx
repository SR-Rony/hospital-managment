import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { DEPARTMENTS } from "@/lib/content/departments";
import { ContentIcon } from "@/lib/content/icon-map";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("departments");
  return { title: t("title"), description: t("description") };
}

export default async function DepartmentsPage() {
  const t = await getTranslations("departments");
  const locale = (await getLocale()) as AppLocale;

  return (
    <div>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {DEPARTMENTS.map((department) => (
          <Link key={department.slug} href={`/departments/${department.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-card">
              <CardContent className="space-y-3 p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ContentIcon icon={department.icon} className="size-5" />
                </span>
                <p className="font-medium">{localize(department.name, locale)}</p>
                <p className="text-sm text-muted-foreground">
                  {localize(department.summary, locale)}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
