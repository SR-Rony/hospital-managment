import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, HeartHandshake, Microscope } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about");
  return { title: t("title"), description: t("description") };
}

export default async function AboutPage() {
  const t = await getTranslations("about");

  const values = [
    { icon: HeartHandshake, title: t("value1Title"), body: t("value1Body") },
    { icon: ShieldCheck, title: t("value2Title"), body: t("value2Body") },
    { icon: Microscope, title: t("value3Title"), body: t("value3Body") },
  ];

  return (
    <div>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container grid gap-6 py-16 sm:grid-cols-3">
        {values.map(({ icon: Icon, title, body }) => (
          <Card key={title}>
            <CardContent className="space-y-3 p-6">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <p className="font-medium">{title}</p>
              <p className="text-sm text-muted-foreground">{body}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
