import { CompanyProfile } from "../../CompanyProfile";
import { companyProfile } from "../../company-profile";
import {
  BrandPage,
  Contact,
  Range,
  Special,
  Banner,
} from "../../Editorial";
import { CompleteCollection, RefinedRangeLinks, ProductLifestyle } from "../../Collection";
import { copy, pages, taste, familyImage } from "../../editorial";
import { more, homeFilms, information, origin, notices } from "../../data";
import { notFound, permanentRedirect } from "next/navigation";
import FinalNavigation from "../../FinalNavigation";
import ProductCatalog from "../../ProductCatalog";
import {Manufacturing} from "../../Manufacturing";
import {manufacturingPaths} from "../../manufacturing-copy";
import {NewsInsights,SocialLinks} from "../../NewsInsights";
import {NAV} from "../../final-navigation";
import CookieSettings from "../../CookieSettings";
import { Navigation, Language, Film, ProductGallery } from "../../interactions";
import {
  base,
  brand,
  media,
  url,
  families,
  products,
  productURL,
  productImage,
  choose,
  labels,
  routes,
} from "../../data";
import { articles } from "../../articles";
import { getPublicSite, pageContent, pageSeo } from "../../public-content";
import { PublishedBlocks, VerifiedDocuments, ProductSpecifications } from "../../PublicBlocks";
// Published paths and their content are resolved at request time.
export const dynamic = "force-dynamic";
export const dynamicParams = true;
export function generateStaticParams() {
  return ["en", "ar", "fr", "ru"].flatMap((lang) =>
    routes.map((p) => ({ lang, paths: p ? p.split("/") : [] })),
  );
}
const m = media;
const pick = choose;
function buttons(l,site) {
  const L = site?.labels?.[l] || labels[l];
  return [
    ["drinks", L.drinks],
    ["story", L.story],
    ["articles", L.articles],
    ["trade", L.trade],
    ["contact", L.contact],
  ];
}
function titleFor(l, r, site) {
  if(site.catalog?.routes.includes(r)||site.news?.routes.includes(r)||manufacturingPaths.includes(r)||r==="cookie-settings")return site.titleFor(r)?.[l]||NAV[r]?.[l]||"MIVAN";
  if (companyProfile.pages[r] && !site.pageRecords[r])return companyProfile.pages[r].title[l];
  if(site?.pageRecords[r] || site?.products.some(p=>"drinks/"+p.group+"/"+p.slug===r) || site?.articles.some(a=>"articles/"+a.slug===r) || (r.startsWith("drinks/") && site?.families[r.replace(/^drinks\//,"")])) return site.titleFor(r)[l];
  if (pages[r]) return pages[r].title[l];
  const article = articles.find((a) => r === "articles/" + a.slug);
  if (article) return article[l].title;
  const pr = products.find((p) => r === "drinks/" + p.group + "/" + p.slug);
  if (pr) return pr.n[l];
  return (
    Object.fromEntries([
      ...buttons(l),
      ...more(l),
      ["", "Mivan"],
      ["production", pick(l, "Production", "الإنتاج", "Production", "Производство")],
      ["privacy", pick(l, "Privacy", "الخصوصية", "Confidentialité", "Конфиденциальность")],
      ["terms", pick(l, "Terms", "الشروط", "Conditions", "Условия")],
      ["cookies", pick(l, "Cookies", "ملفات تعريف الارتباط", "Cookies", "Файлы cookie")],
      ["sitemap", pick(l, "Sitemap", "خريطة الموقع", "Plan du site", "Карта сайта")],
    ])[r] ??
    families[r.split("/").pop()]?.[l] ??
    "Mivan"
  );
}
export async function generateMetadata({ params }) {
  const { lang, paths } = await params;
  if (!["en","ar","fr","ru"].includes(lang)) return {};
  const r = (paths || []).join("/");
  const site=await getPublicSite();
  if(!site.routes.includes(r)) return {};
  const seo=pageSeo(site,r,lang), current=pageContent(site,r,lang);
  const title = seo.title || titleFor(lang,r,site) + " | Golden Wave";
  const canonical = origin + url(lang, seo.canonical);
  const a=site.articles.find(x=>r==="articles/"+x.slug);
  const newsArticle=site.news?.byPath[r];
  const catalogProduct=site.catalog?.nodes[r]?.kind==="product"?site.catalog.nodes[r]:null;
  const p=site.products.find(x=>r==="drinks/"+x.group+"/"+x.slug);
  const description=r==="trade/thank-you" ? copy.inbox[lang] :
    seo.description || current.body || a?.[lang].intro || p?.desc[lang] || information(lang,r)?.[2] || title+" · "+site.brand[lang];
  const image=seo.image || current.image || newsArticle?.image || catalogProduct?.media?.[0] || catalogProduct?.skus?.[0]?.media?.[0] || a?.image || productImage(p) || m("mivan-original-editorial.webp");
  return {
    robots:{index:seo.indexable,follow:seo.follow},
    title,description,
    alternates:{canonical,languages:seo.alternates},
    openGraph:{title,description,url:canonical,type:a||newsArticle?"article":"website",images:image?[origin+image]:[]},
  };
}
function FeatureCards({ l,site }) {
  return (
    <div className="feature-grid">
      {[
        [
          "story",
          "mivan-original-editorial.webp",
          pick(l, "The company", "عن الشركة", "L’entreprise", "О компании"),
          pick(l,
            "Meet the company behind Mivan.", "تعرّف على الشركة التي تقف وراء ميوان.", "Découvrez l’entreprise à l’origine de Mivan.", "Познакомьтесь с компанией, стоящей за Mivan."),
        ],
        [
          "manufacturing-technology",
          "film-trade.webp",
          pick(l, "Production", "الإنتاج", "Production", "Производство"),
          pick(l, "From flavour to bottle.", "من النكهة إلى العبوة.", "De la saveur à la bouteille.", "От вкуса до бутылки."),
        ],
        [
          "products",
          "mivan-citrus-editorial.webp",
          pick(l, "The collection", "مجموعة ميوان", "La collection", "Коллекция"),
          pick(l, "Find a drink to explore.", "اختر مشروباً لاكتشافه.", "Trouvez une boisson à découvrir.", "Найдите напиток, который хотите открыть для себя."),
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
function Home({ l,site }) {
  const homeFilms=site.films, current=pageContent(site,"",l);
  return (
    <>
      <div className="home-scenes">
        {homeFilms.map((s, i) => (
          <section
            className={"screen screen-" + s.art}
            key={s.id+"-"+i}
            id={"scene-" + i}
          >
            <Film
              l={l}
              src={s.src}
              mobile={s.mobile}
              mobilePoster={s.mobilePoster}
              poster={i===0 && current.image ? current.image : s.poster}
              eager={i === 0}
            />
            <nav className="scene-nav" aria-label={pick(l, "Home sections", "أقسام الرئيسية", "Sections de l’accueil", "Разделы главной страницы")}>
              {homeFilms.map((f, n) => (
                <a
                  href={"#scene-" + n}
                  aria-label={f[l][0]}
                  key={f.id+"-"+n}
                  aria-current={n === i ? "step" : undefined}
                />
              ))}
            </nav>
            <div className="screen-copy">
              <p className="eyebrow">{s[l][0]}</p>
              {i === 0 ? <h1>{site.banners[""]?.[0]?.heading?.[l] || s[l][1]}</h1> : <h2>{s[l][1]}</h2>}
              <a className="button filled" href={url(l, s.id)}>
                {s[l][2]}
              </a>
            </div>
          </section>
        ))}
      </div>
      <section className="section center" id="explore">
        <h2 className="eyebrow">{site.labels[l].other}</h2>
        <FeatureCards l={l} site={site}/>
      </section>
    </>
  );
}
function Products({ l, group,site }) {
  const L=site.labels[l], current=pageContent(site,"drinks",l);
  if (group) return <Range l={l} group={group} site={site} />;
  return (
    <>
      <Banner
        l={l}
        image={current.image || familyImage("sparkling")}
        kind="catalog-cover"
        tag={L.drinks}
        title={current.title || pick(l, "The Mivan collection", "مجموعة ميوان", "La collection Mivan", "Коллекция Mivan")}
      />
      <section className="collection">
        <nav className="chips" aria-label={L.drinks}>
          {Object.entries(site.families).map(([k, v]) => (
            <a key={k} href={url(l, "drinks/" + k)}>
              {v[l]}
            </a>
          ))}
        </nav>
        <RefinedRangeLinks l={l} site={site} />
      </section>
      <section className="section center narrow range-summary">
        <p>{current.body || copy.story[l]}</p>
      </section>
      <CompleteCollection l={l} site={site} />
    </>
  );
}
function Product({ l, p,site,path }) {
  const current=pageContent(site,path,l), L=site.labels[l];
  return (
    <>
      <section className="product-hero detail-hero" style={{ "--tone": p.color }}>
        <div className="product-lead">
          <h1>{current.title || p.n[l]}</h1>
          <a className="eyebrow" href={url(l, "drinks/" + p.group)}>
            {site.families[p.group][l]}
          </a>
          <p className="big-sub">{current.body || p.desc[l]}</p>
        </div>
        <ProductGallery l={l} p={p} />
      </section>
      {(p.asset || p.details?.length) && <figure className="serve">
        <img
          src={p.details?.[0] || m(
            p.group === "malt"
              ? "film-story.webp"
              : "mivan-citrus-editorial.webp",
          )}
          alt={p.n[l]}
          loading="lazy"
        />
      </figure>}
      <section className="section center narrow" id="flavour">
        <p className="eyebrow">{pick(l, "Flavour", "النكهة", "Saveur", "Вкус")}</p>
        <p>{p.sub[l]}</p>
        <p>{p.desc[l]}</p>
        <span className="taste" style={{ "--tone": p.color }}>
          {(p.taste || taste[p.asset] || p.sub)[l]}
        </span>
      </section>
      <ProductLifestyle l={l} p={p} />
      <section className="center narrow section">
        <div className="pair-copy">
          <p className="eyebrow">
            {pick(l, "Serving suggestion", "اقتراح التقديم", "Suggestion de service", "Рекомендация по подаче")}
          </p>
          <h2>{pick(l, "Enjoy chilled", "يُقدّم بارداً", "À déguster frais", "Подавайте охлаждённым")}</h2>
          <p>
            {pick(l,
              "Serve chilled over ice, or enjoy directly from the pack.", "يُقدّم بارداً مع الثلج أو يُشرب مباشرة من العبوة.", "Servez frais sur des glaçons, ou dégustez directement dans l’emballage.", "Подавайте охлаждённым со льдом или пейте прямо из упаковки.")}
          </p>
        </div>
      </section>
      <section className="section center facts" style={{ "--tone": p.color }}>
        <p className="eyebrow">
          {pick(l, "Product information", "معلومات المنتج", "Informations produit", "Информация о продукте")}
        </p>
        <h2>{pick(l, "Pack & nutrition", "العبوة والقيم الغذائية", "Conditionnement et nutrition", "Упаковка и пищевая ценность")}</h2>
        <table className="product-facts-table" aria-label={pick(l, "Pack and nutrition", "العبوة والقيم الغذائية", "Conditionnement et nutrition", "Упаковка и пищевая ценность")}>
          <tbody>
            <tr>
              <th scope="row">{pick(l, "Format shown", "العبوة المعروضة", "Format présenté", "Представленный формат")}</th>
              <td>{p.pack[l]}</td>
            </tr>
            <ProductSpecifications l={l} p={p} />
          </tbody>
        </table>
        <a className="button outlined" href={url(l, "trade")}>
          {L.trade}
        </a>
      </section>
      <CompleteCollection l={l} exclude={p.slug} site={site} />
    </>
  );
}
function Info({ l, route,site }) {
  const current=pageContent(site,route,l), L=site.labels[l];
  if (companyProfile.pages[route]) return <CompanyProfile l={l} path={route} site={site}/>;
  if (pages[route]) return <Special l={l} route={route} site={site} />;
  if (route === "contact") return <Contact l={l} site={site} />;
  if (["story", "quality", "production", "trade"].includes(route))
    return (
      <>
        <BrandPage l={l} route={route} site={site} />
        <section className="section center">
          <h2>{L.other}</h2>
          <FeatureCards l={l} />
        </section>
      </>
    );
  const x = information(l, route);
  if(!x) return <section className="utility section center"><h1>{current.title || site.titleFor(route)[l]}</h1>{current.image && <img src={current.image} alt="" style={{maxWidth:"100%",margin:"2rem auto"}}/>}{current.body && <p className="body-copy">{current.body}</p>}{current.cta && current.link!==null && <a className="button" href={url(l,current.link)}>{current.cta}</a>}</section>;
  return (
    <>
      <Banner
        l={l}
        kind="info-cover"
        image={current.image || x[0]}
        tag={site.brand[l]}
        title={current.title || x[1]}
      />
      <section className="section center">
        <p>{current.body || x[2]}</p>
        {route === "gallery" ? (
          <div className="portfolio">
            {site.catalog.products.map(p=><a key={p.id} href={url(l,p.path)}>{(p.media[0]||p.skus[0]?.media[0])&&<img alt="" src={p.media[0]||p.skus[0].media[0]} loading="lazy"/>}<span>{p.name[l]||p.name.en}</span></a>)}
            <a href={url(l, "experience")}>{copy.experience[l]}</a>
          </div>
        ) : (
          <>
            {site.documents.Catalogs.some(doc=>doc.language===l) ? <VerifiedDocuments l={l} items={site.documents.Catalogs}/> : <p>{pick(l,"No verified files available yet.", "لا توجد ملفات معتمدة متاحة حالياً.", "Aucun document vérifié n’est encore disponible.", "Проверенные файлы пока недоступны.")}</p>}
            <a className="button" href={url(l, "drinks")}>
              {L.all}
            </a>
          </>
        )}
      </section>
    </>
  );
}
function ArticleGrid({ l,site }) {
  return (
    <div className="article-grid">
      {site.articles.map((a) => (
        <a
          className="article-card"
          href={url(l, "articles/" + a.slug)}
          key={a.slug}
        >
          {a.image && <img src={m(a.image)} alt="" width="420" height="255" loading="lazy" />}
          <div>
            <p className="eyebrow">{a[l].topic}</p>
            <h3>{a[l].title}</h3>
            <p className="article-intro">{a[l].intro}</p>
            <span className="article-read">
              {pick(l, "Read article", "اقرأ المقال", "Lire l’article", "Читать статью")}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
function Journal({ l, article,site,path }) {
  const current=pageContent(site,path,l), L=site.labels[l];
  if (!article)
    return (
      <>
        <section className="cover journal-cover">
          <img src={current.image || m("film-story.webp")} alt="" width="1100" height="620" />
          <div className="scrim"></div>
          <div className="cover-copy">
            <p className="eyebrow">MIVAN</p>
            <h1>{current.title || L.articles}</h1>
          </div>
        </section>
        <section className="section">
          <h2 className="center">
            {pick(l, "The Mivan journal", "مجلة ميوان", "Le journal Mivan", "Журнал Mivan")}
          </h2>
          <ArticleGrid l={l} site={site} />
        </section>
      </>
    );
  const a = article[l];
  return (
    <article>
      <header className="section article-header">
        <a className="back" href={url(l, "articles")}>
          {L.articles}
        </a>
        <p className="eyebrow">{a.topic}</p>
        <h1>{current.title || a.title}</h1>
        <p className="body-copy">{current.body || a.intro}</p>
      </header>
      {(current.image || article.image) && <figure className="article-hero">
        <img src={current.image || m(article.image)} alt="" width="1100" height="620" />
      </figure>}
      <div className="section article-body">
        {a.sections.map(([t, d]) => (
          <section key={t}>
            <h2>{t}</h2>
            <p>{d}</p>
          </section>
        ))}
        <a className="button outlined" href={url(l, article.link)}>
          {article.link === "trade" ? L.trade : L.explore}
        </a>
      </div>
    </article>
  );
}
function Utility({l,route,site}) {
  const current=pageContent(site,route,l), L=site.labels[l];
  const publicRoutes=site.routes.filter(p=>p&&p!=="sitemap"&&p!=="trade/thank-you"&&!(site.finalMode&&(p==="drinks"||p.startsWith("drinks/")||p==="articles"||p.startsWith("articles/"))));
  const childPaths=parent=>publicRoutes.filter(p=>(parent?p.startsWith(parent+"/"):true)&&p.slice(parent?parent.length+1:0).split("/").length===1);
  function tree(parent){const children=childPaths(parent);return children.length?<ul>{children.map(p=><li key={p}><a href={url(l,p)}>{titleFor(l,p,site)}</a>{tree(p)}</li>)}</ul>:null;}
  return <section className={"section utility "+route}><h1 className="eyebrow">{NAV[route]?.[l]||titleFor(l,route,site)}</h1>
  {route==="sitemap"?<nav className="sitemap-tree" aria-label={titleFor(l,route,site)}><ul><li><a href={url(l)}>{copy.home[l]}</a></li></ul>{tree("")}</nav>:<><p>{current.body||pick(l,...notices[route])}</p><h2>{copy[route][l]}</h2><p>{copy[route+"Note"][l]}</p><h2>{L.contact}</h2><a href={url(l,"contact")}>{site.brand[l]}</a></>}
  </section>;
}
function Footer({l,path,site}) {
  const main=site.finalNav.main, legal=site.finalNav.legal;
  const useful=main.flatMap(n=>n.children||[]).filter(n=>n.path!=="products"&&n.path!=="news"&&!n.path.startsWith("products/")&&!n.path.startsWith("news/"));
  const seen=new Set(), extras=useful.filter(n=>!seen.has(n.path)&&(seen.add(n.path),true));
  return <footer className="public-footer">
    <img src={site.logo||m("mivan-crest.webp")} alt={site.brand[l]} width="78" height="78"/>
    <a href="#top" className="up" aria-label={pick(l,"Back to top","إلى الأعلى","Retour en haut","Вернуться наверх")}/>
    <div className="foot-main">{main.map(n=><a key={n.path} href={url(l,n.path)}>{n.title[l]||n.title.en}</a>)}<Language l={l} paths={path} footer localLabels={site.labels}/></div>
    <div className="foot-extra">{extras.map(n=><a key={n.path} href={url(l,n.path)}>{n.title[l]||n.title.en}</a>)}</div>
    <div className="foot-sub">{legal.map(n=><a key={n.path} href={url(l,n.path)}>{n.title[l]||n.title.en}</a>)}<a href={url(l,"sitemap")}>{NAV.sitemap[l]}</a></div>
    <SocialLinks l={l} links={site.news?.links||[]}/>
    {site.contacts.length>0&&<div className="foot-extra">{site.contacts.map((item,i)=><a key={i} href={item.url}>{item.label[l]}</a>)}</div>}<small>{site.brand[l]}</small>
  </footer>;
}
export default async function Page({ params }) {
  const { lang: l, paths } = await params;
  const path = (paths || []).join("/");
  if (!["en","ar","fr","ru"].includes(l)) notFound();
  const site = await getPublicSite();
  if (!site.routes.includes(path)) notFound();
  // Old URLs stay usable through canonical redirects instead of exposing the
  // legacy demonstration catalogue or draft news on the new website.
  if(site.finalMode && (path==="production"||path==="quality"))permanentRedirect(url(l,path==="production"?"manufacturing-technology":"quality-certifications"));
  if(site.finalMode && (path==="drinks"||path.startsWith("drinks/"))) {
    const oldSlug=path.split("/").at(-1);
    const match=site.catalog.products.find(x=>x.path.endsWith("/product/"+oldSlug));
    permanentRedirect(url(l,match?.path||"products"));
  }
  if(site.finalMode && (path==="articles"||path.startsWith("articles/"))&&site.news.active) {
    const oldSlug=path.split("/").at(-1), match=site.news.articles.find(a=>a.slug===oldSlug);
    permanentRedirect(url(l,match?.path||"news"));
  }
  const p = site.products.find(x=>path==="drinks/"+x.group+"/"+x.slug);
  const article = site.articles.find(x=>path==="articles/"+x.slug);
  const group = path.startsWith("drinks/") && path.split("/").length===2 && site.families[path.split("/")[1]] ? path.split("/")[1] : null;
  const journal = path==="articles" || !!article;
  const utility=["privacy","terms","cookies","sitemap"].includes(path);
  const newCatalog=site.catalog.routes.includes(path), newNews=site.news.routes.includes(path), manufacturing=manufacturingPaths.includes(path), cookies=path==="cookie-settings";
  const legacyNews=site.finalMode && (journal||path==="news") && !site.news.active;
  const dedicated=newCatalog||newNews||manufacturing||cookies||legacyNews;
  const generic = !routes.includes(path) && !p && !article && !group;
  let view = !path ? <Home l={l} site={site}/> : newCatalog ? <ProductCatalog l={l} catalog={site.catalog} path={path}/> : newNews ? <NewsInsights l={l} path={path} site={site}/> : manufacturing ? <Manufacturing l={l} path={path} site={site}/> : cookies ? <CookieSettings l={l}/> : legacyNews ? <section className="section utility"><h1>{NAV.news[l]}</h1><p>{pick(l,"Further information will be available once reviewed.","ستتاح المزيد من المعلومات بعد مراجعتها.","Les informations seront disponibles après validation.","Информация появится после проверки.")}</p></section> : p ? <Product l={l} p={p} site={site} path={path}/> :
    path==="drinks" || group ? <Products l={l} group={group} site={site}/> :
    journal ? <Journal l={l} article={article} site={site} path={path}/> :
    utility ? <Utility l={l} route={path} site={site}/> : <Info l={l} route={path} site={site}/>;
  const seo=pageSeo(site,path,l);
  const catalogProduct=site.catalog.nodes[path]?.kind==="product"?site.catalog.nodes[path]:null, newsArticle=site.news.byPath[path];
  const image=catalogProduct?.media?.[0]||catalogProduct?.skus?.[0]?.media?.[0]||newsArticle?.image||productImage(p)||(!legacyNews&&article?.image);
  return <>
    <FinalNavigation l={l} paths={path}
      siteNav={{labels:site.labels,brand:site.brand,logo:site.logo,tree:site.finalNav.main}}
      light={dedicated || !!p || utility || !!article || !!group || generic || (path!=="story" && !!companyProfile.pages[path]) || ["contact","trade/export"].includes(path)}/>
    <main data-route={path || "home"} data-api-connected={site.connected ? "true" : "false"} data-content-source={site.livePaths.includes(path) ? "published-api" : "bundled-fallback"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
        "@context":"https://schema.org","@type":p||catalogProduct?"Product":(!legacyNews&&article)||newsArticle?"Article":path?"WebPage":"Organization",
        name:path?titleFor(l,path,site):site.brand[l],headline:newsArticle?.content[l].title||(!legacyNews?article?.[l].title:undefined),
        image:image?origin+image:undefined,url:origin+url(l,seo.canonical),
      }).replaceAll("<","\\u003c")}}/>
      {view}
      {!dedicated && path!=="trade/thank-you" && !companyProfile.pages[path] && <PublishedBlocks l={l} site={site} path={path} skipFirst={["story","production","trade","quality","contact","experience","trade/distribution","trade/export","drinks","catalogs","gallery","privacy","terms","cookies"].includes(path) || !!p || !!article || !!group || generic}/>}
    </main>
    <Footer l={l} path={path} site={site}/>
  </>;
}
