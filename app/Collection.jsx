import { families, labels, choose, products, media, productURL, url } from "./data";
import { copy, familyImage, taste } from "./editorial";
import { CollectionSlider } from "./CollectionSlider";

/**
 * Brand-owned photography with a repeated, magazine-style overlapping
 * composition. The link wraps both picture and copy for a single focus stop.
 */
export function RefinedRangeLinks({ l }) {
  return (
    <div className="refined-range-links">
      {Object.entries(families).map(([group, family]) => (
        <a
          className="refined-range-row"
          key={group}
          href={url(l, "drinks/" + group)}
          data-family={group}
        >
          <figure className="refined-range-image">
            <img src={media(familyImage(group))} alt="" loading="lazy" />
          </figure>
          <div className="refined-range-panel">
            <p className="eyebrow">MIVAN</p>
            <h2>{family[l]}</h2>
            <p className="refined-range-description">{copy[group][l]}</p>
            <span className="text-link">{labels[l].explore}</span>
          </div>
        </a>
      ))}
    </div>
  );
}

export function CompleteCollection({ l, exclude, title }) {
  const featured = products.filter(
    (p) => p.slug !== exclude && p.slug !== exclude?.slug,
  );
  return (
    <section className="complete-collection center">
      <p className="eyebrow">MIVAN</p>
      <h2>
        {title || choose(l, "The complete collection", "مجموعة ميوان الكاملة")}
      </h2>
      <CollectionSlider l={l} items={featured} />
      <a className="button outlined complete-collection-link" href={url(l, "drinks")}>
        {labels[l].all}
      </a>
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

export function CategoryLifestyle({ l, group }) {
  const malt = group === "malt";
  return (
    <section className="category-lifestyle" data-family={group}>
      <img
        src={media(malt ? "film-story.webp" : "mivan-citrus-editorial.webp")}
        alt={families[group][l]}
        loading="lazy"
      />
      <div className="category-lifestyle-copy">
        <p className="eyebrow">MIVAN</p>
        <h2>{families[group][l]}</h2>
        <a className="button" href={url(l, "drinks")}>{labels[l].all}</a>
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
  return (
    <section className="product-lifestyle" data-product={p.asset} style={{ "--tone": p.color }}>
      <figure className="lifestyle-picture lifestyle-pack">
        <img
          src={media("cut-" + p.asset + ".webp")}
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
          src={media(editorialPhoto[p.asset])}
          alt={choose(l, "Mivan beverage collection", "مجموعة مشروبات ميوان")}
          loading="lazy"
        />
      </figure>
      <figure className="lifestyle-picture lifestyle-label">
        <img
          src={media(p.asset === "original" ? "film-collection.webp" : editorialPhoto[p.asset])}
          alt={choose(l, "Packaging detail", "تفاصيل العبوة") + " · " + p.n[l]}
          loading="lazy"
        />
      </figure>
      <div className="lifestyle-note" aria-hidden="true">
        <span>MIVAN</span>
        <span>{taste[p.asset][l]}</span>
      </div>
    </section>
  );
}
