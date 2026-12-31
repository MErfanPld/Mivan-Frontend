// Public pages retired at the site owner's request. The underlying CMS
// records and assets remain recoverable. The legacy quality alias is retired
// as well; product-specific documents, images and trade enquiries stay active.
export const RETIRED_PAGES = Object.freeze([
  "cookies","cookie-settings","catalogs","gallery","trade/export",
  "trade/distribution","trade","experience","quality-certifications",
  "business-partnerships","quality"
]);
const retired = new Set(RETIRED_PAGES);
export const isRetiredPage = path => retired.has(path);
export const isRetiredStudioModule = module => ["Certificates","Catalogs"].includes(module);
const scoped = new Set(["Pages","Sections","SEO","Banners","Sliders"]);
export function isRetiredStudioRecord(record) {
  if (isRetiredStudioModule(record?.module)) return true;
  if (!scoped.has(record?.module)) return false;
  try {
    const fields = typeof record.fields === "string" ? JSON.parse(record.fields) : record.fields;
    return isRetiredPage(fields?.path);
  } catch { return false; }
}
