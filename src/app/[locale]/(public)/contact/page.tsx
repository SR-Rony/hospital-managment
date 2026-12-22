import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Clock } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact");
  return { title: t("title"), description: t("description") };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");

  return (
    <div>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container grid gap-8 py-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <InfoRow icon={Phone} label={t("phone")} value="+880 1XXX-XXXXXX" />
          <InfoRow icon={Mail} label={t("email")} value="care@prantikhospital.example" />
          <InfoRow icon={MapPin} label={t("address")} value={t("addressValue")} />
          <InfoRow icon={Clock} label={t("hours")} value={t("hoursValue")} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("sendMessage")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4 sm:grid-cols-2" aria-describedby="contact-form-note">
              <div className="space-y-1.5">
                <Label htmlFor="name">{t("fullName")}</Label>
                <Input id="name" name="name" autoComplete="name" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">{t("email")}</Label>
                <Input id="email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="message">{t("message")}</Label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-subtle placeholder:text-muted-foreground focus-visible:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full sm:w-auto" disabled>
                  {t("sendButton")}
                </Button>
                <p id="contact-form-note" className="mt-2 text-xs text-muted-foreground">
                  {t("formNote")}
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
