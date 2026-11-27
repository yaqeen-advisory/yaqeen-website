// Works out the website's public address (used for SEO tags, sitemap, share links).
// Priority: 1) "Website address" typed in Admin > Site settings
//           2) the address Netlify gives the site automatically
//           3) localhost, for previewing on your own computer
import site from "./site.json" with { type: "json" };

export default function () {
  const fromSettings = (site.siteUrl || "").trim().replace(/\/$/, "");
  const fromNetlify = (process.env.URL || "").trim().replace(/\/$/, "");
  const url = fromSettings || fromNetlify || "http://localhost:8080";
  return {
    url,
    isLive: url.startsWith("https://"),
    year: new Date().getFullYear(),
    ogImage: "/assets/img/og-default.png",
  };
}
