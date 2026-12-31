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
export const MAIN_PATHS=['','story','products','manufacturing-technology','news','contact'];
export const ABOUT_PATHS=['story','company-profile','contact'];
export const MANUFACTURING_PATHS=['manufacturing-technology'];
export const LEGAL_PATHS=['privacy','terms'];
export const MAIN_MENU_NAME='MIVAN Final Main Navigation';
export const ABOUT_MENU_NAME='MIVAN Final About Us Navigation';
export const MANUFACTURING_MENU_NAME='MIVAN Final Manufacturing Navigation';
export const LEGAL_MENU_NAME='MIVAN Final Legal Footer';
const item=(path,title=NAV[path],children=[])=>({path,title,children});
// The owner has chosen an exact, stable public navigation. Old CMS entries
// remain in the database but cannot add extra links or deeper product menus.
export function buildFinalNavigation({catalog,news,paths=[]}){
  const allowed=new Set(paths.filter(p=>!isRetiredPage(p)));
  const defaultRows=(p,labels={})=>p.filter(x=>allowed.has(x)).map(x=>item(x,labels[x]||NAV[x]));
  const groups=(catalog?.menu||[]).filter(n=>allowed.has(n.path)).map(n=>({...n,children:[]}));
  return {main:defaultRows(MAIN_PATHS).map(n=>({...n,
    children:n.path==='story'?defaultRows(ABOUT_PATHS,{story:NAV['our-story']}):
      n.path==='products'?groups:
      n.path==='manufacturing-technology'?defaultRows(MANUFACTURING_PATHS,{'manufacturing-technology':NAV.technology}):n.path==='news'&&news?.active?(news.categories||[]).filter(c=>allowed.has('news/category/'+c.slug)).map(c=>item('news/category/'+c.slug,c.labels)):[]
  })),legal:defaultRows(LEGAL_PATHS)};
}
