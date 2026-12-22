import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Link } from "@/i18n/navigation";
import { DOCTORS } from "@/lib/content/doctors";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("doctors");
  return { title: t("title"), description: t("description") };
}

export default async function DoctorsPage() {
  const t = await getTranslations("doctors");
  const locale = (await getLocale()) as AppLocale;

  return (
    <div>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {DOCTORS.map((doctor) => (
          <Link key={doctor.slug} href={`/doctors/${doctor.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-card">
              <CardContent className="flex items-center gap-4 p-6">
                <Avatar className="size-14">
                  <AvatarFallback className="text-base">{doctor.initials}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <p className="font-medium">{localize(doctor.name, locale)}</p>
                  <Badge variant="secondary">{localize(doctor.specialty, locale)}</Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
