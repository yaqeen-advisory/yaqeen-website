// Yaqeen website build settings (Eleventy).
// You normally never need to touch this file.

export default function (eleventyConfig) {
  // Files copied as-is into the final site
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });

  // ---------- Filters ----------
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const toDate = (d) => (d instanceof Date ? d : new Date(d));

  eleventyConfig.addFilter("dateDisplay", (d) => {
    const x = toDate(d);
    return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter("dateISO", (d) => toDate(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("dateRFC822", (d) => toDate(d).toUTCString());
  eleventyConfig.addFilter("readingTime", (content) => {
    const words = String(content || "").replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  });
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("absUrl", (path, base) => {
    if (!path) return base;
    if (/^https?:\/\//.test(path)) return path;
    return base.replace(/\/$/, "") + (path.startsWith("/") ? path : "/" + path);
  });
  eleventyConfig.addFilter("plain", (s) => String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim());
  eleventyConfig.addFilter("truncate160", (s) => {
    const t = String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    return t.length > 158 ? t.slice(0, 155).replace(/\s+\S*$/, "") + "..." : t;
  });
  eleventyConfig.addFilter("money", (n, symbol, locale) =>
    `${symbol}${new Intl.NumberFormat(locale || "en-IN", { maximumFractionDigits: 0 }).format(n)}`
  );
  eleventyConfig.addFilter("sum", (arr, key) => (arr || []).reduce((t, i) => t + Number(key ? i[key] : i), 0));
  eleventyConfig.addFilter("pad2", (n) => String(n).padStart(2, "0"));
  eleventyConfig.addFilter("max", (arr) => Math.max(...arr));
  eleventyConfig.addFilter("min", (arr) => Math.min(...arr));
  eleventyConfig.addFilter("categories", (posts) => [...new Set((posts || []).map((p) => p.data.category).filter(Boolean))]);
  eleventyConfig.addFilter("jobCountry", (c) => ({ India: "IN", "Saudi Arabia": "SA", UAE: "AE" }[c] || "IN"));
  eleventyConfig.addFilter("servicesByIds", (cats, ids) => (ids || []).map((id) => cats.find((c) => c.slug === id)).filter(Boolean));
  eleventyConfig.addFilter("byCategory", (arr, cat) => (arr || []).filter((p) => p.data.category === cat));
  eleventyConfig.addFilter("related", (arr, current, n = 3) =>
    (arr || []).filter((p) => p.url !== current.url).slice(0, n)
  );

  // ---------- Collections ----------
  // Insights: newest first, hides drafts and future-dated posts
  eleventyConfig.addCollection("insightsList", (api) => {
    const now = Date.now();
    return api
      .getFilteredByGlob("src/insights/*.md")
      .filter((p) => !p.data.draft && new Date(p.date).getTime() <= now + 86400000)
      .sort((a, b) => b.date - a.date);
  });

  // Jobs: only "open" ones, and not past the closing date
  eleventyConfig.addCollection("openJobs", (api) => {
    const now = Date.now();
    return api
      .getFilteredByGlob("src/jobs/*.md")
      .filter((j) => j.data.status === "open")
      .filter((j) => !j.data.closing_date || new Date(j.data.closing_date).getTime() >= now - 86400000)
      .sort((a, b) => b.date - a.date);
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md", "html"],
  };
}
