import type { Metadata } from "next";
import { requireActor } from "@/lib/auth/session";
import { roleService } from "@/server/services/role.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  const actor = await requireActor();
  const permissions = await roleService.listPermissions(actor);

  const grouped = new Map<string, typeof permissions>();
  for (const p of permissions) {
    const list = grouped.get(p.resource) ?? [];
    list.push(p);
    grouped.set(p.resource, list);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Permissions</h1>
        <p className="text-muted-foreground">
          The full permission catalog. Assign permissions to roles from the Roles page.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from(grouped.entries()).map(([resource, perms]) => (
          <Card key={resource}>
            <CardHeader>
              <CardTitle className="text-base capitalize">{resource}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {perms.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <span>{p.action}</span>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {p.key}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
