import Inquiry from "../../Inquiry";
import { more, homeFilms, information, origin, notices } from "../../data";
import { notFound } from "next/navigation";
import { Navigation, Language, Film, ProductGallery } from "../../interactions";
import {
  base,
  brand,
  media,
  url,
  families,
  products,
  productURL,
  choose,
  labels,
  routes,
} from "../../data";
import { articles } from "../../articles";
export const dynamicParams = false;
export function generateStaticParams() {
  return ["en", "ar"].flatMap((lang) =>
    routes.map((p) => ({ lang, paths: p ? p.split("/") : [] })),
  );
}
const m = media;
const pick = choose;
function buttons(l) {
  const L = labels[l];
  return [
    ["drinks", L.drinks],
    ["story", L.story],
    ["articles", L.articles],
    ["trade", L.trade],
    ["contact", L.contact],
  ];
}
function titleFor(l, r) {
  const article = articles.find((a) => r === "articles/" + a.slug);
  if (article) return article[l].title;
  const pr = products.find((p) => r === "drinks/" + p.group + "/" + p.slug);
  if (pr) return pr.n[l];
  return (
    Object.fromEntries([
      ...buttons(l),
      ...more(l),
      ["", "Mivan"],
      ["production", pick(l, "Production", "الإنتاج")],
      ["privacy", pick(l, "Privacy", "الخصوصية")],
      ["terms", pick(l, "Terms", "الشروط")],
      ["cookies", pick(l, "Cookies", "ملفات تعريف الارتباط")],
      ["sitemap", pick(l, "Sitemap", "خريطة الموقع")],
    ])[r] ??
    families[r.split("/").pop()]?.[l] ??
    "Mivan"
  );
}
export async function generateMetadata({ params }) {
  const { lang, paths } = await params;
  const r = (paths || []).join("/"),
    title = titleFor(lang, r) + " | Golden Wave",
    canonical = origin + url(lang, r),
    a = articles.find((x) => r === "articles/" + x.slug),
    p = products.find((x) => r === "drinks/" + x.group + "/" + x.slug),
    description =
      a?.[lang].intro ||
      p?.desc[lang] ||
      information(lang, r)?.[2] ||
      title + " · " + brand[lang];
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { en: origin + url("en", r), ar: origin + url("ar", r) },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: a ? "article" : "website",
      images: [
        origin +
          m(
            a?.image ||
              (p
                ? "cut-" + p.asset + ".webp"
                : "mivan-original-editorial.webp"),
          ),
      ],
    },
  };
}
function FeatureCards({ l }) {
  return (
    <div className="feature-grid">
      {[
        [
          "story",
          "mivan-original-editorial.webp",
          pick(l, "The company", "عن الشركة"),
          pick(
            l,
            "Meet the company behind Mivan.",
            "تعرّف على الشركة التي تقف وراء ميوان.",
          ),
        ],
        [
          "production",
          "film-trade.webp",
          pick(l, "Production", "الإنتاج"),
          pick(l, "From flavour to bottle.", "من النكهة إلى العبوة."),
        ],
        [
          "drinks",
          "mivan-citrus-editorial.webp",
          pick(l, "The collection", "مجموعة ميوان"),
          pick(l, "Find a drink to explore.", "اختر مشروباً لاكتشافه."),
        ],
      ].map(([dest, image, t, d]) => (
        <a href={url(l, dest)} className="feature" key={dest}>
          <img src={m(image)} alt="" width="440" height="440" loading="lazy" />
          <div>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
function Home({ l }) {
  return (
    <>
      <div className="home-scenes">
        {homeFilms.map((s, i) => (
          <section
            className={"screen screen-" + s.art}
            key={s.id}
            id={"scene-" + i}
          >
            <Film
              l={l}
              src={m("film-" + s.art + ".mp4")}
              mobile={m("film-" + s.art + "-mobile.mp4")}
              mobilePoster={m("film-" + s.art + "-mobile.webp")}
              poster={m("film-" + s.art + ".webp")}
              eager={i === 0}
            />
            <nav className="scene-nav" aria-label={labels[l].menu}>
              {homeFilms.map((f, n) => (
                <a
                  href={"#scene-" + n}
                  aria-label={f[l][0]}
                  key={f.id}
                  aria-current={n === i ? "step" : undefined}
                />
              ))}
            </nav>
            <div className="screen-copy">
              <p className="eyebrow">{s[l][0]}</p>
              {i === 0 ? <h1>{s[l][1]}</h1> : <h2>{s[l][1]}</h2>}
              <a className="button filled" href={url(l, s.id)}>
                {s[l][2]}
              </a>
            </div>
          </section>
        ))}
      </div>
      <section className="section center" id="explore">
        <p className="eyebrow">{brand[l]}</p>
        <h2>{labels[l].other}</h2>
        <FeatureCards l={l} />
      </section>
      <section className="section center journal-home" id="articles">
        <p className="eyebrow">{pick(l, "The Mivan journal", "مجلة ميوان")}</p>
        <h2>{labels[l].articles}</h2>
        <ArticleGrid l={l} />
        <a className="button outlined" href={url(l, "articles")}>
          {pick(l, "View all articles", "عرض كل المقالات")}
        </a>
      </section>
    </>
  );
}
function Products({ l, group }) {
  let L = labels[l];
  return (
    <>
      <section className={"cover catalog-cover " + (group || "")}>
        <img
          src={m(
            group === "malt"
              ? "mivan-original-editorial.webp"
              : "mivan-citrus-editorial.webp",
          )}
          alt=""
          width="1350"
          height="1123"
        />
        <div className="scrim"></div>
        <div className="cover-copy">
          <p className="eyebrow">{L.drinks}</p>
          <h1>
            {group
              ? families[group][l]
              : pick(l, "The Mivan collection", "مجموعة ميوان")}
          </h1>
        </div>
      </section>
      <section className="collection">
        <nav className="chips" aria-label={L.drinks}>
          <a className={!group ? "selected" : ""} href={url(l, "drinks")}>
            {L.all}
          </a>
          {Object.keys(families).map((g) => (
            <a
              className={group === g ? "selected" : ""}
              key={g}
              href={url(l, "drinks/" + g)}
            >
              {families[g][l]}
            </a>
          ))}
        </nav>
        {!group &&
          Object.entries(families).map(([k, name]) => (
            <a className="collection-row" key={k} href={url(l, "drinks/" + k)}>
              <div>
                <h2>{name[l]}</h2>
                <p className="eyebrow">MIVAN</p>
                <p>
                  {products
                    .filter((p) => p.group === k)
                    .map((p) => p.n[l])
                    .join(" · ")}
                </p>
                <span className="text-link">{L.explore}</span>
              </div>
              <img
                src={m(
                  k === "malt"
                    ? "mivan-original-editorial.webp"
                    : "mivan-citrus-editorial.webp",
                )}
                alt={name[l]}
                loading="lazy"
              />
            </a>
          ))}
        <div className="products">
          {products
            .filter((p) => !group || p.group === group)
            .map((p) => (
              <a className="product-card" href={productURL(l, p)} key={p.slug}>
                <div className="product-photo" style={{ "--tone": p.color }}>
                  <img
                    src={m("cut-" + p.asset + ".webp")}
                    width="260"
                    height="310"
                    alt={p.n[l]}
                    loading="lazy"
                  />
                </div>
                <h2>{p.n[l]}</h2>
                <p>{p.sub[l]}</p>
              </a>
            ))}
        </div>
      </section>
    </>
  );
}
function Product({ l, p }) {
  const related = [
    ...products.filter((x) => x.slug !== p.slug && x.group === p.group),
    ...products.filter((x) => x.group !== p.group),
  ].slice(0, 3);
  return (
    <>
      <section className="product-hero" style={{ "--tone": p.color }}>
        <div className="product-lead">
          <h1>{p.n[l]}</h1>
          <a className="eyebrow" href={url(l, "drinks/" + p.group)}>
            {families[p.group][l]}
          </a>
          <p className="big-sub">{p.desc[l]}</p>
        </div>
        <ProductGallery l={l} p={p} />
      </section>
      <figure className="serve">
        <img
          src={m(
            p.group === "malt"
              ? "film-story.webp"
              : "mivan-citrus-editorial.webp",
          )}
          alt={p.n[l]}
          loading="lazy"
        />
      </figure>
      <section className="section center narrow" id="flavour">
        <p className="eyebrow">{pick(l, "Flavour", "النكهة")}</p>
        <h2>{p.sub[l]}</h2>
        <a className="text-link" href={url(l, "drinks/" + p.group)}>
          {families[p.group][l]}
        </a>
      </section>
      <section className="pair">
        <div className="pair-image" style={{ "--tone": p.color }}>
          <img
            src={m(
              p.group === "malt"
                ? "mivan-original-editorial.webp"
                : "mivan-citrus-editorial.webp",
            )}
            width="700"
            height="670"
            alt=""
          />
        </div>
        <div className="pair-copy">
          <p className="eyebrow">
            {pick(l, "Serving suggestion", "اقتراح التقديم")}
          </p>
          <h2>{pick(l, "Enjoy chilled", "يُقدّم بارداً")}</h2>
          <p>
            {pick(
              l,
              "Serve chilled over ice, or enjoy directly from the pack.",
              "يُقدّم بارداً مع الثلج أو يُشرب مباشرة من العبوة.",
            )}
          </p>
        </div>
      </section>
      <section className="section center narrow facts">
        <p className="eyebrow">
          {pick(l, "Product information", "معلومات المنتج")}
        </p>
        <h2>{pick(l, "Pack & nutrition", "العبوة والقيم الغذائية")}</h2>
        {process.env.NODE_ENV === "development" && (
          <p>
            {pick(
              l,
              "Pending verification: specifications, ingredients and nutrition.",
              "بانتظار التحقق من المواصفات والمكونات والقيم الغذائية.",
            )}
          </p>
        )}
        <dl>
          <div>
            <dt>{pick(l, "Format shown", "العبوة المعروضة")}</dt>
            <dd>{p.pack[l]}</dd>
          </div>
          <div>
            <dt>
              {pick(l, "Nutrition and ingredients", "القيم الغذائية والمكونات")}
            </dt>
            <dd>
              {pick(
                l,
                "Refer to the current product packaging.",
                "يرجى الرجوع إلى ملصق العبوة الحالية.",
              )}
            </dd>
          </div>
        </dl>
        <a className="button outlined" href={url(l, "trade")}>
          {labels[l].trade}
        </a>
      </section>
      <section className="section center related">
        <p className="eyebrow">{labels[l].drinks}</p>
        <h2>{pick(l, "Explore more of Mivan", "اكتشف المزيد من ميوان")}</h2>
        <div className="products">
          {related.map((x) => (
            <a className="product-card" href={productURL(l, x)} key={x.slug}>
              <div className="product-photo" style={{ "--tone": x.color }}>
                <img
                  src={m("cut-" + x.asset + ".webp")}
                  width="260"
                  height="310"
                  alt={x.n[l]}
                  loading="lazy"
                />
              </div>
              <h3>{x.n[l]}</h3>
              <p>{x.sub[l]}</p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
function Info({ l, route }) {
  const x = information(l, route);
  return (
    <>
      <section className={"cover info-cover info-" + route}>
        <img
          src={m(
            route === "story"
              ? "film-story.webp"
              : route === "production"
                ? "film-collection.webp"
                : x[0],
          )}
          alt=""
          width="1300"
          height="850"
        />
        <div className="scrim"></div>
        <div className="cover-copy">
          <p className="eyebrow">
            {["quality", "gallery", "catalogs"].includes(route)
              ? brand[l]
              : titleFor(l, route)}
          </p>
          <h1>{x[1]}</h1>
        </div>
      </section>
      <section className="section center narrow">
        <p className="body-copy">{x[2]}</p>
        {["trade", "contact"].includes(route) && (
          <Inquiry l={l} route={route} />
        )}
        {route === "gallery" && (
          <div className="photos">
            {products.map((p) => (
              <a href={productURL(l, p)} key={p.slug}>
                <img
                  loading="lazy"
                  src={m(
                    "label-" +
                      (p.asset === "original" ? "bottle" : p.asset) +
                      ".webp",
                  )}
                  alt={p.n[l]}
                />
                {p.n[l]}
              </a>
            ))}
          </div>
        )}
        {["quality", "catalogs"].includes(route) && (
          <p>
            {pick(
              l,
              "No verified files available yet.",
              "لا توجد ملفات معتمدة متاحة حالياً.",
            )}
          </p>
        )}
        <a className="button outlined" href={url(l, x[3])}>
          {x[4]}
        </a>
      </section>
      <section className="section center soft">
        <h2>{labels[l].other}</h2>
        <FeatureCards l={l} />
      </section>
    </>
  );
}
function ArticleGrid({ l }) {
  return (
    <div className="article-grid">
      {articles.map((a) => (
        <a
          className="article-card"
          href={url(l, "articles/" + a.slug)}
          key={a.slug}
        >
          <img
            src={m(a.image)}
            alt=""
            width="420"
            height="255"
            loading="lazy"
          />
          <div>
            <p className="eyebrow">{a[l].topic}</p>
            <h3>{a[l].title}</h3>
            <p className="article-intro">{a[l].intro}</p>
            <span className="article-read">
              {pick(l, "Read article", "اقرأ المقال")}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
function Journal({ l, article }) {
  if (!article)
    return (
      <>
        <section className="cover journal-cover">
          <img src={m("film-story.webp")} alt="" width="1100" height="620" />
          <div className="scrim"></div>
          <div className="cover-copy">
            <p className="eyebrow">MIVAN</p>
            <h1>{labels[l].articles}</h1>
          </div>
        </section>
        <section className="section">
          <h2 className="center">
            {pick(l, "The Mivan journal", "مجلة ميوان")}
          </h2>
          <ArticleGrid l={l} />
        </section>
      </>
    );
  const a = article[l];
  return (
    <article>
      <header className="section article-header">
        <a className="back" href={url(l, "articles")}>
          {labels[l].articles}
        </a>
        <p className="eyebrow">{a.topic}</p>
        <h1>{a.title}</h1>
        <p className="body-copy">{a.intro}</p>
      </header>
      <figure className="article-hero">
        <img src={m(article.image)} alt="" width="1100" height="620" />
      </figure>
      <div className="section article-body">
        {a.sections.map(([t, d]) => (
          <section key={t}>
            <h2>{t}</h2>
            <p>{d}</p>
          </section>
        ))}
        <a className="button outlined" href={url(l, article.link)}>
          {article.link === "trade" ? labels[l].trade : labels[l].explore}
        </a>
      </div>
    </article>
  );
}
function Utility({ l, route }) {
  return (
    <section className="section utility">
      <h1>{titleFor(l, route)}</h1>
      {route === "sitemap" ? (
        <ul>
          {routes
            .filter((x) => x && x !== "sitemap")
            .map((r) => (
              <li key={r}>
                <a href={url(l, r)}>{titleFor(l, r)}</a>
              </li>
            ))}
        </ul>
      ) : (
        <p>{pick(l, ...notices[route])}</p>
      )}
    </section>
  );
}
function Footer({ l, path }) {
  return (
    <footer>
      <img src={m("mivan-crest.webp")} alt={brand[l]} width="78" height="78" />
      <a
        href="#top"
        className="up"
        aria-label={pick(l, "Back to top", "إلى الأعلى")}
      ></a>
      <div className="foot-main">
        {buttons(l).map(([k, v]) => (
          <a key={k} href={url(l, k)}>
            {v}
          </a>
        ))}
        <Language l={l} paths={path} footer />
      </div>
      <div className="foot-extra">
        {more(l).map(([k, v]) => (
          <a key={k} href={url(l, k)}>
            {v}
          </a>
        ))}
      </div>
      <div className="foot-sub">
        {["privacy", "terms", "cookies", "sitemap"].map((k) => (
          <a key={k} href={url(l, k)}>
            {titleFor(l, k)}
          </a>
        ))}
      </div>
      <small>
        {brand[l]} · {labels[l].preview}
      </small>
    </footer>
  );
}
export default async function Page({ params }) {
  const { lang: l, paths } = await params;
  const path = (paths || []).join("/");
  if (!["en", "ar"].includes(l) || !routes.includes(path)) notFound();
  const p = products.find((x) => path === "drinks/" + x.group + "/" + x.slug);
  const journal = path === "articles" || path.startsWith("articles/");
  const article = articles.find((x) => path === "articles/" + x.slug);
  const utility = ["privacy", "terms", "cookies", "sitemap"].includes(path);
  let view = !path ? (
    <Home l={l} />
  ) : p ? (
    <Product l={l} p={p} />
  ) : path.startsWith("drinks") ? (
    <Products l={l} group={path.split("/")[1]} />
  ) : journal ? (
    <Journal l={l} article={article} />
  ) : utility ? (
    <Utility l={l} route={path} />
  ) : (
    <Info l={l} route={path} />
  );
  return (
    <>
      <Navigation l={l} paths={path} light={!!p || utility || !!article} />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": p
                ? "Product"
                : article
                  ? "Article"
                  : path
                    ? "WebPage"
                    : "Organization",
              name: path ? titleFor(l, path) : brand[l],
              headline: article?.[l].title,
              image: p ? origin + m("cut-" + p.asset + ".webp") : undefined,
              url: origin + url(l, path),
            }).replaceAll("<", "\\u003c"),
          }}
        />
        {view}
      </main>
      <Footer l={l} path={path} />
    </>
  );
}
