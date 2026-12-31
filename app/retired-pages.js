// Public pages retired at the site owner's request. The underlying CMS
// records and assets remain recoverable. The legacy quality alias is retired
// as well; product-specific documents, images and trade enquiries stay active.
export const RETIRED_PAGES = Object.freeze([
  "cookies","cookie-settings","catalogs","gallery","trade/export",
  "trade/distribution","trade","experience","quality-certifications",
  "business-partnerships","quality","careers","news","articles"
]);
const retired = new Set(RETIRED_PAGES);
export const MAIN_SITE_PAGES = Object.freeze(["","story","company-profile","contact","products","manufacturing-technology","privacy","terms","sitemap","trade/thank-you"]);
const mainPages=new Set(MAIN_SITE_PAGES);
export const isMainSitePage = path => mainPages.has(path);
export const isRetiredPage = path => typeof path==="string"&&(retired.has(path)||/^(news|articles)\//.test(path));
export const isSiteContentPath=path=>isMainSitePage(path)||(typeof path==="string"&&path.startsWith("products/"));
export const isRetiredStudioModule = module => ["Certificates","Catalogs","Articles","Menus"].includes(module);
const scoped = new Set(["Pages","Sections","SEO","Banners","Sliders"]);
export function isRetiredStudioRecord(record) {
  if (isRetiredStudioModule(record?.module)) return true;
  if (!scoped.has(record?.module)) return false;
  try {
    const fields = typeof record.fields === "string" ? JSON.parse(record.fields) : record.fields;
    return typeof fields?.path==="string"&&!isSiteContentPath(fields.path);
  } catch { return false; }
}
