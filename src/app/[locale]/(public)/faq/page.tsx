import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { PageHeader } from "@/components/shared/page-header";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { localize } from "@/lib/content/types";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("faq");
  return { title: t("title"), description: t("description") };
}

export default async function FaqPage() {
  const t = await getTranslations("faq");
  const locale = (await getLocale()) as AppLocale;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: localize(item.question, locale),
      acceptedAnswer: { "@type": "Answer", text: localize(item.answer, locale) },
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <section className="container max-w-3xl py-16">
        <Accordion type="single" collapsible>
          {FAQ_ITEMS.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger>{localize(item.question, locale)}</AccordionTrigger>
              <AccordionContent>{localize(item.answer, locale)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
