import SiteLink from "../../SiteLink";
import PublicPageView from "../../PublicPageView";
import {notFound,permanentRedirect} from "next/navigation";
import {CompanyProfile} from "../../CompanyProfile";
import {companyProfile} from "../../company-profile";
import FinalNavigation from "../../FinalNavigation";
import ProductCatalog from "../../ProductCatalog";
import {Manufacturing} from "../../Manufacturing";
import {manufacturingPaths} from "../../manufacturing-copy";
import {NewsInsights,SocialLinks} from "../../NewsInsights";
import {NAV} from "../../final-navigation";
import {isRetiredPage} from "../../retired-pages";
import {Film} from "../../interactions";
import {media,url,origin,choose,routes} from "../../data";
import {getPublicSite,pageContent,pageSeo,contentReady,publicRouteTitle,pendingCopy} from "../../public-content";
import {ContentBlock,VerifiedDocuments} from "../../PublicBlocks";
import Inquiry from "../../Inquiry";

export const dynamic="force-dynamic";
export const dynamicParams=true;
export function generateStaticParams(){return ["en","ar","fr","ru"].flatMap(lang=>routes.map(p=>({lang,paths:p?p.split("/"):[]})));}
const langs=["en","ar","fr","ru"];
const pick=choose;

export async function generateMetadata({params}){
 const {lang:l,paths}=await params;
 if(!langs.includes(l))return {};
 const path=(paths||[]).join("/");
 if(isRetiredPage(path))return {robots:{index:false,follow:false}};
 const site=await getPublicSite();
 if(!site.routes.includes(path))return {};
 const seo=pageSeo(site,path,l),current=pageContent(site,path,l),ready=contentReady(site,path,l);
 const baseTitle=seo.title||publicRouteTitle(site,path,l);
 const title=/\bMIVAN\b/i.test(baseTitle)?baseTitle:baseTitle+" | MIVAN";
 const canonical=origin+url(l,seo.canonical);
 const article=site.news?.byPath[path],product=site.catalog?.nodes[path]?.kind==="product"?site.catalog.nodes[path]:null;
 const description=ready?(seo.description||current.body||title):pendingCopy[l];
 const image=ready?(seo.image||current.image||article?.image||product?.media?.[0]||product?.skus?.[0]?.media?.[0]||null):null;
 return {robots:{index:seo.indexable,follow:seo.follow},title,description,alternates:{canonical,languages:seo.alternates},
  openGraph:{title,description,url:canonical,type:ready&&article?"article":"website",images:image?[origin+image]:[]}};
}
function PendingPage({l,path,site}){
 return <section className="section center utility" style={{minHeight:"55vh",display:"grid",alignContent:"center",gap:"1rem"}}>
  <p className="eyebrow">MIVAN</p><h1>{path?publicRouteTitle(site,path,l):site.brand[l]}</h1>
  <p>{pendingCopy[l]}</p><SiteLink className="button outlined" href={url(l)}>{NAV[""][l]}</SiteLink>
 </section>;
}
function Home({l,site}){
 const scenes=site.films,current=pageContent(site,"",l);
 if(!scenes.length)return <ApprovedPage l={l} path="" site={site}/>;
 const features=[["story","mivan-original-editorial.webp"],["manufacturing-technology","film-trade.webp"],["products","mivan-citrus-editorial.webp"]];
 return <>
  <div className="home-scenes">{scenes.map((s,i)=><section className={"screen screen-"+s.art} key={s.id+"-"+i} id={"scene-"+i}>
    <Film l={l} src={s.src} mobile={s.mobile} mobilePoster={s.mobilePoster} poster={i===0&&current.image?current.image:s.poster} eager={i===0}/>
    <nav className="scene-nav" aria-label={pick(l,"Home sections","أقسام الرئيسية","Sections de l’accueil","Разделы главной страницы")}>{scenes.map((f,n)=><SiteLink href={"#scene-"+n} aria-label={f[l][0]||f[l][1]} key={f.id+"-"+n} aria-current={n===i?"step":undefined}/>)}</nav>
    <div className="screen-copy">{s[l][0]&&<p className="eyebrow">{s[l][0]}</p>}{i===0?<h1>{s[l][1]}</h1>:<h2>{s[l][1]}</h2>}{s.id!==null&&s[l][2]&&<SiteLink className="button filled" href={url(l,s.id)}>{s[l][2]}</SiteLink>}</div>
  </section>)}</div>
  {(site.sections[""]||[]).filter(b=>!scenes.some(f=>f.position===b.position)).map(b=><ContentBlock key={b.id} l={l} block={b}/>)}
  <section className="section center" id="explore"><h2 className="eyebrow">{site.labels[l].other}</h2><div className="feature-grid">{features.map(([dest,image])=><SiteLink href={url(l,dest)} className="feature" key={dest}><img src={media(image)} alt="" width="440" height="440" loading="lazy"/><div><h3>{publicRouteTitle(site,dest,l)}</h3></div></SiteLink>)}</div></section>
 </>;
}
function ApprovedPage({l,path,site}){
 const title=publicRouteTitle(site,path,l),cur=pageContent(site,path,l);
 const blocks=[...(site.sections[path]||[]),...(site.banners[path]||[]),...(site.sliders[path]||[])];
 const docs=path==="catalogs"?site.documents.Catalogs:[];
 return <>
  <section className="section center"><p className="eyebrow">MIVAN</p><h1>{cur.title||title}</h1>{cur.image&&<img src={cur.image} alt="" style={{maxWidth:"100%",maxHeight:"70vh",objectFit:"contain"}}/>}</section>
  {blocks.map(b=><ContentBlock key={b.id} l={l} block={b}/>)}
  {(site.pageFilms[path]||[]).map((f,i)=><section className="section center" key={f.src+"-"+i}><Film l={l} src={f.src} mobile={f.mobile} poster={f.poster} mobilePoster={f.mobilePoster}/>{f[l]?.[1]&&<h2>{f[l][1]}</h2>}{f.id&&f[l]?.[2]&&<SiteLink className="button outlined" href={url(l,f.id)}>{f[l][2]}</SiteLink>}</section>)}
  {docs.length>0&&<VerifiedDocuments l={l} items={docs}/>}
  {["trade","trade/distribution","trade/export"].includes(path)&&<section className="section center narrow" id="inquiry"><h2>{pick(l,"Send an inquiry","أرسل استفسارًا","Envoyer une demande","Отправить запрос")}</h2><Inquiry l={l} route={path==="trade/distribution"?"distribution":"trade"}/></section>}
 </>;
}
function Sitemap({l,site}){
 // Home is removed from the header, not from the sitemap or its URL.
 const groups=[{path:"",title:NAV[""],children:[]},...site.finalNav.main];
 const listed=new Set();const scan=nodes=>nodes.forEach(n=>{listed.add(n.path);scan(n.children||[])});scan(groups);scan(site.finalNav.legal);
 const extra=site.routes.filter(p=>p&&p!=="sitemap"&&p!=="trade/thank-you"&&!listed.has(p)&&pageSeo(site,p,l).indexable);
 const links=nodes=><ul>{nodes.map(n=><li key={n.path}><SiteLink href={url(l,n.path)}>{n.title[l]||n.title.en}</SiteLink>{n.children?.length>0&&links(n.children)}</li>)}</ul>;
 return <section className="section utility"><h1>{NAV.sitemap[l]}</h1><nav className="sitemap-tree" aria-label={NAV.sitemap[l]}>{links(groups)}{links(site.finalNav.legal)}{extra.length>0&&<ul>{extra.map(p=><li key={p}><SiteLink href={url(l,p)}>{publicRouteTitle(site,p,l)}</SiteLink></li>)}</ul>}</nav></section>;
}
function ThankYou({l}){
 return <section className="section center utility"><h1>{pick(l,"Thank you","شكراً لكم","Merci","Спасибо")}</h1><SiteLink className="button outlined" href={url(l,"contact")}>{NAV.contact[l]}</SiteLink></section>;
}
function Footer({l,path,site}){
 const main=site.finalNav.main,legal=site.finalNav.legal;
 const contact=main.flatMap(n=>n.children||[]).find(n=>n.path==="contact");
 const links=contact&&!main.some(n=>n.path==="contact")?[...main,contact]:main;
 return <footer className="public-footer compact-footer">
  <div className="footer-primary">
   <SiteLink className="footer-brand" href={url(l)} aria-label={site.brand[l]}><img src={site.logo||media("mivan-crest.webp")} alt={site.brand[l]} width="58" height="58"/></SiteLink>
   <nav className="foot-main" aria-label={pick(l,"Footer navigation","قائمة التذييل","Navigation du pied de page","Навигация в подвале")}>{links.map(n=><SiteLink key={n.path} href={url(l,n.path)}>{n.title[l]||n.title.en}</SiteLink>)}</nav>
   <SocialLinks l={l} links={site.news?.links||[]} contacts={site.contacts}/>
  </div>
  <div className="footer-secondary">
   <small>{site.brand[l]}</small>
   <nav className="foot-sub" aria-label={pick(l,"Legal and sitemap","القانونية وخريطة الموقع","Mentions légales et plan du site","Правовая информация и карта сайта")}>{legal.map(n=><SiteLink key={n.path} href={url(l,n.path)}>{n.title[l]||n.title.en}</SiteLink>)}<SiteLink href={url(l,"sitemap")}>{NAV.sitemap[l]}</SiteLink></nav>
   <div className="footer-controls"><SiteLink href="#top" className="up" aria-label={pick(l,"Back to top","إلى الأعلى","Retour en haut","Вернуться наверх")}/></div>
  </div>
 </footer>;
}
export default async function Page({params}){
 const {lang:l,paths}=await params,path=(paths||[]).join("/");
 if(!langs.includes(l)||isRetiredPage(path))notFound();
 const site=await getPublicSite();
 if(!site.routes.includes(path))notFound();
 if(path==="production")permanentRedirect(url(l,"manufacturing-technology"));
 if(path==="drinks"||path.startsWith("drinks/")){const slug=path.split("/").at(-1),match=site.catalog.products.find(x=>x.path.endsWith("/product/"+slug));permanentRedirect(url(l,match?.path||"products"));}
 if(path==="articles"||path.startsWith("articles/")){const slug=path.split("/").at(-1),match=site.news.articles.find(x=>x.slug===slug);permanentRedirect(url(l,match?.path||"news"));}
 const seo=pageSeo(site,path,l),ready=contentReady(site,path,l),newCatalog=site.catalog.routes.includes(path),newNews=site.news.routes.includes(path);
 const view=newCatalog?<ProductCatalog l={l} catalog={site.catalog} path={path}/>:!ready?<PendingPage l={l} path={path} site={site}/>:!path?<Home l={l} site={site}/>:newNews?<NewsInsights l={l} path={path} site={site}/>:manufacturingPaths.includes(path)?<Manufacturing l={l} path={path} site={site}/>:path==="sitemap"?<Sitemap l={l} site={site}/>:path==="trade/thank-you"?<ThankYou l={l}/>:companyProfile.pages[path]?<CompanyProfile l={l} path={path} site={site}/>:<ApprovedPage l={l} path={path} site={site}/>;
 const article=site.news.byPath[path],product=site.catalog.nodes[path]?.kind==="product"?site.catalog.nodes[path]:null;
 const image=ready?(product?.media?.[0]||product?.skus?.[0]?.media?.[0]||article?.image||null):null;
 return <>
  {process.env.MIVAN_QA_PREVIEW!=="1"&&process.env.VERCEL_ENV!=="preview"&&<PublicPageView lang={l} path={path}/>}
  <FinalNavigation l={l} paths={path} siteNav={{labels:site.labels,brand:site.brand,logo:site.logo,tree:site.finalNav.main}} light={!!path||!ready}/>
  <main data-route={path||"home"} data-api-connected={site.connected?"true":"false"} data-content-source={ready?"published-api":"pending-approval"}>
    {ready&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":product?"Product":article?"Article":path?"WebPage":"Organization",name:path?publicRouteTitle(site,path,l):site.brand[l],headline:article?.content?.[l]?.title,datePublished:article?.publishedAt,dateModified:article?.updatedAt||article?.publishedAt,keywords:article?.tags?.map(t=>t[l]).filter(Boolean).join(", ")||undefined,image:image?origin+image:undefined,url:origin+url(l,seo.canonical)}).replaceAll("<","\\u003c")}}/>}
    {view}
  </main><Footer l={l} path={path} site={site}/>
 </>;
}
