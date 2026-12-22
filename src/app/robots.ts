import type { MetadataRoute } from "next";
import { env } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/*/dashboard",
        "/*/dashboard/*",
        "/*/doctor",
        "/*/doctor/*",
        "/*/patient",
        "/*/patient/*",
        "/*/nurse",
        "/*/nurse/*",
        "/*/reception",
        "/*/reception/*",
        "/*/pharmacy",
        "/*/pharmacy/*",
        "/*/laboratory",
        "/*/laboratory/*",
        "/*/radiology",
        "/*/radiology/*",
        "/*/accounting",
        "/*/accounting/*",
        "/*/login",
        "/*/register",
        "/*/forgot-password",
        "/*/reset-password",
        "/*/verify",
        "/*/forbidden",
        "/*/design-system",
        "/api/*",
      ],
    },
    sitemap: `${env.APP_URL}/sitemap.xml`,
  };
}
