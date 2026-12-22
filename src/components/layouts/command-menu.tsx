"use client";

import * as React from "react";
import { LayoutDashboard, Home, Stethoscope, Building2, PhoneCall } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useRouter } from "@/i18n/navigation";
import { PORTAL_CONFIG } from "@/config/portal-nav";

const PUBLIC_DESTINATIONS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Doctors", href: "/doctors", icon: Stethoscope },
  { label: "Departments", href: "/departments", icon: Building2 },
  { label: "Contact", href: "/contact", icon: PhoneCall },
];

/**
 * Global command palette (⌘K / Ctrl+K). Mounted once in the locale root
 * layout so it's available from any page — public site or any portal.
 * Purely a navigation convenience in Phase 2; a real global search across
 * patients/appointments/etc. is wired up once those features exist.
 */
export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search pages and portals..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Public site">
          {PUBLIC_DESTINATIONS.map((item) => (
            <CommandItem key={item.href} onSelect={() => go(item.href)}>
              <item.icon className="size-4" />
              {item.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Portals">
          {Object.values(PORTAL_CONFIG).map((portal) => (
            <CommandItem key={portal.basePath} onSelect={() => go(portal.basePath)}>
              <LayoutDashboard className="size-4" />
              {portal.label} Portal
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
