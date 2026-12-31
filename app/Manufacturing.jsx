import SiteLink from "./SiteLink";
import { manufacturingLabels, manufacturingPaths } from "./manufacturing-copy.js";
import { url } from "./data.js";
import { pageContent } from "./public-content.js";
import { Film } from "./interactions";
import "./manufacturing.css";

export function Manufacturing({ l, path, site }) {
  const local=manufacturingLabels[l] || manufacturingLabels.en;
  const current=pageContent(site,path,l);
  const heroImage=site.banners[path]?.[0]?.image||site.mediaFor(site.pageRecords[path]?.asset)||null;
  const fallbackTranslation=(l==="fr"||l==="ru")&&!site.translationReady(path,l);
  const blocks=(site.sections[path]||[]).filter(s=>s.heading?.[l]&&s.body?.[l]);
  // Only immutable published projections: no employer draft or unapproved assets.
  const films=site.pageFilms?.[path] || [];
  const film=films.find(f=>f.src);
  const certificates=path==="quality-certifications" ? (site.documents?.Certificates||[]).filter(doc=>doc.language===l&&doc.file) : [];
  return <div className="manufacturing-page">
    <section className="manufacturing-hero section center">
      <p className="eyebrow">{local.root} · MIVAN</p>
      <h1>{current.title || local[path]}</h1>
      {film ? <div className="manufacturing-film"><Film l={l} src={film.src} mobile={film.mobile} poster={film.poster} mobilePoster={film.mobilePoster}/></div> :
        heroImage ? <img className="manufacturing-hero-image" src={heroImage} alt="" /> : null}
    </section>
    <nav className="manufacturing-nav" aria-label={local.root}>
      {manufacturingPaths.filter(p=>site.routes.includes(p)).map(p=><SiteLink href={url(l,p)} key={p} aria-current={p===path?"page":undefined}>{local[p]}</SiteLink>)}
    </nav>
    <div className="manufacturing-blocks">
      {fallbackTranslation&&<p className="manufacturing-translation-note" role="note">{local.translationPending}</p>}
      {blocks.length ? blocks.map((s,i)=><section className="manufacturing-block" key={s.id||i}>
        <div className="manufacturing-number" aria-hidden="true">{String(i+1).padStart(2,"0")}</div>
        <div>
          <h2>{s.heading[l]}</h2>
          {s.image && <img className="manufacturing-block-image" src={s.image} alt="" loading="lazy"/>}
          {s.video && <video className="manufacturing-block-image" src={s.video} controls preload="metadata" playsInline/>}
          {s.body[l].split(/\n\n+/).filter(Boolean).map((text,j)=><p key={j}>{text}</p>)}
        </div>
      </section>) : !certificates.length && <div className="manufacturing-pending section center"><p>{local.pending}</p></div>}
      {certificates.length>0 && <section className="manufacturing-certificates"><h2>{local[path]}</h2><ul>{certificates.map(c=><li key={c.id}><SiteLink href={c.file} rel="noopener noreferrer" target="_blank">{c.title?.[l] || local[path]} (PDF)</SiteLink>{c.issuer && <span>{c.issuer}</span>}{c.validUntil && <time dateTime={c.validUntil}>{c.validUntil}</time>}</li>)}</ul></section>}
    </div>
  </div>;
}
