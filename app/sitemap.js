import { routes, url, origin } from "./data";
import { getPublicSite,pageSeo } from "./public-content";
export const dynamic="force-dynamic";
export default async function sitemap() {
  if (process.env.MIVAN_QA_PREVIEW === "1" || process.env.VERCEL_ENV === "preview") return [];
  const site=await getPublicSite();
  return [...new Set(site.routes)].filter(path=>{
    const seo=pageSeo(site,path,"en");
    return seo.indexable && (routes.includes(path) || seo.explicit);
  }).flatMap(path=>["en","ar","fr","ru"].map(l=>{
    const seo=pageSeo(site,path,l);
    return seo.indexable ? {url:origin+url(l,path),alternates:{languages:seo.alternates},...(seo.lastModified?{lastModified:seo.lastModified}:{})} : null;
  })).filter(Boolean);
}
