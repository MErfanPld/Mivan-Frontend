import { choose, url } from "./data";

export function ContentBlock({ l, block }) {
  if (!block.heading?.[l] && !block.body?.[l] && !block.image) return null;
  return <section className="section center narrow cms-published-block">
    {block.image && <img src={block.image} alt="" loading="lazy" style={{width:"100%",maxHeight:560,objectFit:"contain",margin:"0 auto 2rem"}} />}
    {block.heading?.[l] && <h2>{block.heading[l]}</h2>}
    {block.body?.[l] && <p className="body-copy">{block.body[l]}</p>}
    {block.cta?.[l] && block.link !== null && <a className="button outlined" href={url(l,block.link)}>{block.cta[l]}</a>}
  </section>;
}
export function PublishedBlocks({ l, site, path, skipFirst=false }) {
  const sections=site.sections[path] || [];
  const banners=site.banners[path] || [];
  const sliders=site.sliders[path] || [];
  const home=path==="";
  const blocks=[...sections.slice(home ? Math.min(sections.length,site.films.length) : skipFirst ? 1:0),...banners.slice(1),...sliders];
  return blocks.map(block=><ContentBlock key={block.id} l={l} block={block}/>);
}
export function VerifiedDocuments({l,items}) {
  const docs=(items || []).filter(r=>r.language===l);
  if(!docs.length) return null;
  return <ul className="cms-document-list" style={{listStyle:"none",padding:0,maxWidth:640,margin:"2rem auto"}}>
    {docs.map(doc=><li key={doc.id} style={{padding:"1rem",borderBottom:"1px solid currentColor"}}>
      <h3>{doc.title[l]}</h3>
      {doc.issuer && <p>{doc.issuer}</p>}
      {doc.validUntil && <p>{choose(l,"Validity date","تاريخ الصلاحية")}: <time dateTime={doc.validUntil}>{doc.validUntil}</time></p>}
      <a className="button outlined" href={doc.file} download>{choose(l,"Download PDF","تحميل PDF")}</a>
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
    {ingredients.length>0 && <tr><th scope="row">{choose(l,"Ingredients","المكوّنات")}</th><td>{ingredients.join(" · ")}</td></tr>}
    {nutrients.map((row,i)=><tr key={"nutrient-"+i}><th scope="row">{row.name} <small>({choose(l,"per","لكل")} {row.basis})</small></th><td>{row.value} {row.unit}</td></tr>)}
    {!ingredients.length && !nutrients.length && <tr><th scope="row">{choose(l,"Nutrition and ingredients","القيم الغذائية والمكونات")}</th><td>{choose(l,"Refer to the current product packaging.","يرجى الرجوع إلى ملصق العبوة الحالية.")}</td></tr>}
  </>;
}
