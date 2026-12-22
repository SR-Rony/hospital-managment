import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PulseDivider } from "@/components/shared/pulse-divider";
import { DEPARTMENTS } from "@/lib/content/departments";
import { SERVICES } from "@/lib/content/services";
import { ContentIcon } from "@/lib/content/icon-map";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";
import { Activity, ArrowRight, PhoneCall } from "lucide-react";

export default function HomePage() {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");
  const locale = useLocale() as AppLocale;

  // Homepage highlights a curated subset (6 departments, 4 services) of
  // the full content layer — see src/lib/content/ — rather than
  // duplicating the data.
  const featuredDepartments = DEPARTMENTS.slice(0, 6);
  const featuredServices = SERVICES.slice(0, 4);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Hospital",
            name: tCommon("appName"),
            description: t("heroSubtitle"),
            address: {
              "@type": "PostalAddress",
              addressLocality: "Dhaka",
              addressCountry: "BD",
            },
            telephone: "+880 1XXX-XXXXXX",
          }),
        }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-secondary/60 to-background">
        <div className="container grid gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="flex flex-col justify-center gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
              <Activity className="size-3.5" />
              {t("heroEyebrow")}
            </span>
            <h1 className="text-balance font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              {t("heroTitle")}
            </h1>
            <p className="max-w-xl text-balance text-lg text-muted-foreground">
              {t("heroSubtitle")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/appointments">
                  {t("heroCtaPrimary")}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/departments">{t("heroCtaSecondary")}</Link>
              </Button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <Card className="w-full max-w-sm border-border/70 shadow-card">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Facility snapshot
                </CardTitle>
                <span className="flex size-8 items-center justify-center rounded-full bg-clinical/10 text-clinical">
                  <Activity className="size-4" />
                </span>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-5">
                <Stat value="120k+" label={t("statsPatients")} />
                <Stat value="85+" label={t("statsDoctors")} />
                <Stat value="12" label={t("statsDepartments")} />
                <Stat value="250" label={t("statsBeds")} />
              </CardContent>
            </Card>
          </div>
        </div>
        <PulseDivider className="text-primary/20" />
      </section>

      {/* Departments */}
      <section className="container py-16">
        <div className="mb-10 flex flex-col gap-2">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            {t("departmentsTitle")}
          </h2>
          <p className="text-muted-foreground">{t("departmentsSubtitle")}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredDepartments.map((department) => (
            <Link key={department.slug} href={`/departments/${department.slug}`}>
              <Card className="group h-full transition-shadow hover:shadow-card">
                <CardContent className="flex items-center gap-4 p-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <ContentIcon icon={department.icon} className="size-5" />
                  </span>
                  <div>
                    <p className="font-medium">{localize(department.name, locale)}</p>
                    <span className="text-sm text-muted-foreground transition-colors group-hover:text-primary">
                      {tCommon("learnMore")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="bg-secondary/30 py-16">
        <div className="container">
          <div className="mb-10 flex flex-col gap-2">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              {t("servicesTitle")}
            </h2>
            <p className="text-muted-foreground">{t("servicesSubtitle")}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredServices.map((service) => (
              <Card key={service.slug} className="text-center">
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <span className="flex size-12 items-center justify-center rounded-full bg-clinical/10 text-clinical">
                    <ContentIcon icon={service.icon} className="size-6" />
                  </span>
                  <p className="font-medium">{localize(service.name, locale)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-16">
        <Card className="overflow-hidden border-none bg-primary text-primary-foreground">
          <CardContent className="flex flex-col items-start gap-4 p-10 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">{t("ctaTitle")}</h2>
              <p className="max-w-md text-primary-foreground/80">{t("ctaSubtitle")}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild variant="accent" size="lg">
                <Link href="/appointments">{t("heroCtaPrimary")}</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link href="/contact">
                  <PhoneCall className="size-4" />
                  {tCommon("contactUs")}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
        <p className="mt-4 text-center text-sm text-muted-foreground">{t("emergencyNotice")}</p>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl font-semibold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
