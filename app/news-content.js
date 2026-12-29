export const newsLanguages=["en","ar","fr","ru"];
export const newsRoot="news";
export const newsLabels={
  en:{news:"News & Insights",all:"All news",read:"Read more",published:"Published",updated:"Updated",related:"Related articles",products:"Related products",sources:"Sources",share:"Share",follow:"Follow Us",empty:"More news will appear here when available."},
  ar:{news:"الأخبار والرؤى",all:"جميع الأخبار",read:"اقرأ المزيد",published:"تاريخ النشر",updated:"آخر تحديث",related:"مقالات ذات صلة",products:"منتجات ذات صلة",sources:"المصادر",share:"مشاركة",follow:"تابعونا",empty:"ستظهر المزيد من الأخبار هنا عند توفرها."},
  fr:{news:"Actualités et perspectives",all:"Toutes les actualités",read:"Lire la suite",published:"Publié",updated:"Mis à jour",related:"Articles associés",products:"Produits associés",sources:"Sources",share:"Partager",follow:"Suivez-nous",empty:"D’autres actualités seront disponibles prochainement."},
  ru:{news:"Новости и аналитика",all:"Все новости",read:"Подробнее",published:"Опубликовано",updated:"Обновлено",related:"Связанные статьи",products:"Связанные продукты",sources:"Источники",share:"Поделиться",follow:"Следите за нами",empty:"Здесь появятся новые публикации."}
};
const SLUG=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const list=x=>Array.isArray(x)?x:[];
const text=x=>typeof x==="string"&&x.trim()?x.trim():null;
const map=x=>x&&typeof x==="object"&&!Array.isArray(x);
const localized=(v)=>map(v)&&text(v.en)&&text(v.ar)?Object.fromEntries(newsLanguages.map(l=>[l,text(v[l])||text(v.en)])):null;
export const isNewsPath=p=>p===newsRoot||p.startsWith(newsRoot+"/");
export const validHTTPS=x=>{
  try{const u=new URL(x);return u.protocol==="https:"&&!u.username&&!u.password&&u.hostname&&u.port===""&&x.length<=2048 ? u.href:null;}catch{return null;}
};
const hosts={instagram:["instagram.com"],tiktok:["tiktok.com"],snapchat:["snapchat.com"],facebook:["facebook.com"],x:["x.com","twitter.com"]};
function socialLink(x){
  const href=validHTTPS(x?.url),platform=x?.platform;
  if(!href||!hosts[platform]||x.active===false)return null;
  const u=new URL(href);
  return hosts[platform].some(h=>u.hostname===h||u.hostname.endsWith("."+h))&&u.pathname!=="/"?{platform,url:href,position:Number.isSafeInteger(x.position)?x.position:0}:null;
}
export function normalizeSocialLinks(input) {
  const links=list(input).map(socialLink).filter(Boolean).sort((a,b)=>a.position-b.position);
  return links.filter((x,i)=>links.findIndex(y=>y.platform===x.platform)===i);
}
// Exactly four compact footer channels chosen by the MIVAN site owner.
export function footerChannels(links=[],contacts=[]){
  const approved=normalizeSocialLinks(links);
  const sales=list(contacts).find(c=>c?.url==="mailto:sales@mivan.om");
  return ["instagram","facebook","x","email"].map(platform=>({
    platform,url:platform==="email"?(sales?.url||null):(approved.find(x=>x.platform===platform)?.url||null)
  }));
}
function getBase(){
  try{
    const u=new URL(process.env.MIVAN_API_URL||"");
    if(!["https:","http:"].includes(u.protocol)||u.username||u.password||u.search||u.hash||!["","/","/api/v1","/api/v1/"].includes(u.pathname))return null;
    if(u.protocol==="http:"&&!["localhost","127.0.0.1","[::1]"].includes(u.hostname))return null;
    return u.origin+"/api/v1/editorial/";
  }catch{return null;}
}
export async function loadNewsEditorial(){
  const base=getBase();if(!base)return {};
  const request=async path=>{try{const r=await fetch(base+path+"/",{cache:"no-store",headers:{Accept:"application/json"},signal:AbortSignal.timeout(3500)});return r.ok?await r.json():null;}catch{return null;}};
  const [news,social]=await Promise.all([request("news"),request("social")]);
  return {news,social};
}
const date=v=>text(v)&&/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(v)&&Number.isFinite(Date.parse(v))?v:null;
export function projectNewsEditorial(feed={}, {mediaFor=()=>null,productById={}}={}){
  const activeFlag=feed?.news?.active===true;
  const categories=list(feed?.news?.categories).filter(x=>x&&x.active!==false&&SLUG.test(x.slug||"")&&localized(x.labels)).map(x=>({slug:x.slug,labels:localized(x.labels),position:Number.isSafeInteger(x.position)?x.position:0})).sort((a,b)=>a.position-b.position);
  const known=new Set(categories.map(x=>x.slug)), seen=new Set(),articles=[];
  for(const record of list(feed?.news?.articles)){
    const f=record?.fields,e=record?.editorial;
    if(!f||!e||record.status!=="published"||record.module!=="Articles"||!UUID.test(record.id||"")||!SLUG.test(f.slug||"")||seen.has(f.slug)||!known.has(e.category))continue;
    const validLocale=x=>map(x)&&text(x.title)&&text(x.intro)&&Array.isArray(x.sections)&&x.sections.length&&x.sections.every(s=>Array.isArray(s)&&s.length===2&&s.every(text));
    if(!validLocale(f.en)||!validLocale(f.ar)||!date(e.publishedAt)||Date.parse(e.publishedAt)>Date.now())continue;
    const content=Object.fromEntries(newsLanguages.map(l=>[l,validLocale(f[l])?f[l]:f.en]));
    const translated=Object.fromEntries(newsLanguages.map(l=>[l,!!validLocale(f[l])&&(!e.summary?.en||!!text(e.summary?.[l]))&&(!e.seoTitle?.en||!!text(e.seoTitle?.[l]))&&(!e.seoDescription?.en||!!text(e.seoDescription?.[l]))]));
    const summary=localized(e.summary);
    const resolvedMedia=list(e.media).flatMap(id=>{const img=mediaFor(id,"image/"); if(img)return [{type:"image",src:img}];const vid=mediaFor(id,"video/mp4");return vid?[{type:"video",src:vid}]:[];});
    const main=mediaFor(f.image,"image/")||mediaFor(record.asset,"image/");
    if(!main)continue;
    const m=map(e.modules)?e.modules:{};
    const modules=Object.fromEntries(["category","dates","cover","summary","media","sources","relatedArticles","relatedProducts","share","tags"].map(k=>[k,m[k]!==false]));
    const sources=list(e.sources).filter(x=>text(x?.label)&&validHTTPS(x?.url)).map(x=>({label:text(x.label),url:validHTTPS(x.url)}));
    const tags=list(e.tags).filter(x=>map(x)&&text(x.en)&&text(x.ar)).map(x=>Object.fromEntries(newsLanguages.map(l=>[l,text(x[l])||null])));
    const a={tags,id:record.id,slug:f.slug,path:"news/"+f.slug,category:e.category,content,translated,summary,seoTitle:localized(e.seoTitle),seoDescription:localized(e.seoDescription),image:main,publishedAt:date(e.publishedAt),updatedAt:date(e.updatedAt),media:resolvedMedia,sources,modules,relatedArticleIds:list(e.relatedArticles).filter(x=>UUID.test(x)),relatedProducts:list(e.relatedProducts).filter(x=>UUID.test(x)&&typeof productById[x]==="string").map(x=>productById[x])};
    seen.add(f.slug);articles.push(a);
  }
  articles.sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)||a.slug.localeCompare(b.slug));
  const links=normalizeSocialLinks(feed?.social?.links);
  const active=activeFlag&&articles.length>0;
  const routes=active?[newsRoot,...categories.map(x=>"news/category/"+x.slug),...articles.map(x=>x.path)]:[];
  const visibleArticles=active?articles:[];
  const visibleCategories=active?categories:[];
  const byPath=Object.fromEntries(visibleArticles.map(a=>[a.path,a]));
  const categoryAt=path=>visibleCategories.find(c=>path==="news/category/"+c.slug);
  const titleFor=path=>byPath[path]?Object.fromEntries(newsLanguages.map(l=>[l,byPath[path].content[l].title])):categoryAt(path)?.labels||Object.fromEntries(newsLanguages.map(l=>[l,newsLabels[l].news]));
  return {active,categories:visibleCategories,articles:visibleArticles,links,routes,byPath,categoryAt,titleFor,descriptionFor:(p,l)=>byPath[p]?.seoDescription?.[l]||byPath[p]?.summary?.[l]||byPath[p]?.content?.[l]?.intro||null,translationReady:(p,l)=>byPath[p]?byPath[p].translated[l]:true};
}
