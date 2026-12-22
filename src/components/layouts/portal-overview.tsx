import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Construction } from "lucide-react";

interface PortalOverviewProps {
  portalLabel: string;
  description: string;
  upcomingPhase: string;
}

/**
 * Shared "portal foundation" overview screen. Every portal's index route
 * renders this until its dedicated phase builds out real widgets/data —
 * this keeps the Phase 1 dashboards feeling intentional rather than like
 * empty scaffolding, while being honest that the functionality isn't built
 * yet.
 */
export function PortalOverview({ portalLabel, description, upcomingPhase }: PortalOverviewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">{portalLabel} Overview</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <Alert>
        <Construction />
        <AlertTitle>Portal foundation (Phase 1)</AlertTitle>
        <AlertDescription>
          This is the navigation and layout foundation for the {portalLabel.toLowerCase()} portal.
          Real data, widgets, and workflows are implemented in {upcomingPhase}.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["Today", "This week", "Pending", "Alerts"].map((label) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl">—</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Data connects in a later phase
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
