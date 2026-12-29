import SiteLink from "./SiteLink";
import { newsLabels, footerChannels } from "./news-content";
import { origin, url } from "./data";
function formattedDate(value,l){try{return new Intl.DateTimeFormat(l,{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"}).format(new Date(value));}catch{return "";}}
function Dates({a,l}){
 const L=newsLabels[l];
 return <div className="news-dates"><span>{L.published}: <time dateTime={a.publishedAt}>{formattedDate(a.publishedAt,l)}</time></span>{a.updatedAt&&a.updatedAt!==a.publishedAt&&<span>{L.updated}: <time dateTime={a.updatedAt}>{formattedDate(a.updatedAt,l)}</time></span>}</div>;
}
function Card({a,l,news}){
 const category=news.categories.find(c=>c.slug===a.category);
 return <article className="news-card"><SiteLink href={url(l,a.path)}><img src={a.image} alt="" width="420" height="280" loading="lazy"/><div><p className="news-kicker">{category?.labels[l]}</p><h2>{a.content[l].title}</h2><p>{a.summary?.[l]||a.content[l].intro}</p><time dateTime={a.publishedAt}>{formattedDate(a.publishedAt,l)}</time><span className="news-more">{newsLabels[l].read} →</span></div></SiteLink></article>;
}
function Related({a,l,news,site}){
 const L=newsLabels[l],related=news.articles.filter(x=>a.relatedArticleIds.includes(x.id)&&x.id!==a.id);
 const products=a.relatedProducts.filter(p=>site.routes.includes(p));
 return <>{a.modules.relatedArticles&&related.length>0&&<section className="news-related"><h2>{L.related}</h2><div className="news-list">{related.map(x=><Card key={x.id} a={x} l={l} news={news}/>)}</div></section>}
 {a.modules.relatedProducts&&products.length>0&&<section className="news-related"><h2>{L.products}</h2><ul>{products.map(path=><li key={path}><SiteLink href={url(l,path)}>{site.titleFor(path)?.[l]||path}</SiteLink></li>)}</ul></section>}</>;
}
function Share({a,l}){
 const href=origin+url(l,a.path), title=a.content[l].title, subject=encodeURIComponent(title), encoded=encodeURIComponent(href);
 return <section className="news-related"><h2>{newsLabels[l].share}</h2><div className="news-share"><SiteLink href={"https://www.facebook.com/sharer/sharer.php?u="+encoded} target="_blank" rel="noopener noreferrer">Facebook</SiteLink><SiteLink href={"https://x.com/intent/tweet?url="+encoded+"&text="+subject} target="_blank" rel="noopener noreferrer">X</SiteLink><SiteLink href={"mailto:?subject="+subject+"&body="+encoded}>Email</SiteLink></div></section>;
}
export function NewsInsights({l,path,site}){
 const news=site.news,L=newsLabels[l], a=news?.byPath[path],category=news?.categoryAt(path);
 if(!news?.active)return null;
 if(a){
 const article=a.content[l],cat=news.categories.find(c=>c.slug===a.category);
 return <div className="news-page"><nav className="news-crumb" aria-label={L.news}><SiteLink href={url(l,"news")}>{L.news}</SiteLink>{cat&&<><span> / </span><SiteLink href={url(l,"news/category/"+cat.slug)}>{cat.labels[l]}</SiteLink></>}</nav>
 <article className="news-article"><header>{a.modules.category&&<p className="news-kicker">{cat?.labels[l]}</p>}<h1>{article.title}</h1>{a.modules.dates&&<Dates a={a} l={l}/>}</header>
 {a.modules.cover&&<img className="news-hero-image" src={a.image} alt="" width="1000" height="550"/>}
 {a.modules.summary&&a.summary?.[l]&&<p className="news-summary">{a.summary[l]}</p>}
 <div className="news-body"><p>{article.intro}</p>{article.sections.map(([head,body],i)=><section key={i}><h2>{head}</h2><p>{body}</p></section>)}</div>
 {a.modules.media&&a.media.length>0&&<div className="news-media">{a.media.map((m,i)=>m.type==="image"?<img key={i} src={m.src} alt="" loading="lazy"/>:<video key={i} src={m.src} controls preload="metadata"/>)}</div>}
 {a.modules.sources&&a.sources.length>0&&<section className="news-related"><h2>{L.sources}</h2><ul>{a.sources.map(s=><li key={s.url}><SiteLink href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</SiteLink></li>)}</ul></section>}
 {a.modules.tags&&a.tags?.some(t=>t[l])&&<ul className="news-tags" aria-label={{en:"Tags",ar:"الوسوم",fr:"Mots-clés",ru:"Теги"}[l]}>{a.tags.filter(t=>t[l]).map((t,i)=><li key={i}>{t[l]}</li>)}</ul>}
 {a.modules.share&&<Share a={a} l={l}/>}
 </article><Related a={a} l={l} site={site} news={news}/></div>;
 }
 const rows=category?news.articles.filter(a=>a.category===category.slug):news.articles;
 return <section className="news-page"><header className="news-header"><p className="news-kicker">MIVAN</p><h1>{category?.labels[l]||L.news}</h1></header>
 <nav className="news-tabs" aria-label={L.news}><SiteLink href={url(l,"news")} aria-current={!category?"page":undefined}>{L.all}</SiteLink>{news.categories.map(c=><SiteLink href={url(l,"news/category/"+c.slug)} aria-current={c.slug===category?.slug?"page":undefined} key={c.slug}>{c.labels[l]}</SiteLink>)}</nav>
 {rows.length?<div className="news-list">{rows.map(a=><Card a={a} key={a.id} l={l} news={news}/>)}</div>:<p className="news-empty">{L.empty}</p>}</section>;
}
const logos={
 email:<><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></>,
 instagram:<><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7"/><circle cx="17.5" cy="6.8" r="1" fill="currentColor"/></>,
 facebook:<path fill="currentColor" d="M14.2 21v-8h2.7l.4-3h-3.1V8c0-.9.3-1.6 1.6-1.6h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.3 1.5-4.3 4.4v2H8v3h2.7v8z"/>,
 tiktok:<path fill="currentColor" d="M15 3h3c.25 2.4 1.5 4 4 4.8V11c-2-.1-3.5-.7-4.6-1.7v6.2a5.8 5.8 0 1 1-6-5.8v3.2a2.6 2.6 0 1 0 2.6 2.6V3z"/>,
 snapchat:<path fill="currentColor" d="M12 2.8c-3.4 0-5.4 2.2-5.4 5.5v3L4 10.1c-.7-.3-1.3.8-.5 1.5l2.2 1.3c-.9 2.3-2.5 3.2-3.4 3.5-.5.2-.3.8.2 1l2.8.7.7 1.5c2-.4 3 .3 4 .9 1.3.8 2.7.8 4 0 1-.6 2-1.3 4-.9l.7-1.5 2.8-.7c.5-.2.7-.8.2-1-.9-.3-2.5-1.2-3.4-3.5l2.2-1.3c.8-.7.2-1.8-.5-1.5l-2.6 1.2v-3c0-3.3-2-5.5-5.4-5.5z"/>,
 x:<path fill="currentColor" d="M4 3h5l4.3 6L18.6 3H21l-6.5 7.7L21 21h-5l-4.7-6.7L5.5 21H3l7-8.3L4 3zm3.3 1.8 9.7 14.4h1.8L9 4.8z"/>
};
const channelLabels={instagram:"Instagram",facebook:"Facebook",x:"X",email:"Email"};
const unavailableLabels={en:"Official link not available yet",ar:"الرابط الرسمي غير متاح بعد",fr:"Lien officiel pas encore disponible",ru:"Официальная ссылка пока недоступна"};
const emailLabels={en:"Sales email",ar:"البريد الإلكتروني للمبيعات",fr:"E-mail commercial",ru:"Электронная почта отдела продаж"};
export function SocialLinks({l,links=[],contacts=[]}){
 const channels=footerChannels(links,contacts);
 return <div className="footer-channels" role="group" aria-label={newsLabels[l].follow}>
   {channels.map(({platform,url:href})=>{
     const title=platform==="email"?emailLabels[l]:channelLabels[platform];
     const icon=<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{logos[platform]}</svg>;
     return href?<SiteLink className="footer-channel" key={platform} data-platform={platform} href={href} title={title} aria-label={title} {...(platform==="email"?{}:{target:"_blank",rel:"noopener noreferrer"})}>{icon}</SiteLink>:
       <span key={platform} className="footer-channel unavailable" data-platform={platform} role="img" aria-label={title+" — "+unavailableLabels[l]} title={title+" — "+unavailableLabels[l]}>{icon}</span>;
   })}
 </div>;
}
