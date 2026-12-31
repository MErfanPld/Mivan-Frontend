// The studio follows the site's canonical navigation. Redirect aliases are
// excluded; products and articles are edited in their existing collections.
export const sitePages = [
  ["","pageHome","Overview"],
  ["story","pageStory","Pages"],
  ["company-profile","pageCompany","Pages"],
  ["business-partnerships","pagePartnerships","Pages"],
  ["careers","pageCareers","Pages"],
  ["contact","pageContact","Pages"],
  ["manufacturing-technology","pageTechnology","Factory"],
  ["quality-certifications","pageQuality","Certificates"],
  ["trade","pageTrade","Pages"],
  ["trade/distribution","pageDistribution","Pages"],
  ["trade/export","pageExport","Pages"],
  ["experience","pageExperience","Pages"],
  ["gallery","pageGallery","Media"],
  ["catalogs","pageCatalogs","Catalogs"],
  ["privacy","pagePrivacy","Pages"],
  ["terms","pageTerms","Pages"],
  ["cookies","pageCookies","Pages"],
  ["cookie-settings","pageCookieSettings","Settings"],
  ["sitemap","pageSitemap","Pages"],
  ["trade/thank-you","pageThankYou","Pages"],
];
export const systemPaths = new Set(["cookie-settings","sitemap","trade/thank-you"]);
export const sitePage = path => sitePages.find(p=>p[0]===path);
const pages = (...keys)=> keys.map(path=>({path,label:sitePage(path)[1],icon:sitePage(path)[2]}));
const mod = (module,label=module)=>({module,label,icon:module});
export const menuGroups = [
  {id:"home",label:"pageHome",icon:"Overview",items:pages("")},
  {id:"about",label:"navAbout",icon:"Pages",items:pages("story","company-profile","business-partnerships","careers","contact")},
  {id:"products",label:"navProducts",icon:"CatalogProducts",items:[mod("CatalogProducts","productList"),mod("CatalogGroups"),mod("CatalogSubgroups"),mod("CatalogBrands"),mod("CatalogSKUs"),mod("CatalogFields"),mod("CatalogDocuments")]},
  {id:"manufacturing",label:"navManufacturing",icon:"Factory",items:[...pages("manufacturing-technology","quality-certifications"),mod("Certificates")]},
  {id:"news",label:"navNews",icon:"Articles",items:[mod("Articles","navNews")]},
  {id:"morePages",label:"navMorePages",icon:"Pages",items:pages("trade","trade/distribution","trade/export","experience","gallery","catalogs","privacy","terms","cookies","cookie-settings","sitemap","trade/thank-you")},
  {id:"websiteTools",label:"navWebsiteTools",icon:"Settings",items:[mod("Pages","navAllPages"),mod("Sections"),mod("Menus"),mod("Media"),mod("Videos"),mod("Banners"),mod("Sliders"),mod("SEO"),mod("Catalogs"),mod("Factory"),mod("Production"),mod("Settings")]},
  {id:"legacy",label:"navLegacy",icon:"Products",items:[mod("Products"),mod("Categories"),mod("Flavors"),mod("Packaging"),mod("Specifications")]},
  {id:"access",label:"navAccess",icon:"Users",items:[mod("Users"),mod("Roles")]},
  {id:"inquiries",label:"Inquiries",icon:"Inquiries",items:[mod("Inquiries")]},
];
export function visibleGroups(allowed) {
  return menuGroups.map(g=>({...g,items:g.items.filter(item=>allowed.includes(item.module||"Pages"))})).filter(g=>g.items.length);
}
export function groupFor(module,path=null) {
  return menuGroups.find(g=>g.items.some(item=>path!==null?item.path===path:item.module===module))?.id||"";
}
export const pageModules = ["Pages","Sections","Videos","Banners","Sliders","SEO"];
const fields=row=>{try{return typeof row.fields==="string"?JSON.parse(row.fields):row.fields||{}}catch{return {}}};
export function scopeRows(records,path) {
  const main=records.filter(r=>r.module==="Pages"&&fields(r).path===path);
  const ids=new Set(main.map(r=>r.id));
  return records.filter(r=>{
    const f=fields(r);
    if(r.module==="Pages")return ids.has(r.id);
    if(!pageModules.includes(r.module))return false;
    if(r.module==="Videos")return f.page?ids.has(f.page):path==="";
    if(f.path!==path)return false;
    return !f.page || ids.has(f.page);
  }).sort((a,b)=>(pageModules.indexOf(a.module)-pageModules.indexOf(b.module))||((fields(a).position||0)-(fields(b).position||0)));
}
export function pageHref(lang,path) {
  return "/"+lang+"/"+(path?path+"/":"");
}
export async function listAllRecords(list,module,signal,status="") {
  const first=await list(module,{pageSize:100,page:1,signal,status});
  let rows=[...first.results];
  for(let p=2;p<=Math.ceil(first.count/100);p++){
    const result=await list(module,{pageSize:100,page:p,signal,status});
    rows.push(...result.results);
  }
  return rows;
}
