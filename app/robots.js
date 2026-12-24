import { origin } from "./data";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/dashboard/" },
    sitemap: origin + "/sitemap.xml",
  };
}
