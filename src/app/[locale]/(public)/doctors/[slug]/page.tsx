import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DOCTORS, getDoctorBySlug } from "@/lib/content/doctors";
import { getDepartmentBySlug } from "@/lib/content/departments";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export function generateStaticParams() {
  return DOCTORS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const doctor = getDoctorBySlug(slug);
  if (!doctor) return {};

  const name = localize(doctor.name, locale as AppLocale);
  const bio = localize(doctor.bio, locale as AppLocale);

  return {
    title: name,
    description: bio,
    openGraph: { title: name, description: bio, type: "profile" },
    twitter: { card: "summary", title: name, description: bio },
    alternates: { canonical: `/doctors/${slug}` },
  };
}

export default async function DoctorDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const doctor = getDoctorBySlug(slug);
  const t = await getTranslations("doctors");
  const locale = (await getLocale()) as AppLocale;

  if (!doctor) {
    notFound();
  }

  const department = getDepartmentBySlug(doctor.departmentSlug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: localize(doctor.name, locale),
    medicalSpecialty: localize(doctor.specialty, locale),
    description: localize(doctor.bio, locale),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="border-b border-border bg-secondary/30">
        <div className="container space-y-6 py-10">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/doctors">{t("title")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{localize(doctor.name, locale)}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Avatar className="size-20">
              <AvatarFallback className="text-xl">{doctor.initials}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold sm:text-3xl">
                {localize(doctor.name, locale)}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{localize(doctor.specialty, locale)}</Badge>
                <span className="text-sm text-muted-foreground">
                  {t("yearsExperience", { years: doctor.yearsExperience })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="container grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <h2 className="font-display text-lg font-semibold">{t("about")}</h2>
          <p className="text-muted-foreground">{localize(doctor.bio, locale)}</p>
        </div>

        {department ? (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-semibold">{t("department")}</h2>
            <Button asChild variant="outline">
              <Link href={`/departments/${department.slug}`}>
                {localize(department.name, locale)}
              </Link>
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
