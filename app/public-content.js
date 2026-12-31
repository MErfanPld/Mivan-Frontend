/**
 * Public server-side projection. Reads no session/admin endpoints; each record
 * must be an explicitly published multilingual snapshot from the Django API.
 * Only published snapshots supply factual/editorial copy. Bundled routing and media may preserve layout, never demo copy.
 */
import { cache } from "react";
import {isRetiredPage,isMainSitePage,MAIN_SITE_PAGES} from "./retired-pages.js";
import {projectCatalog,catalogModules,catalogTitle,catalogDescription,catalogTranslationReady} from "./catalog-content.js";
import {loadNewsEditorial,projectNewsEditorial,isNewsPath} from "./news-content.js";
import {buildFinalNavigation,NAV,MAIN_MENU_NAME} from "./final-navigation.js";
import {manufacturingPaths,manufacturingLabels} from "./manufacturing-copy.js";
import { companyProfile } from "./company-profile.js";
import { brand, labels, families, products, homeFilms, routes, media, origin, url, information, notices, more } from "./data.js";
import { articles } from "./articles.js";
import { copy, taste, familyImage, pages as bundledPages } from "./editorial.js";

export const langs = ["en", "ar", "fr", "ru"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const API_MEDIA = /^\/api\/v1\/media\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/$/i;
const SLUG = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;
const PATH = /^[a-z0-9]+(?:[-_][a-z0-9]+)*(?:\/[a-z0-9]+(?:[-_][a-z0-9]+)*)*$/;
const allowedModules = new Set(["Pages","Sections","Menus","Settings","Videos","Banners","Sliders","Products","Categories","Flavors","Packaging","Specifications","Factory","Production","Certificates","Articles","Media","Catalogs","SEO",...catalogModules]);
const str = (v) => typeof v === "string" && v.trim() && v.length <= 20000 ? v.trim() : null;
const object = (v) => v && typeof v === "object" && !Array.isArray(v);
const list = (v) => Array.isArray(v) ? v : [];
const slug = (v) => typeof v === "string" && v.length <= 128 && SLUG.test(v) ? v : null;
export const publicPath = (v) => typeof v === "string" && v.length <= 255 && (v === "" || PATH.test(v)) && !["api","admin","dashboard","media","static","en","ar","fr","ru"].includes(v.split("/")[0]) ? v : null;
// Legacy bilingual snapshots remain valid. Locale-specific approved bundled
// translations take precedence over English only when that locale is absent.
// Never fall back to Arabic on an LTR page.
const pair = (v, fallback = null) => {
  const primary=object(v)&&str(v.en)&&str(v.ar)?v:null;
  const source=primary || fallback;
  if(!source || !str(source.en)||!str(source.ar))return null;
  // Only reuse a translation of the same approved English/Arabic text.
  // An editor may have changed the meaning; English is then a visibly
  // conservative fallback, never an old translation presented as current.
  const same=primary && fallback && str(primary.en)===str(fallback.en) && str(primary.ar)===str(fallback.ar);
  return Object.fromEntries(langs.map(l=>[l,str(primary?.[l])||(same?str(fallback?.[l]):null)||str(source[l])||str(source.en)]));
};
const rowName = (r, fallback=null) => pair(r,fallback);
const localized = (fn) => Object.fromEntries(langs.map(l=>[l,fn(l)]));
const genuine = (v,l) => !!str(v?.[l]);
const sameSource = (v,fallback) => !!(str(v?.en)&&str(v?.ar)&&str(v.en)===str(fallback?.en)&&str(v.ar)===str(fallback?.ar));
const translatedField = (v,fallback,l) => {
  if(!str(v?.en)||!str(v?.ar))return !!str(fallback?.[l]);
  return genuine(v,l)||(sameSource(v,fallback)&&genuine(fallback,l));
};
const bundledProduct = path=>products.find(p=>path==="drinks/"+p.group+"/"+p.slug);
const bundledArticle = path=>articles.find(a=>path==="articles/"+a.slug);
function bundledTitle(path) {
  if(companyProfile.pages[path])return companyProfile.pages[path].title;
  if(!routes.includes(path))return null;
  const product=bundledProduct(path),article=bundledArticle(path),family=families[path.replace(/^drinks\//,"")];
  if(product)return product.n;
  if(article)return localized(l=>article[l].title);
  if(path.startsWith("drinks/")&&family)return family;
  if(bundledPages[path])return bundledPages[path].title;
  return localized(l=>information(l,path)?.[1]||labels[l]?.[path]||copy[path]?.[l]||Object.fromEntries(more(l))[path]||(!path?brand[l]:null));
}
function bundledBody(path,position=1){
  if(!routes.includes(path))return null;
  const product=bundledProduct(path),article=bundledArticle(path),family=path.replace(/^drinks\//,"");
  if(product)return product.desc;
  if(article)return localized(l=>article[l].intro);
  if(path.startsWith("drinks/")&&families[family])return copy[family]||null;
  if(path==="") {
    const film=homeFilms[position-1];return film?localized(l=>film[l][0]):null;
  }
  if(notices[path])return position===1?localized(l=>notices[path][langs.indexOf(l)]):copy[path+"Note"]||null;
  if(position>1)return null;
  return localized(l=>information(l,path)?.[2]||copy[path]?.[l]||null);
}
function bundledHeading(path,position=1){
 if(path===""){const film=homeFilms[position-1];return film?localized(l=>film[l][1]):null;}
 if(position===1)return bundledTitle(path);
 if(notices[path])return copy[path]||null;
 return null;
}
function bundledCTA(path,position=1){
 if(path===""){const film=homeFilms[position-1];return film?localized(l=>film[l][2]):null;}
 return position===1?localized(l=>information(l,path)?.[4]||labels[l].explore):null;
}
const position = (r) => Number.isInteger(r?.fields?.position) ? r.fields.position : 0;
const sorted = (rows) => [...rows].sort((a,b) => position(a)-position(b) || a.id.localeCompare(b.id));
const validRecord = (x) => object(x) && UUID.test(x.id || "") && allowedModules.has(x.module) && x.status === "published" && rowName(x) && object(x.fields);
const obsoleteNotices={
  privacy:[
    {en:"This preview stores form drafts in this browser only. Clear site data to erase them.",ar:"تُحفظ مسودات النماذج في هذا المتصفح فقط. امسح بيانات الموقع لحذفها.",replacement:localized(l=>notices.privacy[langs.indexOf(l)])},
    {en:"The form saves your name, email address, topic and message on this device. Anyone using the same browser profile can see the draft. Use sample information only.",ar:"يحفظ النموذج الاسم والبريد الإلكتروني والموضوع والرسالة على هذا الجهاز. يستطيع كل من يستخدم ملف المتصفح نفسه الاطلاع على المسودة. استخدم بيانات تجريبية فقط.",replacement:copy.privacyNote},
  ],
  terms:[{en:"This preview is for product discovery. Confirm specifications and availability with Golden Wave before making trade decisions.",ar:"هذه المعاينة للتعرّف على المنتجات. تحقّق من المواصفات والتوفر مع الموج الذهبي قبل اتخاذ قرارات تجارية.",replacement:localized(l=>notices.terms[langs.indexOf(l)])}],
  cookies:[
    {en:"The preview uses browser storage for local drafts and dashboard preferences. No advertising cookies are configured.",ar:"تستخدم المعاينة تخزين المتصفح للمسودات وتفضيلات لوحة التحكم. لم تُضبط ملفات تعريف ارتباط إعلانية.",replacement:localized(l=>notices.cookies[langs.indexOf(l)])},
    {en:"Clearing site data in your browser removes locally saved drafts and changes made in the preview dashboard. This action cannot be undone.",ar:"يؤدي مسح بيانات الموقع في المتصفح إلى حذف المسودات المحفوظة محلياً والتغييرات التي أجريتها في لوحة المعاينة. لا يمكن التراجع عن هذا الإجراء.",replacement:copy.cookiesNote},
  ],
};
const currentNotice=(path,l,value)=>obsoleteNotices[path]?.find(x=>x[l]===value || ((l==="fr"||l==="ru")&&x.en===value))?.replacement[l] || value;
const currentBody=(path,value,fallback=null)=>{
  const p=pair(value,fallback);
  return p ? localized(l=>currentNotice(path,l,p[l])) : null;
};
const getBase = () => {
  const raw = process.env.MIVAN_API_URL;
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (!["http:", "https:"].includes(u.protocol) || u.username || u.password || u.search || u.hash) return null;
    if (!["","/","/api/v1","/api/v1/"].includes(u.pathname) || (u.protocol==="http:" && !["localhost","127.0.0.1","[::1]"].includes(u.hostname))) return null;
    const suffix = u.pathname.replace(/\/$/, "");
    return u.origin + (suffix.endsWith("/api/v1") ? suffix : suffix + "/api/v1");
  } catch { return null; }
};
const timeout = 3500;
async function request(base, path, signal) {
  const response = await fetch(base + path, { cache: "no-store", headers: { Accept: "application/json" }, signal });
  if (!response.ok) throw new Error("Public feed unavailable");
  return { data: await response.json(), etag: response.headers.get("etag") || "" };
}
async function loadFeed() {
  const base = getBase();
  if (!base) return { records: [], manifest: null, connected: false };
  try {
    const signal = AbortSignal.timeout(timeout);
    const [first, manifest] = await Promise.all([
      request(base, "/content/?page=1&page_size=100&ordering=en", signal),
      request(base, "/seo/manifest/", signal).catch(() => null),
    ]);
    const result = first.data;
    if (!object(result) || !Number.isInteger(result.count) || result.count < 0 || result.count > 1000 || !Array.isArray(result.results)) throw new Error("Unexpected content feed");
    const rows = [...result.results];
    const generation = /^"(\d+)-/.exec(first.etag)?.[1];
    // Fail closed on incomplete or mixed-generation pagination.
    for (let n = 2; n <= Math.ceil(result.count / 100); n++) {
      const next = await request(base, `/content/?page=${n}&page_size=100&ordering=en`, signal);
      if (next.data.count !== result.count || !Array.isArray(next.data.results) || (generation && /^"(\d+)-/.exec(next.etag)?.[1] !== generation)) throw new Error("Content changed during pagination");
      rows.push(...next.data.results);
    }
    if (rows.length !== result.count || new Set(rows.map(r => r?.id)).size !== rows.length) throw new Error("Incomplete content feed");
    return { connected: true, records: rows.filter(validRecord), manifest: manifest && object(manifest.data) && (!generation || String(manifest.data.generation) === generation) ? manifest.data : null };
  } catch {
    // All-or-nothing fallback. Never serve a partial/unverified snapshot.
    return { connected: false, records: [], manifest: null };
  }
}

/** Build only immutable, serializable render data; no global mutations. */
export function projectPublicSite(records = [], manifest = null, connected = false, editorialFeed = {}) {
  records = records.filter(validRecord);
  const byModule = (m) => records.filter(r => r.module === m);
  const liveMedia = byModule("Media");
  const mediaFor = (value, kind = "image/") => {
    if (typeof value !== "string") return null;
    const match = liveMedia.find(r => (r.id === value || r.asset === value) && API_MEDIA.test(r.asset || "") && typeof r.fields.mime === "string" && r.fields.mime.startsWith(kind));
    return match?.asset || null;
  };
  const mediaOf = (r, kind) => r && (mediaFor(r.asset, kind) || mediaFor(r.fields.media, kind) || list(r.fields.media).map(v => mediaFor(v,kind)).find(Boolean));
  const pageRecords = byModule("Pages").filter(r => publicPath(r.fields.path) !== null&&isMainSitePage(r.fields.path));
  const pages = Object.fromEntries(pageRecords.map(r => [r.fields.path, r]));
  const pageById = Object.fromEntries(pageRecords.map(r => [r.id, r.fields.path]));
  const routeSet = new Set([...MAIN_SITE_PAGES,...routes.filter(path=>path==="production"||path==="drinks"||path.startsWith("drinks/")||path==="articles"||path.startsWith("articles/"))]);
  const catalog=projectCatalog(records,mediaFor);
  catalog.routes.forEach(path=>routeSet.add(path));
  const livePaths=new Set(Object.keys(pages));
  const settings = byModule("Settings")[0];
  const brandName = pair(settings?.fields.brand, rowName(settings,brand) || brand);
  const localLabels = Object.fromEntries(langs.map(l => [l, Object.fromEntries(Object.entries(labels[l]).map(([key,v]) => [key, str(settings?.fields?.labels?.[l]?.[key]) || v]))]));
  const categoryRows = byModule("Categories").filter(r => slug(r.fields.slug));
  const liveFamilies = Object.fromEntries(Object.entries(families).map(([k,v]) => [k, {...v}]));
  const categoryDescriptions = Object.fromEntries(Object.keys(families).map(k => [k, copy[k]]));
  const categoryImages = Object.fromEntries(Object.keys(families).map(k => [k, media(familyImage(k))]));
  for (const row of categoryRows) {
    const key = row.fields.slug;
    liveFamilies[key] = rowName(row,families[key]);
    categoryDescriptions[key] = pair(row.fields.description, categoryDescriptions[key] || null);
    categoryImages[key] = mediaFor(row.fields.image) || mediaOf(row, "image/") || categoryImages[key] || null;
    routeSet.add("drinks/" + key); livePaths.add("drinks/"+key);
  }
  const categoriesById = Object.fromEntries(categoryRows.map(r => [r.id,r.fields.slug]));
  const productRows = byModule("Products").filter(r => slug(r.fields.slug) && categoriesById[r.fields.group]);
  const normalizedProducts = products.map(p => ({...p, image: media("cut-" + p.asset + ".webp"), taste: taste[p.asset], details: [], specifications: []}));
  const productById = {};
  for (const record of productRows) {
    const f = record.fields, group = categoriesById[f.group];
    const i = normalizedProducts.findIndex(p => p.slug === f.slug && p.group === group);
    const fallback = i >= 0 ? normalizedProducts[i] : null;
    const n = pair(f.n, rowName(record,fallback?.n)), sub = pair(f.sub, fallback?.sub), desc = pair(f.desc, fallback?.desc), pack = pair(f.pack, fallback?.pack);
    if (!n || !sub || !desc || !pack) continue;
    const flavour = byModule("Flavors").find(r => r.fields.product === record.id);
    const details = list(f.media).map(v => mediaFor(v,"image/")).filter(Boolean);
    const specs = byModule("Specifications").filter(r => r.fields.product === record.id && r.fields.verified === true);
    const packs = byModule("Packaging").filter(r => r.fields.product === record.id);
    const p = {
      slug:f.slug, group, asset:fallback?.asset || null, n,sub,desc,pack,
      color: /^#[0-9a-f]{6}$/i.test(f.color || "") ? f.color : fallback?.color || "#e8e4de",
      image: mediaOf(record,"image/") || fallback?.image || null,
      details, taste: pair(flavour?.fields.name,rowName(flavour,fallback?.taste || sub) || fallback?.taste || sub),
      specifications: specs.map(s => s.fields),
      packages: packs.map(r => ({name: pair(r.fields.name,rowName(r)), size:r.fields.verified === true && typeof r.fields.size === "number" && Number.isFinite(r.fields.size) && r.fields.size > 0 ? r.fields.size : null, unit: str(r.fields.unit)})),
      i:fallback?.i ?? (Number.isInteger(f.position) ? f.position : normalizedProducts.length),
    };
    if (i >= 0) normalizedProducts[i] = p; else normalizedProducts.push(p);
    productById[record.id] = "drinks/" + group + "/" + p.slug;
    routeSet.add(productById[record.id]); livePaths.add(productById[record.id]);
  }
  for(const product of catalog.products){productById[product.id]=product.path;livePaths.add(product.path);}
  for(const path of catalog.routes)if(path!=="products")livePaths.add(path);
  const news=projectNewsEditorial(editorialFeed,{mediaFor,productById});
  news.routes.forEach(path=>{routeSet.add(path);livePaths.add(path)});
  const normalizedArticles = articles.map(a => ({...a, image: media(a.image)}));
  for (const record of byModule("Articles").filter(r => slug(r.fields.slug))) {
    const f = record.fields;
    const idx = normalizedArticles.findIndex(a => a.slug === f.slug);
    const fallback = idx >= 0 ? normalizedArticles[idx] : null;
    const localized = {};
    for (const l of langs) {
      const a = f[l];
      if (!object(a) || !str(a.topic) || !str(a.title) || !str(a.intro) || !Array.isArray(a.sections) || !a.sections.length || !a.sections.every(s => Array.isArray(s) && s.length === 2 && s.every(str))) {
        if(l!=="en"&&l!=="ar"){const same=fallback&&["en","ar"].every(k=>JSON.stringify(f[k])===JSON.stringify(fallback[k]));localized[l]=(same?fallback?.[l]:null)||localized.en;}
        continue;
      }
      localized[l] = {topic:str(a.topic), title:str(a.title), intro:str(a.intro), sections:a.sections.map(s=>s.map(str))};
    }
    if (!localized.en || !localized.ar) continue;
    const a = {slug:f.slug, ...localized,
      image:mediaFor(f.image) || mediaOf(record,"image/") || fallback?.image || null,
      link:publicPath(f.link) ?? fallback?.link ?? "articles",
      publicationDate:str(f.publicationDate || f.publishedAt),
    };
    if (idx >= 0) normalizedArticles[idx] = a; else normalizedArticles.push(a);
    routeSet.add("articles/" + a.slug); livePaths.add("articles/"+a.slug);
  }
  const href = (value) => {
    const path = publicPath(value);
    return path !== null && routeSet.has(path) ? path : null;
  };
  for (const a of normalizedArticles) if (href(a.link) === null) a.link = "articles";
  const sections = Object.fromEntries(Object.entries(pages).map(([path,page]) => {
    const published = sorted(byModule("Sections").filter(r => r.fields.path === path && (!r.fields.page || r.fields.page === page.id)));
    const byId = new Map(published.map(r=>[r.id,r]));
    // An explicit ordered page list controls membership as well as order; a
    // detached Section remains published in the API but is not rendered here.
    const rows = Array.isArray(page.fields.sections) ? page.fields.sections.map(id=>byId.get(id)).filter(Boolean) : published;
    return [path, rows.map(r => ({
      id:r.id, type:r.fields.blockType || r.fields.type, position:position(r), heading:pair(r.fields.heading,rowName(r,bundledHeading(path,position(r)||1))), body:currentBody(path,r.fields.body),
      image:mediaOf(r,"image/"), video:manufacturingPaths.includes(path)?mediaOf(r,"video/mp4")||null:null, cta:r.fields.cta ? pair(r.fields.cta,bundledCTA(path,position(r)||1)) : null, link:href(r.fields.ctaPath ?? r.fields.link),
    }))];
  }));
  const banner = (row) => ({
    id:row.id, position:position(row), heading:pair(row.fields.heading,rowName(row,bundledHeading(row.fields.path,position(row)||1))),
    body:pair(row.fields.body,pair(row.fields.copy)), image:mediaOf(row,"image/"), cta:row.fields.cta ? pair(row.fields.cta,bundledCTA(row.fields.path,position(row)||1)) : null, link:href(row.fields.link),
  });
  const banners = Object.fromEntries(Array.from(routeSet).map(path => [path,sorted(byModule("Banners").filter(r => r.fields.path === path)).map(banner)]));
  const sliders = Object.fromEntries(Array.from(routeSet).map(path => [path,sorted(byModule("Sliders").filter(r => r.fields.path === path)).map(banner)]));
  const films = homeFilms.map((s,i) => ({...s, position:i+1, src:media("film-"+s.art+".mp4"), mobile:media("film-"+s.art+"-mobile.mp4"), poster:media("film-"+s.art+".webp"), mobilePoster:media("film-"+s.art+"-mobile.webp")}));
  const pageFilms={};
  for (const record of sorted(byModule("Videos"))) {
    const f = record.fields;
    const videoPath=f.page ? pageById[f.page] : "";
    if(videoPath===undefined)continue;
    const dest = href(f.destination ?? f.id ?? f.link);
    const src = mediaFor(f.desktop,"video/mp4") || mediaOf(record,"video/mp4");
    if (dest === null || !src) continue;
    let idx = films.findIndex(s=>s.id===dest || s.art===f.art);
    if (idx < 0 && Number.isInteger(f.position) && f.position >= 1 && f.position <= films.length) idx = f.position-1;
    const fallback = idx >= 0 ? films[idx] : null;
    const heading=pair(f.heading,rowName(record,videoPath?bundledTitle(videoPath):fallback?Object.fromEntries(langs.map(l=>[l,fallback[l]?.[1]])):null)), cta=pair(f.cta,videoPath?bundledCTA(videoPath):fallback?Object.fromEntries(langs.map(l=>[l,fallback[l]?.[2]])):null);
    const film={id:dest, art:fallback?.art || "story", position:position(record), src,
      mobile:mediaFor(f.mobile,"video/mp4") || src, poster:mediaFor(f.poster) || fallback?.poster || null,
      mobilePoster:mediaFor(f.mobilePoster) || mediaFor(f.poster) || fallback?.mobilePoster || null};
    for (const l of langs) film[l] = Array.isArray(f[l]) && f[l].length === 3 && f[l].every(str) ? f[l].map(str) : [fallback?.[l]?.[0] || brandName[l], heading[l], cta?.[l] || fallback?.[l]?.[2] || localLabels[l].explore];
    if(videoPath){(pageFilms[videoPath] ||= []).push(film);continue;}
    if (idx >= 0) films[idx]=film; else films.push(film);
  }
  films.sort((a,b)=>a.position-b.position);
  // Keep the existing visual film layout, but require an attached, published
  // CMS section for each scene. Never substitute demo captions or links.
  const approvedFilms=[];
  for(const section of sections[""]||[]){
    if(!section.heading||!section.body)continue;
    const source=films.find(f=>f.position===section.position);
    if(!source)continue;
    const film={...source,id:section.link!==null?section.link:null,poster:section.image||source.poster};
    for(const l of langs)film[l]=[section.body[l],section.heading[l],section.cta?.[l]||null];
    approvedFilms.push(film);
  }
  films.splice(0,films.length,...approvedFilms);
  const menuRecords=byModule("Menus");
  const finalNav=buildFinalNavigation({menuRecords,catalog,news,paths:[...routeSet],pageById,approvedPaths:Object.keys(pages),titleFor});
  // The released frontend never exposes legacy demo catalogue/news when the API is temporarily down.
  const finalMode=true;
  if(finalMode){const second=films.find(f=>f.position===2);if(second&&second.id==="drinks")second.id="products";}
  function titleFor(path) {
    if(catalog.routes.includes(path))return localized(l=>catalogTitle(catalog,path,l));
    if(news.routes.includes(path))return news.titleFor(path);
    if(path==="cookie-settings")return NAV[path];
    if(manufacturingPaths.includes(path) && !pages[path])return localized(l=>manufacturingLabels[l]?.[path] || (path==="manufacturing-technology"?NAV.technology[l]:NAV[path][l]));
    if (pages[path]) return pair(pages[path].fields.heading,rowName(pages[path],bundledTitle(path)));
    const p = normalizedProducts.find(p=>"drinks/"+p.group+"/"+p.slug===path);
    if (p) return p.n;
    const a = normalizedArticles.find(a=>"articles/"+a.slug===path);
    if (a) return Object.fromEntries(langs.map(l=>[l,a[l].title]));
    const family = liveFamilies[path.replace(/^drinks\//,"")];
    if (path.startsWith("drinks/") && family) return family;
    return bundledTitle(path)||Object.fromEntries(langs.map(l=>[l,localLabels[l]?.[path] || information(l,path)?.[1] || path || brandName[l]]));
  }
  const menus = {};
  for (const location of ["header","footer"]) {
    const rows = sorted(byModule("Menus").filter(r => r.fields.location === location));
    if (!rows.length) { menus[location]=null; continue; }
    const seen=new Set(), links=[];
    for (const row of rows) for (const item of list(row.fields.links)) {
      const path=typeof item==="string" ? href(item) : object(item) ? href(item.path ?? pageById[item.page] ?? productById[item.product]) : null;
      if(path===null || seen.has(path)) continue;
      seen.add(path); links.push({path,title:pair(item?.label,titleFor(path))});
    }
    menus[location]=links;
  }
  const documents = Object.fromEntries(["Certificates","Catalogs"].map(module => [module,byModule(module).filter(r=>r.fields.approved===true && langs.includes(r.fields.language)).map(r=>({id:r.id,title:rowName(r),language:r.fields.language,file:mediaFor(r.fields.pdf,"application/pdf") || mediaFor(r.asset,"application/pdf"),issuer:str(r.fields.issuer),validUntil:str(r.fields.validUntil)})).filter(r=>r.file)]));
  const production = sorted([...byModule("Factory"),...byModule("Production")]).filter(r=>r.fields.path==="production").flatMap(r=>{
    const rows=list(r.fields.stages).filter(object);
    if(!rows.length&&r.fields.body)rows.push({heading:r,body:r.fields.body,media:r.fields.media});
    return rows.map((stage,i)=>({id:r.id+"-"+i,heading:pair(stage.heading,pair(stage.title,bundledHeading("production",i+1))),body:pair(stage.body,bundledBody("production",i+1)),image:mediaFor(stage.media)}));
  }).filter(s=>s.body);
  const contacts = ["links","contacts"].flatMap(k=>list(settings?.fields[k])).filter(x=>object(x) && x.approved===true && str(x.url) && /^(https:\/\/[^\s]+|mailto:[^\s]+|tel:\+?[0-9]{6,20})$/i.test(x.url)).map(x=>({url:x.url,label:pair(x.label,{en:"Contact",ar:"تواصل",fr:"Contact",ru:"Контакты"})}));
  const seoRows = Object.fromEntries(byModule("SEO").filter(r=>publicPath(r.fields.path)!==null).map(r=>[r.fields.path,r]));
  const manifestPages = Object.fromEntries(list(manifest?.pages).filter(r=>object(r) && publicPath(r.path)!==null && pages[r.path]).map(r=>[r.path,r]));
  function translationReady(path,l){
    if(catalog.routes.includes(path))return catalogTranslationReady(catalog,path,l);
    if(news.routes.includes(path))return news.translationReady(path,l);
    if(path==="cookie-settings")return true;
    if(manufacturingPaths.includes(path)&&!pages[path])return true;
    if(l==="en"||l==="ar")return true;
    const field=(v,fallback)=>translatedField(v,fallback,l);
    const page=pages[path], dynamic=!routes.includes(path);
    if(page&&!field(page.fields.heading||page,bundledTitle(path)))return false;
    const sectionRows=page ? byModule("Sections").filter(r=>r.fields.path===path&&(!r.fields.page||r.fields.page===page.id)&&(!Array.isArray(page.fields.sections)||page.fields.sections.includes(r.id))) : [];
    for(const section of sectionRows) {
      const f=section.fields,pos=position(section)||1;
      if(f.body&&!field(f.body,bundledBody(path,pos)))return false;
      if(f.heading&&!field(f.heading,bundledHeading(path,pos)))return false;
      if(f.cta&&!field(f.cta,bundledCTA(path,pos)))return false;
    }
    for(const row of [...byModule("Banners"),...byModule("Sliders")].filter(r=>r.fields.path===path)){
      const f=row.fields,pos=position(row)||1;
      if(!field(f.heading||row,bundledHeading(path,pos))||(f.body&&!field(f.body,bundledBody(path,pos)))||(f.cta&&!field(f.cta,bundledCTA(path,pos))))return false;
    }
    const group=path.replace(/^drinks\//,"");
    const cat=categoryRows.find(r=>path==="drinks/"+r.fields.slug);
    if(cat&&(!field(cat,families[group])||(cat.fields.description&&!field(cat.fields.description,copy[group]))))return false;
    const productRow=productRows.find(r=>path===productById[r.id]);
    if(productRow){
      const fallback=bundledProduct(path),f=productRow.fields;
      if(!["n","sub","desc","pack"].every(k=>field(f[k]||(k==="n"?productRow:null),fallback?.[k])))return false;
    }
    const articleRow=byModule("Articles").find(r=>path==="articles/"+r.fields.slug);
    if(articleRow){
      const a=articleRow.fields[l], fallback=bundledArticle(path);
      const full=object(a)&&str(a.topic)&&str(a.title)&&str(a.intro)&&Array.isArray(a.sections)&&a.sections.length>0&&a.sections.every(s=>Array.isArray(s)&&s.length===2&&s.every(str));
      if(!full&&!(fallback&&["en","ar"].every(k=>JSON.stringify(articleRow.fields[k])===JSON.stringify(fallback[k]))))return false;
    }
    return !dynamic || (!!page && !!sectionRows.some(r=>genuine(r.fields.body,l)));
  }
  return {translationReady,connected,catalog,news,finalNav,finalMode, brand:brandName, labels:localLabels, families:liveFamilies, categoryDescriptions, categoryImages, products:[], articles:[], films,
    pageRecords:pages, sections,banners,sliders, pageFilms, menus,documents,production,contacts, seoRows,manifestPages,
    logo:mediaFor(settings?.fields.logo), routes:[...routeSet], livePaths:[...livePaths], titleFor, mediaFor};
}

export const getPublicSite = cache(async () => {
  const [result,news]=await Promise.all([loadFeed(),loadNewsEditorial()]);
  return projectPublicSite(result.records,result.manifest,result.connected,news);
});

export function pageContent(site,path,l) {
  const page=site.pageRecords[path], section=site.sections[path]?.[0], banner=site.banners[path]?.[0];
  return { title:banner?.heading?.[l] || (page ? pair(page.fields.heading,rowName(page,bundledTitle(path)))?.[l] : null) || null,
    body:section?.body?.[l] || banner?.body?.[l] || null,
    image:banner?.image || site.mediaFor(page?.asset) || section?.image || null,
    cta:banner?.cta?.[l] || section?.cta?.[l] || null, link:banner?.link ?? section?.link ?? null,
  };
}

export function contentReady(site,path,l) {
  if(isRetiredPage(path))return false;
  if(path==="news")return site.news?.active===true;
  if(site.catalog?.routes.includes(path))return path!=="products"||site.catalog.menu.length>0;
  if(site.news?.routes.includes(path))return true;
  if(["cookie-settings","sitemap","trade/thank-you"].includes(path))return true;
  if(path==="quality-certifications"&&site.documents?.Certificates?.some(x=>x.language===l&&x.file))return true;
  if(!site.pageRecords[path])return false;
  if(!path)return !!(site.films.length||(site.sections[""]||[]).some(b=>b.body?.[l]||b.image));
  return !!((site.sections[path]||[]).some(b=>b.body?.[l]||b.image)||(site.banners[path]||[]).some(b=>b.body?.[l]||b.image)||(site.pageFilms?.[path]||[]).length||(path==="catalogs"&&site.documents.Catalogs.some(d=>d.language===l&&d.file)));
}
export const pendingCopy=localized(l=>({en:"Coming soon. Content will be available after approval.",ar:"قريباً. سيُتاح المحتوى بعد اعتماده.",fr:"Bientôt. Le contenu sera disponible après validation.",ru:"Скоро. Материалы будут доступны после утверждения."})[l]);
export function publicRouteTitle(site,path,l){
  if(path==="")return site.pageRecords[""]?site.titleFor("")?.[l]||"MIVAN":"MIVAN";
  if(path==="news"||path==="articles"||path.startsWith("articles/"))return site.news?.byPath[path]?.content?.[l]?.title||NAV.news[l];
  if(path==="drinks"||path.startsWith("drinks/"))return NAV.products[l];
  if(path==="production")return NAV.technology[l];
  if(path==="quality")return NAV["quality-certifications"][l];
  if(path==="story")return site.pageRecords[path]?site.titleFor(path)?.[l]||NAV["our-story"][l]:NAV["our-story"][l];
  if(path==="manufacturing-technology")return NAV.technology[l];
  if(site.catalog?.routes.includes(path)||site.news?.routes.includes(path)||site.pageRecords[path])return site.titleFor(path)?.[l]||"MIVAN";
  return NAV[path]?.[l]||site.titleFor(path)?.[l]||"MIVAN";
}
export function pageSeo(site,path,l) {
  const manifest=site.manifestPages[path], row=site.seoRows[path], page=site.pageRecords[path], f=row?.fields||{};
  let canonical=publicPath(f.canonicalPath ?? f.canonical) ?? path;
  // Accept manifest path, not its hostname (the frontend's configured public origin is authoritative).
  try {
    const raw=new URL(manifest?.languages?.[l]?.canonical);
    const prefix="/"+l+"/";
    if(raw.pathname.startsWith(prefix)) canonical=publicPath(raw.pathname.slice(prefix.length).replace(/\/$/,"")) ?? canonical;
  } catch {}
  if (!site.routes.includes(canonical)) canonical=path;
  const ready=contentReady(site,path,l);
  const inactiveLegacyNews=site.finalMode&&!site.news?.active&&(path==="news"||path==="articles"||path.startsWith("articles/"));
  const manifestTitle=(l==="en"||l==="ar"||genuine(f.title,l)||genuine(row,l)||genuine(page?.fields.heading,l)||genuine(page,l))?str(manifest?.languages?.[l]?.title):null;
  const dynamicTitle=site.catalog?.routes.includes(path)?catalogTitle(site.catalog,path,l):site.news?.routes.includes(path)?(site.news.byPath[path]?.seoTitle?.[l]||site.news.titleFor(path)?.[l]):null;
  const title=ready?(dynamicTitle||manifestTitle||(row?pair(f.title,rowName(row))?.[l]:null)||(page?pair(page.fields.heading,rowName(page))?.[l]:null)||publicRouteTitle(site,path,l)):publicRouteTitle(site,path,l);
  const manifestDescription=(l==="en"||l==="ar"||genuine(f.description,l))?str(manifest?.languages?.[l]?.description):null;
  const description=ready?((site.catalog?.routes.includes(path)?catalogDescription(site.catalog,path,l):site.news?.routes.includes(path)?site.news.descriptionFor(path,l):null)||manifestDescription||(row?pair(f.description)?.[l]:null)||pageContent(site,path,l).body||null):pendingCopy[l];
  let image=ready?(site.mediaFor(f.socialImage)||site.mediaFor(row?.asset)):null;
  if(ready&&!image){try{image=site.mediaFor(new URL(manifest?.languages?.[l]?.socialImage).pathname)}catch{}}
  const preview=process.env.MIVAN_QA_PREVIEW === "1" || process.env.VERCEL_ENV === "preview";
  const isCatalog=site.catalog?.routes.includes(path), isNews=site.news?.routes.includes(path), isManufacturing=manufacturingPaths.includes(path);
  const isLegacy=site.finalMode && (path==="production"||path==="quality"||path==="drinks"||path.startsWith("drinks/")||path==="articles"||path.startsWith("articles/"));
  const eligible=ready;
  const indexable=site.routes.includes(path)&&!isRetiredPage(path)&&!preview && !inactiveLegacyNews && !isLegacy && eligible && site.translationReady(path,l) && path!=="trade/thank-you" && page?.fields.indexable!==false && f.indexable!==false && f.robots?.index!==false && manifest?.indexable!==false && canonical===path;
  const follow=!isRetiredPage(path)&&!preview && f.robots?.follow!==false && manifest?.robots?.follow!==false;
  const modified=manifest?.lastModified || row?.updatedAt || page?.updatedAt;
  return {title,description,image,canonical,indexable,follow,lastModified:typeof modified==="string" && !Number.isNaN(Date.parse(modified)) ? modified : null,
    explicit:!!page || !!row || !!isCatalog || !!isNews || path==="cookie-settings",
    alternates:{...Object.fromEntries(langs.filter(lang=>site.translationReady(canonical,lang)).map(lang=>[lang,origin+url(lang,canonical)])),"x-default":origin+url("en",canonical)},
  };
}
