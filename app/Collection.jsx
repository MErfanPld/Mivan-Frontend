import SiteLink from "./SiteLink";
import { families, labels, choose, products, media, productImage, productURL, url } from "./data";
import { copy, familyImage, taste } from "./editorial";
import { CollectionSlider } from "./CollectionSlider";

/**
 * Brand-owned photography with a repeated, magazine-style overlapping
 * composition. The link wraps both picture and copy for a single focus stop.
 */
export function RefinedRangeLinks({ l, site }) {
  const groups = site?.families || families, L = site?.labels?.[l] || labels[l];
  return (
    <div className="refined-range-links">
      {Object.entries(groups).map(([group, family]) => (
        <SiteLink
          className="refined-range-row"
          key={group}
          href={url(l, "drinks/" + group)}
          data-family={group}
        >
          <figure className="refined-range-image">
            {(site?.categoryImages?.[group] || (families[group] && media(familyImage(group)))) && <img src={site?.categoryImages?.[group] || media(familyImage(group))} alt="" loading="lazy" />}
          </figure>
          <div className="refined-range-panel">
            <p className="eyebrow">MIVAN</p>
            <h2>{family[l]}</h2>
            <p className="refined-range-description">{site?.categoryDescriptions?.[group]?.[l] || copy[group]?.[l] || ""}</p>
            <span className="text-link">{L.explore}</span>
          </div>
        </SiteLink>
      ))}
    </div>
  );
}

export function CompleteCollection({ l, exclude, title, site }) {
  const L=site?.labels?.[l] || labels[l];
  if(site?.finalMode){
    const approved=site.catalog?.products||[];
    return <section className="complete-collection center">
      <p className="eyebrow">MIVAN</p><h2>{title || choose(l,"Explore Products","استكشف المنتجات","Explorer les produits","Посмотреть продукцию")}</h2>
      {approved.length>0&&<div className="collection-shelf">{approved.filter(p=>p.id!==exclude).map(p=><SiteLink className="shelf-card" key={p.id} href={url(l,p.path)}>{(p.media?.[0]||p.skus?.[0]?.media?.[0])&&<img src={p.media?.[0]||p.skus[0].media[0]} alt="" loading="lazy"/>}<span>{p.name[l]||p.name.en}</span></SiteLink>)}</div>}
      <SiteLink className="button outlined complete-collection-link" href={url(l,"products")}>{L.all}</SiteLink>
    </section>;
  }
  const featured = (site?.products || products).filter(
    (p) => p.slug !== exclude && p.slug !== exclude?.slug,
  );
  return (
    <section className="complete-collection center">
      <p className="eyebrow">MIVAN</p>
      <h2>
        {title || choose(l, "The complete collection", "مجموعة ميوان الكاملة", "La collection complète", "Полная коллекция")}
      </h2>
      <CollectionSlider l={l} items={featured} />
      <SiteLink className="button outlined complete-collection-link" href={url(l, "drinks")}>
        {L.all}
      </SiteLink>
    </section>
  );
}

const editorialPhoto = {
  original: "film-story.webp",
  limona: "mivan-citrus-editorial.webp",
  menta: "mivan-citrus-editorial.webp",
  colamo: "mivan-citrus-editorial.webp",
  vitavan: "film-trade.webp",
};

export function CategoryLifestyle({ l, group, site }) {
  const malt = group === "malt", family=site?.families?.[group] || families[group], L=site?.labels?.[l] || labels[l];
  const supplied=site?.categoryImages?.[group];
  const image=supplied?.startsWith("/api/v1/media/") ? supplied : (families[group] && media(malt ? "film-story.webp" : "mivan-citrus-editorial.webp")) || supplied;
  if(!image || !family) return null;
  return (
    <section className="category-lifestyle" data-family={group}>
      <img
        src={image}
        alt={family[l]}
        loading="lazy"
      />
      <div className="category-lifestyle-copy">
        <p className="eyebrow">MIVAN</p>
        <h2>{family[l]}</h2>
        <SiteLink className="button" href={url(l, "drinks")}>{L.all}</SiteLink>
      </div>
    </section>
  );
}

/**
 * Editorial set of three authentic product/label images. Photos of the
 * collection are presented as such; individual pack images and label detail
 * identify the selected product without inventing tasting/nutrition claims.
 */
export function ProductLifestyle({ l, p }) {
  const scene=p.details?.[0] || (p.asset && editorialPhoto[p.asset] ? media(editorialPhoto[p.asset]) : null);
  const detail=p.details?.[1] || (p.asset && editorialPhoto[p.asset] ? media(p.asset === "original" ? "film-collection.webp" : editorialPhoto[p.asset]) : null);
  if(!scene || !productImage(p)) return null;
  return (
    <section className="product-lifestyle" data-product={p.asset} style={{ "--tone": p.color }}>
      <figure className="lifestyle-picture lifestyle-pack">
        <img
          src={productImage(p)}
          alt={p.n[l]}
          loading="lazy"
        />
        <figcaption className="lifestyle-caption">
          <span>{p.n[l]}</span>
          <small>{p.pack[l]}</small>
        </figcaption>
      </figure>
      <figure className="lifestyle-picture lifestyle-scene">
        <img
          src={scene}
          alt={choose(l, "Mivan beverage collection", "مجموعة مشروبات ميوان", "Collection de boissons Mivan", "Коллекция напитков Mivan")}
          loading="lazy"
        />
      </figure>
      {detail && <figure className="lifestyle-picture lifestyle-label">
        <img
          src={detail}
          alt={choose(l, "Packaging detail", "تفاصيل العبوة", "Détail de l’emballage", "Детали упаковки") + " · " + p.n[l]}
          loading="lazy"
        />
      </figure>}
      <div className="lifestyle-note" aria-hidden="true">
        <span>MIVAN</span>
        <span>{(p.taste || taste[p.asset] || p.sub)[l]}</span>
      </div>
    </section>
  );
}
