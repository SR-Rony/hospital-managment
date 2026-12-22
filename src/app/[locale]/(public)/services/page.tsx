import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { SERVICES } from "@/lib/content/services";
import { ContentIcon } from "@/lib/content/icon-map";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("services");
  return { title: t("title"), description: t("description") };
}

export default async function ServicesPage() {
  const t = await getTranslations("services");
  const locale = (await getLocale()) as AppLocale;

  return (
    <div>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service) => (
          <Card key={service.slug}>
            <CardContent className="space-y-3 p-6">
              <span className="flex size-11 items-center justify-center rounded-full bg-clinical/10 text-clinical">
                <ContentIcon icon={service.icon} className="size-5" />
              </span>
              <p className="font-medium">{localize(service.name, locale)}</p>
              <p className="text-sm text-muted-foreground">{localize(service.summary, locale)}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
