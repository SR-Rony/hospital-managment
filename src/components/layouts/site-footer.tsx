import { useTranslations } from "next-intl";
import { ShieldPlus, Phone, MapPin, Mail } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="container grid gap-10 py-14 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ShieldPlus className="size-5" />
            </span>
            {tCommon("appName")}
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">{t("tagline")}</p>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold">{t("quickLinks")}</p>
          <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link href="/about" className="hover:text-foreground">
              {tNav("about")}
            </Link>
            <Link href="/departments" className="hover:text-foreground">
              {tNav("departments")}
            </Link>
            <Link href="/doctors" className="hover:text-foreground">
              {tNav("doctors")}
            </Link>
            <Link href="/appointments" className="hover:text-foreground">
              {tNav("appointments")}
            </Link>
          </nav>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold">{t("contact")}</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0" /> +880 1XXX-XXXXXX
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" /> care@prantikhospital.example
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="size-4 shrink-0 translate-y-0.5" /> Dhaka, Bangladesh
            </li>
          </ul>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">
            {t("emergency")}: 999
          </p>
        </div>
      </div>

      <div className="border-t border-border py-4">
        <p className="container text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {tCommon("appName")}. {t("rights")}
        </p>
      </div>
    </footer>
  );
}
