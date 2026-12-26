import { origin, routes } from "./data";
import { getPublicSite, pageSeo } from "./public-content";
export const dynamic = "force-dynamic";
export default async function robots() {
  if (process.env.MIVAN_QA_PREVIEW === "1" || process.env.VERCEL_ENV === "preview") return {rules:{userAgent:"*",disallow:"/"}};
  const site=await getPublicSite();
  // Existing approved bundled pages remain usable when the CMS is empty/offline.
  // Explicit published noindex flags are honored by both metadata and sitemap;
  // if no indexable page remains in either source, stop crawling the site.
  const indexable=site.routes.some(path=>{
    const seo=pageSeo(site,path,"en");
    return seo.indexable && (routes.includes(path) || seo.explicit);
  });
  return indexable ? {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard/","/admin/","/api/"] },
    sitemap: origin + "/sitemap.xml",
  } : { rules:{userAgent:"*", disallow:"/"} };
}
