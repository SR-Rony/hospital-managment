import { Link } from "@/i18n/navigation";
import { ShieldPlus } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-secondary/30 px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2 font-display text-lg font-semibold">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <ShieldPlus className="size-5" />
        </span>
        Prantik Hospital
      </Link>
      {children}
    </div>
  );
}
