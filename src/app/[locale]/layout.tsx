import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { env } from "@/config/env";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { ThemeScript } from "@/components/shared/theme-script";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { CommandMenu } from "@/components/layouts/command-menu";
import "../globals.css";

const description =
  "Prantik Hospital is a modern, full-service hospital in Dhaka, Bangladesh, offering emergency care, specialist consultations, diagnostics, and pharmacy services.";

export const metadata: Metadata = {
  metadataBase: new URL(env.APP_URL),
  title: {
    default: "Prantik Hospital",
    template: "%s | Prantik Hospital",
  },
  description,
  openGraph: {
    siteName: "Prantik Hospital",
    type: "website",
    description,
  },
  twitter: {
    card: "summary",
    description,
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const RTL_LOCALES: string[] = []; // neither en nor bn is RTL; reserved for future locales

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const dir = RTL_LOCALES.includes(locale) ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <NextIntlClientProvider>
          <ThemeProvider>
            <TooltipProvider delayDuration={200}>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
              >
                Skip to main content
              </a>
              {children}
              <Toaster />
              <CommandMenu />
            </TooltipProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
