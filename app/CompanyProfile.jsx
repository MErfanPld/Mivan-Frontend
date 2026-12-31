import SiteLink from "./SiteLink";
import { companyProfile, aboutPaths } from "./company-profile.js";
import { choose, url, media } from "./data";
import { Banner } from "./Editorial";
import { Film } from "./interactions";
import { CompleteCollection } from "./Collection";
import Inquiry from "./Inquiry";
import { pageContent } from "./public-content";

function Paragraphs({ body }) {
  return String(body || "").split(/\n\n+/).filter(Boolean).map((paragraph,i) =>
    paragraph.startsWith("• ") ? <ul key={i}>{paragraph.split(/\n/).map((line,j)=><li key={j}>{line.replace(/^• /,"")}</li>)}</ul> :
    <p key={i} style={{whiteSpace:"pre-line"}}>{paragraph}</p>);
}

export function CompanyProfile({ l, path, site }) {
  const local=companyProfile.pages[path];
  const published=(site.sections[path]||[]).filter(s=>s.heading?.[l]&&s.body?.[l]);
  const imported=published.length>0;
  const current=pageContent(site,path,l);
  const title=current.title || local.title[l];
  const blocks=published;
  const t=(...values)=>choose(l,...values);
  const approved=(site.contacts||[]).filter(c=>c.url.startsWith("mailto:"));
  // The client supplied these four department emails in the brief, but required
  // final confirmation. Only render approved CMS channels as links. Until then,
  // keep the supplied emails out of publicly actionable contact listings.
  const contactURL=(address)=>approved.find(c=>c.url===address);
  const channels=companyProfile.contacts.map(c=>contactURL(c.url)).filter(Boolean);
  return <>
    {path==="story" ? <Banner l={l} title={title} tag={companyProfile.about[l]} image={imported && current.image || "film-story.webp"} kind="info-cover info-story"/> :
    <section className="company-profile-hero section center">
      <p className="eyebrow">{companyProfile.about[l]} · MIVAN</p>
      <h1>{title}</h1>
      {site.seoRows[path]?.fields?.description?.[l]&&<p>{site.seoRows[path].fields.description[l]}</p>}
    </section>}
    {path!=="contact"&&<nav className="company-about-links" aria-label={companyProfile.about[l]}>
      {aboutPaths.filter(k=>k!=="contact"&&site.routes.includes(k)).map(k=><SiteLink key={k} href={url(l,k)} aria-current={k===path?"page":undefined}>{companyProfile.pages[k].title[l]}</SiteLink>)}
    </nav>}
    <div className={"company-profile-body "+(path==="story"?"company-story":"")}>
      {blocks.map((block,i)=><section className="company-profile-block" key={block.id||i}>
        <p className="eyebrow" aria-hidden="true">{String(i+1).padStart(2,"0")}</p>
        <div>
          <h2>{block.heading[l]}</h2>
          {block.image && <img src={block.image} alt="" loading="lazy"/>}
          <Paragraphs body={block.body[l]} />
          {path==="story" && i===1 && <div className="company-story-film"><Film l={l} src={media("film-story.mp4")} poster={media("film-story.webp")} mobile={media("film-story-mobile.mp4")} mobilePoster={media("film-story-mobile.webp")}/></div>}
          {path==="careers" && contactURL("mailto:hr@mivan.om") && <SiteLink className="button outlined" href="mailto:hr@mivan.om">hr@mivan.om</SiteLink>}
          {path==="business-partnerships" && contactURL("mailto:sales@mivan.om") && <SiteLink className="button outlined" href="mailto:sales@mivan.om">sales@mivan.om</SiteLink>}
          {path==="contact" && i===2 && <div className="company-contact-directory">{channels.map(c=><SiteLink key={c.url} href={c.url}><strong>{c.label[l]}</strong><bdi>{c.url.slice(7)}</bdi></SiteLink>)}</div>}
        </div>
      </section>)}
    </div>
    {path==="story" && <CompleteCollection l={l} site={site}/>}
    {path==="contact" || path==="business-partnerships" ? <section id="inquiry" className="section center narrow">
      <h2>{t("Send an inquiry","أرسل استفسارًا","Envoyer une demande","Отправить запрос")}</h2><Inquiry l={l} route={path==="contact"?"contact":"trade"}/>
    </section> : path==="careers" && !contactURL("mailto:hr@mivan.om") ? <section className="section center"><SiteLink className="button outlined" href={url(l,"contact")}>{companyProfile.pages.contact.title[l]}</SiteLink></section> : null}
  </>;
}
