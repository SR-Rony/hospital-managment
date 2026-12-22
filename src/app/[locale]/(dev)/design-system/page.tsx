import type { Metadata } from "next";
import { ShowcaseClient } from "./showcase-client";

export const metadata: Metadata = { title: "Design System" };

export default function DesignSystemPage() {
  return (
    <div className="container py-12">
      <div className="mb-10 space-y-1">
        <h1 className="font-display text-3xl font-semibold">Design System</h1>
        <p className="text-muted-foreground">
          Internal QA reference for every reusable component (Phase 2). Toggle light/dark and
          English/Bangla to verify theming and layout. Not linked from any navigation.
        </p>
      </div>
      <ShowcaseClient />
    </div>
  );
}
