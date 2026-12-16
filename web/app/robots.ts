import type { MetadataRoute } from "next";
import { connection } from "next/server";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/area-ministro", "/verificar/"] }, sitemap: `${base}/sitemap.xml` };
}
