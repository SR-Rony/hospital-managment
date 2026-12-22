"use client";

import { usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { PORTAL_CONFIG, type PortalKey } from "@/config/portal-nav";

export function PortalSidebar({ portalKey }: { portalKey: PortalKey }) {
  const pathname = usePathname();
  const config = PORTAL_CONFIG[portalKey];

  return (
    <nav
      aria-label={`${config.label} navigation`}
      className="hidden w-64 shrink-0 border-r border-border bg-card/50 lg:block"
    >
      <div className="flex h-full flex-col gap-1 p-4">
        {config.navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground",
                active && "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
