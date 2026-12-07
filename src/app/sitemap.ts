import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://middlewordgame.win";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-07T00:00:00Z");

  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/unlimited`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/archive`, lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/hints`, lastModified, changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE_URL}/answers`, lastModified, changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE_URL}/solver`, lastModified, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/timed`, lastModified, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/easy`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/hard`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/challenge`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/creator`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/how-to-play`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/strategy`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified, changeFrequency: "monthly", priority: 0.3 },
  ];
}
