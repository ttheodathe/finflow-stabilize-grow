import { createFileRoute } from "@tanstack/react-router";
import { getAllPosts } from "@/lib/blog/posts";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const baseUrl = "https://www.finflowtrack.com";

        const pages = [
          "/",
          "/about",
          "/pricing",
          "/signup",
          "/features",
          "/security",
          "/privacy",
          "/terms",
          "/refund",
          "/testimonials",
          "/contact",
          "/changelog",
          "/help",
          "/blog",
          "/guides",
          "/compare",
          "/compare/finflow-track-vs-quickbooks",
          "/compare/finflow-track-vs-xero",
          "/compare/finflow-track-vs-wave",
          "/compare/finflow-track-vs-zoho-books",
          "/tools",
          "/tools/business-book-builder",
          "/tools/13-week-cash-flow-forecast",
          "/tools/receivables-aging-calculator",
          "/tools/break-even-calculator",
          "/tools/free-accounting-software-finder",
          "/tools/ecommerce-payout-checker",
          "/tools/invoice-generator",
          "/careers",
          "/press",
          "/integrations",
          "/partners/apply",
        ];

        // Blog articles are generated from content/blog/*.md — adding a new article
        // and pushing to GitHub automatically adds it here on the next build, with
        // no manual sitemap maintenance. Draft articles are excluded by getAllPosts().
        const blogPosts = getAllPosts();

        const staticEntries = pages.map((page) => ({
          loc: `${baseUrl}${page}`,
          lastmod: "",
          changefreq: "weekly",
          priority: page === "/" ? "1.0" : "0.8",
          image: undefined as string | undefined,
          imageTitle: "",
        }));

        const escapeXml = (value: string) =>
          value
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&apos;");

        const blogEntries = blogPosts.map((post) => ({
          loc: `${baseUrl}/blog/${post.slug}`,
          lastmod: new Date(`${post.updatedAt}T00:00:00Z`).toISOString(),
          changefreq: "monthly",
          priority: "0.7",
          image: post.coverImage
            ? post.coverImage.startsWith("http")
              ? post.coverImage
              : `${baseUrl}${post.coverImage.startsWith("/") ? "" : "/"}${post.coverImage}`
            : undefined,
          imageTitle: post.coverImageAlt ?? post.title,
        }));

        const entries = [...staticEntries, ...blogEntries];

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">

${entries
  .map((entry) => {
    const imageXml = entry.image
      ? `<image:image>` +
        `<image:loc>${escapeXml(entry.image)}</image:loc>` +
        `<image:title>${escapeXml(entry.imageTitle)}</image:title>` +
        `</image:image>`
      : "";

    return `
<url>
  <loc>${entry.loc}</loc>
  ${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ""}
  <changefreq>${entry.changefreq}</changefreq>
  <priority>${entry.priority}</priority>
  ${imageXml}
</url>`;
  })
  .join("")}

</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
          },
        });
      },
    },
  },
});
