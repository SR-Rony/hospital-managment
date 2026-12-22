/**
 * Seed script — SYNTHETIC / DEMO DATA ONLY. Never seed real patient or
 * staff information, per the project's non-negotiable data rules.
 *
 * Phase 1 seeds only the foundational hierarchy and access-control data:
 * one Organization -> one Facility -> a few Departments, the system Role
 * and Permission catalog, and role-permission grants. No User accounts are
 * seeded yet since password hashing/auth lands in Phase 3.
 */
import { config as loadEnv } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { ROLE_CATALOG, ROLE_KEYS } from "../src/config/roles";
import { PERMISSION_CATALOG, DEFAULT_ROLE_PERMISSIONS } from "../src/config/permissions";
import { hashPassword } from "../src/lib/auth/password";

loadEnv({ path: ".env.local" });
loadEnv();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run the seed script");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  console.log("Seeding foundational data (synthetic/demo only)...");

  const org = await prisma.organization.upsert({
    where: { slug: "prantik-health" },
    update: {},
    create: { name: "Prantik Health Group", slug: "prantik-health" },
  });

  const facility = await prisma.facility.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "prantik-main" } },
    update: {},
    create: {
      organizationId: org.id,
      name: "Prantik Hospital — Main Campus",
      slug: "prantik-main",
      timezone: "Asia/Dhaka",
      address: "Demo Address, Dhaka, Bangladesh",
      phone: "+880 1XXX-XXXXXX",
    },
  });

  const departmentNames = [
    "Cardiology",
    "Neurology",
    "Orthopedics",
    "Pediatrics",
    "Ophthalmology",
    "Internal Medicine",
    "General Surgery",
    "ENT",
  ];

  for (const name of departmentNames) {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    await prisma.department.upsert({
      where: { facilityId_slug: { facilityId: facility.id, slug } },
      update: {},
      create: { facilityId: facility.id, name, slug, isPublic: true },
    });
  }

  for (const key of ROLE_KEYS) {
    await prisma.role.upsert({
      where: { key },
      update: {},
      create: { key, name: ROLE_CATALOG[key].name, description: ROLE_CATALOG[key].description },
    });
  }

  for (const perm of PERMISSION_CATALOG) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      update: {},
      create: {
        key: perm.key,
        resource: perm.resource,
        action: perm.action,
        description: perm.description,
      },
    });
  }

  for (const [roleKey, permissionKeys] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    const role = await prisma.role.findUnique({ where: { key: roleKey } });
    if (!role) continue;

    for (const permKey of permissionKeys) {
      const permission = await prisma.permission.findUnique({ where: { key: permKey } });
      if (!permission) continue;

      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  console.log("Seed complete:");
  console.log(`  Organization: ${org.name}`);
  console.log(`  Facility: ${facility.name}`);
  console.log(`  Departments: ${departmentNames.length}`);
  console.log(`  Roles: ${ROLE_KEYS.length}`);
  console.log(`  Permissions: ${PERMISSION_CATALOG.length}`);

  // --------------------------------------------------------------------
  // Demo accounts (SYNTHETIC DATA ONLY — never real patient information).
  // Seeded pre-verified and ACTIVE so local testing doesn't require wiring
  // up a real email provider first.
  // --------------------------------------------------------------------
  const demoPassword = await hashPassword("DemoPassword123!");
  const patientRole = await prisma.role.findUnique({ where: { key: "PATIENT" } });

  if (patientRole) {
    const demoUser = await prisma.user.upsert({
      where: { email: "demo.patient@example.com" },
      update: {},
      create: {
        email: "demo.patient@example.com",
        passwordHash: demoPassword,
        fullName: "Demo Patient",
        phone: "+880 1XXX-000000",
        facilityId: facility.id,
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
    });

    const existingPatientRole = await prisma.userRole.findFirst({
      where: { userId: demoUser.id, roleId: patientRole.id, facilityId: null },
    });
    if (!existingPatientRole) {
      await prisma.userRole.create({
        data: { userId: demoUser.id, roleId: patientRole.id },
      });
    }

    await prisma.patient.upsert({
      where: { userId: demoUser.id },
      update: {},
      create: { userId: demoUser.id, facilityId: facility.id, patientNumber: "PT-DEMO-0001" },
    });

    console.log("  Demo patient account: demo.patient@example.com / DemoPassword123!");
  }

  // Bootstrap SUPER_ADMIN account — every real deployment needs at least
  // one account able to reach the admin portal to manage roles/users in
  // the first place. This is the standard "bootstrap admin" pattern; in
  // production, change this password immediately after first login
  // (Phase 3's change-password flow) or replace this seed step with a
  // secure first-run setup wizard before going live.
  const superAdminRole = await prisma.role.findUnique({ where: { key: "SUPER_ADMIN" } });
  if (superAdminRole) {
    const adminUser = await prisma.user.upsert({
      where: { email: "admin@example.com" },
      update: {},
      create: {
        email: "admin@example.com",
        passwordHash: demoPassword,
        fullName: "Platform Administrator",
        facilityId: facility.id,
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
    });

    const existingAdminRole = await prisma.userRole.findFirst({
      where: {
        userId: adminUser.id,
        roleId: superAdminRole.id,
        facilityId: null,
      },
    });
    if (!existingAdminRole) {
      await prisma.userRole.create({
        data: { userId: adminUser.id, roleId: superAdminRole.id },
      });
    }

    console.log("  Bootstrap admin account: admin@example.com / DemoPassword123!");
  }
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
