import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DEPARTMENTS, getDepartmentBySlug } from "@/lib/content/departments";
import { getDoctorsByDepartment } from "@/lib/content/doctors";
import { ContentIcon } from "@/lib/content/icon-map";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";
import { Users } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export function generateStaticParams() {
  return DEPARTMENTS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const department = getDepartmentBySlug(slug);
  if (!department) return {};

  const name = localize(department.name, locale as AppLocale);
  const summary = localize(department.summary, locale as AppLocale);

  return {
    title: name,
    description: summary,
    openGraph: { title: name, description: summary, type: "website" },
    twitter: { card: "summary", title: name, description: summary },
    alternates: { canonical: `/departments/${slug}` },
  };
}

export default async function DepartmentDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const department = getDepartmentBySlug(slug);
  const t = await getTranslations("departments");
  const locale = (await getLocale()) as AppLocale;

  if (!department) {
    notFound();
  }

  const doctors = getDoctorsByDepartment(department.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalSpecialty",
    name: localize(department.name, locale),
    description: localize(department.description, locale),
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
                  <Link href="/departments">{t("title")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{localize(department.name, locale)}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ContentIcon icon={department.icon} className="size-7" />
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {localize(department.name, locale)}
            </h1>
          </div>
        </div>
      </div>

      <section className="container grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <p className="text-muted-foreground">{localize(department.description, locale)}</p>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-lg font-semibold">{t("doctorsInDepartment")}</h2>
          {doctors.length === 0 ? (
            <EmptyState icon={Users} title={t("noDoctors")} />
          ) : (
            <div className="space-y-3">
              {doctors.map((doctor) => (
                <Link key={doctor.slug} href={`/doctors/${doctor.slug}`}>
                  <Card className="transition-shadow hover:shadow-card">
                    <CardContent className="flex items-center gap-3 p-4">
                      <Avatar>
                        <AvatarFallback>{doctor.initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{localize(doctor.name, locale)}</p>
                        <p className="text-xs text-muted-foreground">
                          {localize(doctor.specialty, locale)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
