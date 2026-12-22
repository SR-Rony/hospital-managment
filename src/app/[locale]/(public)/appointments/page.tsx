import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PhoneCall, Info } from "lucide-react";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("appointments");
  return { title: t("title"), description: t("description") };
}

export default async function AppointmentsPage() {
  const t = await getTranslations("appointments");

  return (
    <div>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container grid gap-6 py-16 lg:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("requestTitle")}</CardTitle>
            <CardDescription>{t("requestDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <Info />
              <AlertTitle>{t("foundationOnly")}</AlertTitle>
              <AlertDescription>{t("foundationNote")}</AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("preferToCall")}</CardTitle>
            <CardDescription>{t("callDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full">
              <a href="tel:+8801000000000">
                <PhoneCall className="size-4" />
                +880 1XXX-XXXXXX
              </a>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/contact">{t("visitContact")}</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
