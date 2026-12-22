import * as React from "react";
import {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  Eye,
  Stethoscope,
  Syringe,
  Ear,
  FlaskConical,
  ScanLine,
  Pill,
  Activity,
  BedDouble,
  Ambulance,
  type LucideIcon,
} from "lucide-react";

/**
 * Content data (src/lib/content/) stores icons as plain string keys, not
 * live component references — the way a real CMS would return an icon
 * name, not a function. This map resolves the key to the actual Lucide
 * component at render time, inside whichever Server Component needs it.
 */
export const ICON_MAP: Record<string, LucideIcon> = {
  "heart-pulse": HeartPulse,
  brain: Brain,
  bone: Bone,
  baby: Baby,
  eye: Eye,
  stethoscope: Stethoscope,
  syringe: Syringe,
  ear: Ear,
  "flask-conical": FlaskConical,
  "scan-line": ScanLine,
  pill: Pill,
  activity: Activity,
  "bed-double": BedDouble,
  ambulance: Ambulance,
};

export function resolveIcon(key: string): LucideIcon {
  return ICON_MAP[key] ?? Stethoscope;
}

/**
 * Renders a content-layer icon key as a component. Prefer this over
 * capturing `resolveIcon(key)` in a local `const Icon = ...` variable and
 * rendering `<Icon />` inline — assigning a resolved component reference
 * to a capitalized local inside a component's render body trips React's
 * static-components check (it can't distinguish "stable lookup from a
 * fixed module-level map" from "a new component created every render"),
 * even though `resolveIcon` always returns one of a fixed set of
 * module-level components. Defining the render here, once, at module
 * scope avoids that ambiguity entirely rather than suppressing the lint
 * rule per call site.
 */
export function ContentIcon({ icon, className }: { icon: string; className?: string }) {
  return React.createElement(resolveIcon(icon), { className });
}
