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
  const p=site.products.find(x=>r==="drinks/"+x.group+"/"+x.slug);
  const description=r==="trade/thank-you" ? copy.inbox[lang] :
    seo.description || current.body || a?.[lang].intro || p?.desc[lang] || information(lang,r)?.[2] || title+" · "+site.brand[lang];
  const image=seo.image || current.image || a?.image || productImage(p) || m("mivan-original-editorial.webp");
  return {
    robots:{index:seo.indexable,follow:seo.follow},
    title,description,
    alternates:{canonical,languages:seo.alternates},
    openGraph:{title,description,url:canonical,type:a?"article":"website",images:image?[origin+image]:[]},
  };
}
function FeatureCards({ l }) {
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
          "production",
          "film-trade.webp",
          pick(l, "Production", "الإنتاج", "Production", "Производство"),
          pick(l, "From flavour to bottle.", "من النكهة إلى العبوة.", "De la saveur à la bouteille.", "От вкуса до бутылки."),
        ],
        [
          "drinks",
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
        <FeatureCards l={l} />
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
            {site.products.map((p) => (
              <a
                key={p.slug}
                href={productURL(l, p)}
                style={{ "--tone": p.color }}
              >
                {productImage(p) && <img src={productImage(p)} alt="" loading="lazy" />}
                <span>{p.n[l]}</span>
              </a>
            ))}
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
function Utility({ l, route,site }) {
  const current=pageContent(site,route,l), routes=site.routes,L=site.labels[l];
  return (
    <section className={"section utility " + route}>
      <h1 className="eyebrow">{titleFor(l, route,site)}</h1>
      {route === "sitemap" ? (
        <nav className="sitemap-tree" aria-label={titleFor(l, route,site)}>
          <ul>
            <li><a href={url(l)}>{copy.home[l]}</a></li>
            {routes.filter((r) => r && r !== "sitemap" && !r.includes("/")).map((r) => {
              const children = routes.filter((child) => child.startsWith(r + "/") && child.slice(r.length + 1).split("/").length === 1);
              return <li key={r}>
                <a href={url(l, r)}>{titleFor(l, r,site)}</a>
                {children.length > 0 && <ul>{children.map((child) => {
                  const nested = routes.filter((k) => k.startsWith(child + "/") && k.slice(child.length + 1).split("/").length === 1);
                  return <li key={child}>
                    <a href={url(l, child)}>{titleFor(l, child,site)}</a>
                    {nested.length > 0 && <ul>{nested.map((k) => <li key={k}><a href={url(l, k)}>{titleFor(l, k,site)}</a></li>)}</ul>}
                  </li>;
                })}</ul>}
              </li>;
            })}
          </ul>
        </nav>
      ) : (
        <>
          <p>{current.body || pick(l, ...notices[route])}</p>
          <h2>{copy[route][l]}</h2>
          <p>{copy[route + "Note"][l]}</p>
          <h2>{L.contact}</h2>
          <a href={url(l, "contact")}>{site.brand[l]}</a>
        </>
      )}
    </section>
  );
}
function Footer({ l, path,site }) {
  const cms=site.menus.footer;
  const main=buttons(l,site), extras=[...more(l),["experience",copy.experience[l]]], legal=["privacy","terms","cookies","sitemap"];
  const fromCms=(keys)=>cms.filter(item=>keys.includes(item.path)).map(item=>[item.path,item.title[l]]);
  const footMain=cms ? fromCms(main.map(x=>x[0])) : main;
  const footExtra=cms ? cms.filter(item=>!main.some(x=>x[0]===item.path) && !legal.includes(item.path)).map(item=>[item.path,item.title[l]]) : extras;
  for(const path of ["company-profile","careers","business-partnerships"]) if(!footExtra.some(x=>x[0]===path))footExtra.push([path,companyProfile.pages[path].title[l]]);
  const footLegal=cms ? fromCms(legal) : legal.map(k=>[k,titleFor(l,k,site)]);
  return (
    <footer className="public-footer">
      <img src={site.logo || m("mivan-crest.webp")} alt={site.brand[l]} width="78" height="78" />
      <a href="#top" className="up" aria-label={pick(l,"Back to top", "إلى الأعلى", "Retour en haut", "Вернуться наверх")}></a>
      <div className="foot-main">
        {footMain.map(([k,v])=><a key={k} href={url(l,k)}>{v}</a>)}
        <Language l={l} paths={path} footer localLabels={site.labels}/>
      </div>
      <div className="foot-extra">{footExtra.map(([k,v])=><a key={k} href={url(l,k)}>{v}</a>)}</div>
      <div className="foot-sub">{footLegal.map(([k,v])=><a key={k} href={url(l,k)}>{v}</a>)}</div>
      {site.contacts.length>0 && <div className="foot-extra">{site.contacts.map((item,i)=><a key={i} href={item.url}>{item.label[l]}</a>)}</div>}
      <small>{site.brand[l]}</small>
    </footer>
  );
}
export default async function Page({ params }) {
  const { lang: l, paths } = await params;
  const path = (paths || []).join("/");
  if (!["en","ar","fr","ru"].includes(l)) notFound();
  const site = await getPublicSite();
  if (!site.routes.includes(path)) notFound();
  const p = site.products.find(x=>path==="drinks/"+x.group+"/"+x.slug);
  const article = site.articles.find(x=>path==="articles/"+x.slug);
  const group = path.startsWith("drinks/") && path.split("/").length===2 && site.families[path.split("/")[1]] ? path.split("/")[1] : null;
  const journal = path==="articles" || !!article;
  const utility=["privacy","terms","cookies","sitemap"].includes(path);
  const generic = !routes.includes(path) && !p && !article && !group;
  let view = !path ? <Home l={l} site={site}/> : p ? <Product l={l} p={p} site={site} path={path}/> :
    path==="drinks" || group ? <Products l={l} group={group} site={site}/> :
    journal ? <Journal l={l} article={article} site={site} path={path}/> :
    utility ? <Utility l={l} route={path} site={site}/> : <Info l={l} route={path} site={site}/>;
  const seo=pageSeo(site,path,l);
  const image=productImage(p) || article?.image;
  return <>
    <Navigation l={l} paths={path}
      siteNav={{labels:site.labels,families:site.families,products:site.products.map(({slug,group,n})=>({slug,group,n})),brand:site.brand,logo:site.logo,menu:site.menus.header}}
      light={!!p || utility || !!article || !!group || generic || (path!=="story" && !!companyProfile.pages[path]) || ["contact","trade/export"].includes(path)}/>
    <main data-route={path || "home"} data-api-connected={site.connected ? "true" : "false"} data-content-source={site.livePaths.includes(path) ? "published-api" : "bundled-fallback"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
        "@context":"https://schema.org","@type":p?"Product":article?"Article":path?"WebPage":"Organization",
        name:path?titleFor(l,path,site):site.brand[l],headline:article?.[l].title,
        image:image?origin+image:undefined,url:origin+url(l,seo.canonical),
      }).replaceAll("<","\\u003c")}}/>
      {view}
      {path!=="trade/thank-you" && !companyProfile.pages[path] && <PublishedBlocks l={l} site={site} path={path} skipFirst={["story","production","trade","quality","contact","experience","trade/distribution","trade/export","drinks","catalogs","gallery","privacy","terms","cookies"].includes(path) || !!p || !!article || !!group || generic}/>}
    </main>
    <Footer l={l} path={path} site={site}/>
  </>;
}
