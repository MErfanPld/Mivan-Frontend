import {isRetiredPage} from "./retired-pages.js";
// The employer's final navigation brief. Product branches are generated from
// the published catalog; no draft product, brand or SKU enters the menu.
const names=(en,ar,fr,ru)=>({en,ar,fr,ru});
export const NAV = {
  '':names('Home','الرئيسية','Accueil','Главная'),
  story:names('About Us','من نحن','À propos','О компании'),
  products:names('Products','المنتجات','Produits','Продукция'),
  'manufacturing-technology':names('Manufacturing','التصنيع','Fabrication','Производство'),
  news:names('News & Insights','الأخبار والرؤى','Actualités et perspectives','Новости и аналитика'),
  'our-story':names('Our Story','قصتنا','Notre histoire','Наша история'),
  'company-profile':names('Company Profile','نبذة عن الشركة','Présentation de l’entreprise','О компании'),
  'business-partnerships':names('Business Partnerships','الشراكات التجارية','Partenariats commerciaux','Деловые партнёрства'),
  careers:names('Careers','الفرص الوظيفية','Carrières','Карьера'),
  contact:names('Contact Us','تواصل معنا','Contactez-nous','Контакты'),
  technology:names('Manufacturing & Technology','التصنيع والتكنولوجيا','Fabrication et technologie','Производство и технологии'),
  'quality-certifications':names('Quality & Certifications','الجودة والشهادات','Qualité et certifications','Качество и сертификаты'),
  privacy:names('Privacy Policy','سياسة الخصوصية','Politique de confidentialité','Политика конфиденциальности'),
  terms:names('Terms & Conditions','الشروط والأحكام','Conditions générales','Условия использования'),
  cookies:names('Cookie Policy','سياسة ملفات تعريف الارتباط','Politique de cookies','Политика cookie'),
  'cookie-settings':names('Cookie Settings','إعدادات ملفات تعريف الارتباط','Paramètres des cookies','Настройки cookie'),
  sitemap:names('Sitemap','خريطة الموقع','Plan du site','Карта сайта'),
};
export const MAIN_PATHS=['story','products','manufacturing-technology','news'];
export const ABOUT_PATHS=['story','company-profile','careers','contact'];
export const MANUFACTURING_PATHS=['manufacturing-technology'];
export const LEGAL_PATHS=['privacy','terms'];
export const MAIN_MENU_NAME='MIVAN Final Main Navigation';
export const ABOUT_MENU_NAME='MIVAN Final About Us Navigation';
export const MANUFACTURING_MENU_NAME='MIVAN Final Manufacturing Navigation';
export const LEGAL_MENU_NAME='MIVAN Final Legal Footer';
const item=(path,title=NAV[path],children=[])=>({path,title,children});
const defaultRows=(paths,labels={})=>paths.map(p=>item(p,labels[p]||NAV[p]));
function configured(rows,name,defaults,{resolvePath,canExtend,titleFor}={}){
  const ids={
    [MAIN_MENU_NAME]:'74115f17-a9de-541e-9cdc-0a0f4fb8d5b0',
    [ABOUT_MENU_NAME]:'4f49b923-06f0-55ec-bad5-2b42b76d829c',
    [MANUFACTURING_MENU_NAME]:'525eae97-9e7b-5c12-a7fc-b32f66043f0e',
    [LEGAL_MENU_NAME]:'d1f5b254-7f86-535b-8eea-7088c974fde6',
  };
  const row=rows?.find(r=>r.id===ids[name])||rows?.find(r=>r.en===name);
  if(!row)return defaults;
  if (!Array.isArray(row.fields?.links))return defaults;
  // Accept the previous release during deployment, but respect the client's new CMS structure and subsequent edits.
  const signature=row.fields.links.map(x=>typeof x==='string'?x:x?.path).join('|');
  if(name===MAIN_MENU_NAME&&signature==='|products|news|story|contact')return defaults;
  if(name===ABOUT_MENU_NAME&&signature==='story|company-profile|business-partnerships|careers|manufacturing-technology|quality-certifications')return defaults;
  return row.fields.links.map((x,i)=>({x,i})).sort((a,b)=>(a.x?.position??a.i)-(b.x?.position??b.i)||a.i-b.i).map(({x})=>{
    if(x?.enabled===false)return null;
    const path=typeof x==='string'?x:(x?.path??resolvePath?.(x));
    if(typeof path!=='string')return null;
    const label=x?.label;
    const base=defaults.find(n=>n.path===path)||(canExtend?.(path)?item(path,titleFor?.(path)||label):null);
    if(!base?.title?.en||!base?.title?.ar)return null;
    return {...base,title:label?.en&&label?.ar?{...base.title,...Object.fromEntries(Object.entries(label).filter(([,v])=>typeof v==='string'&&v.trim()))}:base.title};
  }).filter(Boolean);
}
export function buildFinalNavigation({menuRecords=[],catalog,news,paths=[],pageById={},approvedPaths=[],titleFor}){
  const allowed=new Set(paths.filter(p=>!isRetiredPage(p))),approved=new Set(approvedPaths);
  const hiddenNews=p=>!news?.active&&p.startsWith('news/');
  const excludedHeader=p=>p===''||LEGAL_PATHS.includes(p)||p==='where-to-buy'||p.startsWith('where-to-buy/')||p==='trade/thank-you'||p==='articles'||p.startsWith('articles/')||p==='drinks'||p.startsWith('drinks/')||p==='quality'||p==='production';
  const valid=nodes=>nodes.filter(n=>allowed.has(n.path)&&!hiddenNews(n.path)).map(n=>({...n,children:valid(n.children||[])}));
  const options={resolvePath:x=>pageById[x?.page],canExtend:p=>allowed.has(p)&&approved.has(p)&&!excludedHeader(p)&&!hiddenNews(p),titleFor};
  const about=valid(configured(menuRecords,ABOUT_MENU_NAME,defaultRows(ABOUT_PATHS,{story:NAV['our-story']}),options));
  const manufacturing=valid(configured(menuRecords,MANUFACTURING_MENU_NAME,defaultRows(MANUFACTURING_PATHS,{'manufacturing-technology':NAV.technology}),options));
  const newsChildren=news?.active?valid((news.categories||[]).map(c=>item('news/category/'+c.slug,c.labels))):[];
  const raw=configured(menuRecords,MAIN_MENU_NAME,defaultRows(MAIN_PATHS),options);
  // The landing link is always public, even before editorial publication.
  if(!raw.some(n=>n.path==='news'))raw.push(item('news'));
  const menu=raw.filter(n=>!excludedHeader(n.path)).map(n=>({...n,children:n.path==='story'?about:n.path==='products'?valid(catalog?.menu||[]):n.path==='manufacturing-technology'?manufacturing:n.path==='news'?newsChildren:[]}));
  const legal=valid(configured(menuRecords,LEGAL_MENU_NAME,defaultRows(LEGAL_PATHS)));
  return {main:valid(menu),legal};
}
