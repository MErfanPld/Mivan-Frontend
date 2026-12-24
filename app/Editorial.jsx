import {
  labels,
  choose,
  products,
  productURL,
  media,
  url,
  families,
  information,
  more,
  brand,
} from "./data";
import { copy, pages, taste, featurePaths, familyImage } from "./editorial";
import { ProductGallery, FlavourFinder, Film } from "./interactions";
import Inquiry from "./Inquiry";
export function Banner({ l, image, title, tag, kind = "", children }) {
  return (
    <section className={"cover " + kind}>
      <img
        src={media(image)}
        width="1440"
        height="900"
        alt=""
        fetchPriority="high"
      />
      <div className="scrim" />
      <div className="cover-copy">
        <p className="eyebrow">{tag}</p>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
export function PairPhotos({ a, b }) {
  return (
    <div className="offset-photos">
      {[a, b].map((x) => (
        <img key={x} src={media(x)} alt="" loading="lazy" />
      ))}
    </div>
  );
}
export function Range({ l, group }) {
  const items = products.filter((p) => p.group === group);
  return (
    <>
      <section className="white-stage">
        <div>
          <h1 className="eyebrow">{families[group][l]}</h1>
          <p>{copy[group][l]}</p>
        </div>
        <div className="still-life">
          {items.slice(0, 2).map((p) => (
            <img
              src={media("cut-" + p.asset + ".webp")}
              key={p.slug}
              alt={p.n[l]}
            />
          ))}
        </div>
      </section>
      <nav className="chips range-tabs" aria-label={families[group][l]}>
        {items.map((p) => (
          <a key={p.slug} href={"#" + p.slug}>
            {p.n[l]}
          </a>
        ))}
      </nav>
      {items.map((p) => (
        <section
          className="product-hero range-item"
          id={p.slug}
          key={p.slug}
          style={{ "--tone": p.color }}
        >
          <div className="product-lead">
            <h2>
              <a href={productURL(l, p)}>{p.n[l]}</a>
            </h2>
            <p className="eyebrow">{families[group][l]}</p>
            <p className="big-sub">{p.desc[l]}</p>
            <span className="taste">{taste[p.asset][l]}</span>
            <a className="text-link" href={productURL(l, p)}>
              {copy.discover[l]}
            </a>
          </div>
          <ProductGallery l={l} p={p} />
        </section>
      ))}
      <div className="section center">
        <a className="button" href={url(l, "drinks")}>
          {labels[l].all}
        </a>
      </div>
    </>
  );
}
export function RangeLinks({ l }) {
  return Object.entries(families).map(([k, name]) => (
    <a className="collection-row" key={k} href={url(l, "drinks/" + k)}>
      <div>
        <h2>{name[l]}</h2>
        <p className="eyebrow">MIVAN</p>
        <p>{copy[k][l]}</p>
        <span className="text-link">{labels[l].explore}</span>
      </div>
      <img src={media(familyImage(k))} alt={name[l]} loading="lazy" />
    </a>
  ));
}
export function TradeRows({ l }) {
  return (
    <div className="trade-rows">
      {featurePaths.map((r, i) => {
        const item = information(l, r);
        return (
          <section className="trade-row" key={r}>
            <img
              src={media(
                [
                  "film-story-mobile.webp",
                  "mivan-original-editorial.webp",
                  "film-collection-mobile.webp",
                  "mivan-citrus-editorial.webp",
                ][i],
              )}
              alt=""
              loading="lazy"
            />
            <div>
              <p className="eyebrow">{pages[r]?.name[l] || labels[l].trade}</p>
              <h2>{item[1]}</h2>
              <p>{item[2]}</p>
              <a className="button" href={url(l, r)}>
                {copy.discover[l]}
              </a>
            </div>
          </section>
        );
      })}
    </div>
  );
}
export function Contact({ l, topic = "contact" }) {
  return (
    <>
      <section className="contact-intro">
        <div>
          <p className="eyebrow">{labels[l].contact}</p>
          <h1>{copy.contact[l]}</h1>
          <p>{information(l, "contact")[2]}</p>
        </div>
      </section>
      <div className="form-band">
        <Inquiry l={l} route={topic} />
      </div>
    </>
  );
}
export function Special({ l, route }) {
  const p = pages[route],
    L = labels[l],
    ask = (
      <a className="button" href="#inquiry">
        {copy.start[l]}
      </a>
    );
  if (route === "experience")
    return (
      <>
        <Banner
          l={l}
          kind="experience"
          title={p.title[l]}
          image={p.image}
          tag="MIVAN"
        >
          <p>{p.body[l]}</p>
          <a className="button filled" href="#flavours">
            {copy.discover[l]}
          </a>
        </Banner>
        <FlavourFinder l={l} />
      </>
    );
  if (route === "trade/thank-you")
    return (
      <>
        <img className="receipt-image" src={media(p.image)} alt="" />
        <section className="receipt center">
          <h1 className="eyebrow">{p.title[l]}</h1>
          <p>{p.body[l]}</p>
          <a className="text-link" href={url(l)}>
            {copy.home[l]}
          </a>
        </section>
      </>
    );
  const exporting = route === "trade/export";
  return (
    <>
      {exporting ? (
        <>
          <section className="white-stage">
            <div>
              <h1 className="eyebrow">{p.title[l]}</h1>
              <p>{p.body[l]}</p>
              {ask}
            </div>
            <div className="still-life">
              <img src={media(p.image)} alt={products[0].n[l]} />
            </div>
          </section>
          <section className="screen">
            <Film
              l={l}
              src={media("film-trade.mp4")}
              poster={media("film-trade.webp")}
              mobile={media("film-trade-mobile.mp4")}
              mobilePoster={media("film-trade-mobile.webp")}
            />
          </section>
        </>
      ) : (
        <>
          <Banner
            kind="info-trade"
            l={l}
            image={p.image}
            tag={p.name[l]}
            title={p.title[l]}
          />
          <section className="section narrow center">
            <p>{p.body[l]}</p>
            {ask}
          </section>
        </>
      )}
      <section className="section center portfolios">
        <h2 className="eyebrow">{L.drinks}</h2>
        <div className="portfolio">
          {products.map((x) => (
            <a
              key={x.slug}
              style={{ "--tone": x.color }}
              href={productURL(l, x)}
            >
              <img
                alt=""
                src={media("cut-" + x.asset + ".webp")}
                loading="lazy"
              />
              <span>{x.n[l]}</span>
            </a>
          ))}
          <a href={url(l, "catalogs")}>{more(l)[3][1]}</a>
        </div>
      </section>
      <section id="inquiry" className="form-band">
        <h2 className="eyebrow">{copy.start[l]}</h2>
        <Inquiry l={l} route={exporting ? "trade" : "distribution"} />
      </section>
    </>
  );
}
export function BrandPage({ l, route }) {
  const x = information(l, route),
    L = labels[l],
    isTrade = route === "trade",
    story = route === "story",
    factory = route === "production",
    quality = route === "quality";
  const heading = Object.fromEntries(more(l))[route] || L[route];
  return (
    <>
      <Banner
        l={l}
        kind={"info-cover info-" + route}
        image={
          story ? "film-story.webp" : factory ? "film-collection.webp" : x[0]
        }
        tag={heading === x[1] ? brand[l] : heading}
        title={x[1]}
      />
      <section className="section center narrow intro">
        {(story || factory) && <h2 className="eyebrow">{heading}</h2>}
        <p>{x[2]}</p>
      </section>
      {isTrade ? (
        <>
          <TradeRows l={l} />
          <section className="form-band" id="inquiry">
            <h2 className="eyebrow">{copy.start[l]}</h2>
            <Inquiry l={l} route="trade" />
          </section>
        </>
      ) : quality ? (
        <section className="section quality-note center">
          <h2 className="eyebrow">{copy.request[l]}</h2>
          <p>{copy.quality[l]}</p>
          <p>
            {choose(
              l,
              "No verified files available yet.",
              "لا توجد ملفات معتمدة متاحة حالياً.",
            )}
          </p>
          <a className="button" href={url(l, "contact")}>
            {L.contact}
          </a>
        </section>
      ) : (
        <>
          <PairPhotos
            a={story ? "mivan-original-editorial.webp" : "film-trade.webp"}
            b={
              story
                ? "mivan-citrus-editorial.webp"
                : "film-collection-mobile.webp"
            }
          />
          <section className="section center narrow">
            <h2 className="eyebrow">{factory ? copy.formats[l] : L.drinks}</h2>
            <p>{factory ? copy.process[l] : copy.story[l]}</p>
            <a
              className="button"
              href={url(l, factory ? "quality" : "production")}
            >
              {factory ? more(l)[1][1] : x[4]}
            </a>
          </section>
          {story && (
            <figure className="serve">
              <img
                src={media("film-trade.webp")}
                alt={L.drinks}
                loading="lazy"
              />
            </figure>
          )}
        </>
      )}
    </>
  );
}
