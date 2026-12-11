import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://lianne-perfume.vercel.app";

  return [
    {
      url: baseUrl,
      lastModified: "2026-12-10",
    },
  ];
}