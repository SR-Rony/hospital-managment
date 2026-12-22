import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Prantik Hospital",
    template: "%s | Prantik Hospital",
  },
  description: "A modern, secure hospital platform.",
};

/**
 * Outermost root layout. Every real request is routed (via middleware) to
 * a `/[locale]/...` path, so the actual <html>/<body> tags — which need
 * the resolved locale for `lang`/`dir` — live in
 * src/app/[locale]/layout.tsx. This root layout is an intentional
 * pass-through so there is still exactly one <html> per render tree.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
