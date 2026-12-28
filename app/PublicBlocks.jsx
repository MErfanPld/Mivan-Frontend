import SiteLink from "./SiteLink";
import { Film } from "./interactions";
import { choose, url } from "./data";

export function ContentBlock({ l, block }) {
  if (!block.heading?.[l] && !block.body?.[l] && !block.image) return null;
  return <section className="section center narrow cms-published-block">
    {block.image && <img src={block.image} alt="" loading="lazy" style={{width:"100%",maxHeight:560,objectFit:"contain",margin:"0 auto 2rem"}} />}
    {block.heading?.[l] && <h2>{block.heading[l]}</h2>}
    {block.body?.[l] && <p className="body-copy">{block.body[l]}</p>}
    {block.cta?.[l] && block.link !== null && <SiteLink className="button outlined" href={url(l,block.link)}>{block.cta[l]}</SiteLink>}
  </section>;
}
export function editorialSection(site,path,position) {
  return (site?.sections?.[path] || []).slice(1).find(block=>block.position===position);
}
export function PublishedBlocks({ l, site, path, skipFirst=false }) {
  const sections=site.sections[path] || [];
  const banners=site.banners[path] || [];
  const sliders=site.sliders[path] || [];
  const home=path==="";
  const consumed=new Set(({story:[2,3],production:[2],quality:[2],trade:[2]}[path] || []).map(position=>editorialSection(site,path,position)?.id).filter(Boolean));
  const blocks=[...sections.slice(home ? Math.min(sections.length,site.films.length) : skipFirst ? 1:0).filter(block=>!consumed.has(block.id)),...banners.slice(1),...sliders];
  const featured=["story","trade","trade/export","trade/distribution"].includes(path);
  const films=(site.pageFilms?.[path]||[]).slice(featured?1:0);
  return <>{blocks.map(block=><ContentBlock key={block.id} l={l} block={block}/>)}{films.map((film,i)=><section key={film.src+"-"+i} className="brand-film-feature"><div className="brand-film-media"><Film l={l} src={film.src} mobile={film.mobile} poster={film.poster} mobilePoster={film.mobilePoster}/></div><div className="brand-film-caption narrow center"><h2>{film[l]?.[1]}</h2><SiteLink className="button outlined" href={url(l,film.id)}>{film[l]?.[2]}</SiteLink></div></section>)}</>;
}
export function VerifiedDocuments({l,items}) {
  const docs=(items || []).filter(r=>r.language===l);
  if(!docs.length) return null;
  return <ul className="cms-document-list" style={{listStyle:"none",padding:0,maxWidth:640,margin:"2rem auto"}}>
    {docs.map(doc=><li key={doc.id} style={{padding:"1rem",borderBottom:"1px solid currentColor"}}>
      <h3>{doc.title[l]}</h3>
      {doc.issuer && <p>{doc.issuer}</p>}
      {doc.validUntil && <p>{choose(l,"Validity date", "تاريخ الصلاحية", "Date de validité", "Срок действия")}: <time dateTime={doc.validUntil}>{doc.validUntil}</time></p>}
      <SiteLink className="button outlined" href={doc.file} download>{choose(l,"Download PDF", "تحميل PDF", "Télécharger le PDF", "Скачать PDF")}</SiteLink>
    </li>)}
  </ul>;
}
export function ProductSpecifications({ l, p }) {
  const packs=(p.packages||[]).filter(pkg=>pkg.name && pkg.size!==null && pkg.unit);
  const specs=(p.specifications||[]).filter(s=>s.verified===true);
  const nutrients=[];
  for(const s of specs) {
    const n=s.nutrition, basis=Array.isArray(n) ? s.servingBasis : n?.servingBasis;
    const rows=Array.isArray(n) ? n : n?.nutrients;
    if(basis && typeof basis.value==="number" && Number.isFinite(basis.value) && basis.value>0 && typeof basis.unit==="string" && Array.isArray(rows)) {
      for(const row of rows) if(row && typeof row.value==="number" && Number.isFinite(row.value) && row.value>=0 && typeof row.unit==="string") {
        const name=typeof row.name==="string" ? row.name : row.name?.[l];
        if(name) nutrients.push({name,value:row.value,unit:row.unit,basis:`${basis.value} ${basis.unit}`});
      }
    }
  }
  const ingredients=specs.map(s=>s.ingredients?.[l]).filter(v=>typeof v==="string" && v.trim());
  return <>
    {packs.map((pkg,i)=><tr key={"pack-"+i}><th scope="row">{pkg.name[l]}</th><td>{pkg.size} {pkg.unit}</td></tr>)}
    {ingredients.length>0 && <tr><th scope="row">{choose(l,"Ingredients", "المكوّنات", "Ingrédients", "Состав")}</th><td>{ingredients.join(" · ")}</td></tr>}
    {nutrients.map((row,i)=><tr key={"nutrient-"+i}><th scope="row">{row.name} <small>({choose(l,"per", "لكل", "pour", "на")} {row.basis})</small></th><td>{row.value} {row.unit}</td></tr>)}
    {!ingredients.length && !nutrients.length && <tr><th scope="row">{choose(l,"Nutrition and ingredients", "القيم الغذائية والمكونات", "Nutrition et ingrédients", "Пищевая ценность и состав")}</th><td>{choose(l,"Refer to the current product packaging.", "يرجى الرجوع إلى ملصق العبوة الحالية.", "Consultez les informations figurant sur l’emballage actuel.", "Смотрите информацию на текущей упаковке продукта.")}</td></tr>}
  </>;
}
