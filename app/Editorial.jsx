import SiteLink from "./SiteLink";
import {
  labels,
  choose,
  products,
  productURL,
  productImage,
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
import { pageContent } from "./public-content";
import { VerifiedDocuments, ContentBlock, editorialSection } from "./PublicBlocks";
import { CompleteCollection, CategoryLifestyle, RefinedRangeLinks } from "./Collection";
export function Banner({ l, image, title, tag, kind = "", children }) {
  return (
    <section className={"cover " + kind}>
      {image && <img
        src={media(image)}
        width="1440"
        height="900"
        alt=""
        fetchPriority="high"
      />}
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
export function Range({ l, group, site }) {
  const items = (site?.products || products).filter((p) => p.group === group);
  const family=site?.families?.[group] || families[group], L=site?.labels?.[l] || labels[l];
  const current=site ? pageContent(site,"drinks/"+group,l) : {};
  return (
    <>
      <section className="white-stage">
        <div>
          <h1 className="eyebrow">{current.title || family[l]}</h1>
          <p>{current.body || site?.categoryDescriptions?.[group]?.[l] || copy[group]?.[l] || ""}</p>
        </div>
        <div className="still-life">
          {items.filter(productImage).slice(0, 2).map((p) => (
            <img
              src={productImage(p)}
              key={p.slug}
              alt={p.n[l]}
            />
          ))}
        </div>
      </section>
      <nav className="chips range-tabs" aria-label={family[l]}>
        {items.map((p) => (
          <SiteLink key={p.slug} href={"#" + p.slug}>
            {p.n[l]}
          </SiteLink>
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
              <SiteLink href={productURL(l, p)}>{p.n[l]}</SiteLink>
            </h2>
            <p className="eyebrow">{family[l]}</p>
            <p className="big-sub">{p.desc[l]}</p>
            <span className="taste">{(p.taste || taste[p.asset] || p.sub)[l]}</span>
            <SiteLink className="text-link" href={productURL(l, p)}>
              {copy.discover[l]}
            </SiteLink>
          </div>
          <ProductGallery l={l} p={p} />
        </section>
      ))}
      <CategoryLifestyle l={l} group={group} site={site}/>
      <div className="section center">
        <SiteLink className="button" href={url(l, "drinks")}>
          {L.all}
        </SiteLink>
      </div>
    </>
  );
}
export function RangeLinks({ l }) {
  return Object.entries(families).map(([k, name]) => (
    <SiteLink className="collection-row" key={k} href={url(l, "drinks/" + k)}>
      <div>
        <h2>{name[l]}</h2>
        <p className="eyebrow">MIVAN</p>
        <p>{copy[k][l]}</p>
        <span className="text-link">{labels[l].explore}</span>
      </div>
      <img src={media(familyImage(k))} alt={name[l]} loading="lazy" />
    </SiteLink>
  ));
}
function EditorialPanel({ l, tag, title, body, image, href, action, flip = false }) {
  return (
    <section className={"brand-editorial-panel" + (flip ? " flip" : "")}>
      <div className="brand-panel-image">
        <img src={media(image)} alt="" loading="lazy" />
      </div>
      <div className="brand-panel-copy">
        <p className="eyebrow">{tag}</p>
        <h2>{title}</h2>
        <p>{body}</p>
        {href && <SiteLink className="button" href={href}>{action || copy.discover[l]}</SiteLink>}
      </div>
    </section>
  );
}

function EditorialFilm({ l, film = "trade", title, body, site, route }) {
  const live=site?.pageFilms?.[route]?.[0];
  return (
    <section className="brand-film-feature">
      <div className="brand-film-media">
        <Film
          l={l}
          src={live?.src || media("film-" + film + ".mp4")}
          poster={live?.poster || media("film-" + film + ".webp")}
          mobile={live?.mobile || media("film-" + film + "-mobile.mp4")}
          mobilePoster={live?.mobilePoster || media("film-" + film + "-mobile.webp")}
        />
      </div>
      <div className="brand-film-caption narrow center">
        <p className="eyebrow">MIVAN</p>
        <h2>{live?.[l]?.[1] || title}</h2>
        <p>{body}</p>
      </div>
    </section>
  );
}

function TradeBrief({ l, exporting = false }) {
  const items = exporting
    ? [
        [choose(l, "Destination market", "السوق المستهدفة", "Marché de destination", "Целевой рынок"), choose(l, "Country and any market-specific labelling requirements.", "بلد الوجهة ومتطلبات الملصقات الخاصة بالسوق.", "Pays de destination et exigences d’étiquetage propres au marché.", "Страна назначения и особые требования к маркировке.")],
        [choose(l, "The collection", "المجموعة", "La collection", "Коллекция"), choose(l, "Drinks, preferred pack formats and expected order volume.", "المشروبات ونوع العبوات المفضلة والكمية المتوقعة.", "Boissons, formats d’emballage préférés et volume de commande prévu.", "Напитки, предпочтительные форматы упаковки и предполагаемый объём заказа.")],
        [choose(l, "Documentation", "الوثائق", "Documentation", "Документация"), choose(l, "Any product documents or market information you need to discuss.", "أي وثائق تخص المنتج أو معلومات عن السوق تودّ مناقشتها.", "Tout document produit ou information sur le marché dont vous souhaitez discuter.", "Документы о продукции и сведения о рынке, которые вы хотите обсудить.")],
      ]
    : [
        [choose(l, "Your territory", "منطقتكم", "Votre territoire", "Ваша территория"), choose(l, "The country or region you cover and your sales channels.", "البلد أو المنطقة التي تغطيها وقنوات البيع لديكم.", "Le pays ou la région que vous couvrez, ainsi que vos canaux de vente.", "Страна или регион работы и каналы сбыта.")],
        [choose(l, "Your range", "مجموعتكم", "Votre gamme", "Ваш ассортимент"), choose(l, "The drinks and packaging you would like to explore.", "المشروبات والعبوات التي تودّ استكشافها.", "Les boissons et les emballages que vous souhaitez découvrir.", "Напитки и упаковка, которые вы хотите рассмотреть.")],
        [choose(l, "Your inquiry", "استفساركم", "Votre demande", "Ваш запрос"), choose(l, "An overview of your business and the next step you would like to discuss.", "نبذة عن نشاطكم التجاري والخطوة التالية التي تودّ مناقشتها.", "Une présentation de votre activité et de la prochaine étape à envisager.", "Краткое описание вашей деятельности и следующего шага для обсуждения.")],
      ];
  return (
    <section className="brand-brief">
      <header className="center">
        <p className="eyebrow">{copy.request[l]}</p>
        <h2>{choose(l, "Start with the details", "ابدأ بالتفاصيل", "Commençons par les détails", "Начнём с деталей")}</h2>
      </header>
      <ol>
        {items.map(([t, d], i) => <li key={t}>
          <span className="brand-brief-number" dir="ltr">0{i + 1}</span>
          <h3>{t}</h3>
          <p>{d}</p>
        </li>)}
      </ol>
      <SiteLink className="button" href="#inquiry">{copy.start[l]}</SiteLink>
    </section>
  );
}

function BusinessResources({ l,site }) {
  return (
    <section className="brand-resources section center">
      <h2 className="eyebrow">{choose(l, "Product resources", "معلومات المنتجات", "Ressources produits", "Материалы о продукции")}</h2>
      <div>
        {featurePaths.slice(2).map((route) => {
          const item = information(l, route), current=site? pageContent(site,route,l):{};
          return <SiteLink key={route} href={url(l, route)}>
            <img src={media(route === "quality" ? "label-can.webp" : "film-collection.webp")} alt="" loading="lazy"/>
            <span><h3>{current.title||item[1]}</h3><span className="text-link">{copy.discover[l]}</span></span>
          </SiteLink>;
        })}
      </div>
    </section>
  );
}

function InquiryBand({ l, route,site }) {
  return (
    <section id="inquiry" className="form-band brand-inquiry-band">
      <header className="center">
        <p className="eyebrow">{route === "contact" ? (site?.labels?.[l] || labels[l]).contact : copy.start[l]}</p>
        <h2>{choose(l, "Let’s start a conversation", "لنبدأ الحديث", "Entamons la conversation", "Давайте обсудим")}</h2>
        <p>{route === "contact" ? information(l, "contact")[2] : route === "distribution" ? copy.introduction[l] : copy.shipping[l]}</p>
      </header>
      <Inquiry l={l} route={route} />
    </section>
  );
}

export function TradeRows({ l,site }) {
  return (
    <div className="trade-rows brand-trade-rows">
      {featurePaths.slice(0, 2).map((r, i) => {
        const item = information(l, r), current=site?pageContent(site,r,l):{};
        return <EditorialPanel key={r} l={l} tag={pages[r].name[l]}
          title={current.title||item[1]} body={current.body||item[2]}
          image={current.image || (i === 0 ? "film-trade-mobile.webp" : "mivan-original-editorial.webp")}
          href={url(l, r)} flip={i === 1} />;
      })}
    </div>
  );
}
export function Contact({ l, topic = "contact", site }) {
  const current=site ? pageContent(site,"contact",l) : {};
  return (
    <>
      <section className="contact-intro brand-contact-intro">
        <div>
          <p className="eyebrow">{(site?.labels?.[l] || labels[l]).contact}</p>
          <h1>{current.title || copy.contact[l]}</h1>
          <p>{current.body || information(l, "contact")[2]}</p>
          <SiteLink className="button" href="#inquiry">{choose(l, "Your inquiry", "استفساركم", "Votre demande", "Ваш запрос")}</SiteLink>
        </div>
      </section>
      <InquiryBand l={l} site={site} route={topic} />
      <section className="brand-contact-links center">
        <div className="contact-still-life" aria-hidden="true">
          <img src={media("cut-original.webp")} alt="" loading="lazy" />
          <img src={media("cut-limona.webp")} alt="" loading="lazy" />
        </div>
        <h2 className="eyebrow">{choose(l, "For business inquiries", "لاستفسارات الأعمال", "Pour les demandes professionnelles", "Для деловых запросов")}</h2>
        <div className="contact-business-links">
          {site?.contacts.map((contact,i)=><SiteLink key={i} href={contact.url}>{contact.label[l]}</SiteLink>)}
          <SiteLink href={url(l, "trade/distribution")}>{copy.distribution[l]} <span aria-hidden="true">→</span></SiteLink>
          <SiteLink href={url(l, "trade/export")}>{copy.export[l]} <span aria-hidden="true">→</span></SiteLink>
        </div>
      </section>
    </>
  );
}
export function Special({ l, route, site }) {
  const current=site ? pageContent(site,route,l) : {};
  const original=pages[route], p = {...original, title:{...original.title,[l]:current.title || original.title[l]}, body:{...original.body,[l]:current.body || original.body[l]}, image:current.image || original.image},
    L = site?.labels?.[l] || labels[l],
    ask = (
      <SiteLink className="button" href="#inquiry">
        {copy.start[l]}
      </SiteLink>
    );
  if(route==="experience"&&site?.finalMode)return <><Banner l={l} kind="experience" title={p.title[l]} image={p.image} tag="MIVAN"><p>{p.body[l]}</p><SiteLink className="button filled" href={url(l,"products")}>{copy.discover[l]}</SiteLink></Banner><CompleteCollection l={l} site={site}/></>;
  if (route === "experience")
    return (
      <>
        <Banner l={l} kind="experience" title={p.title[l]} image={p.image} tag="MIVAN">
          <p>{p.body[l]}</p>
          <SiteLink className="button filled" href="#flavours">{copy.discover[l]}</SiteLink>
        </Banner>
        <section className="section center narrow brand-taste-intro">
          <p className="eyebrow">{choose(l, "Find your favourite", "اختر مشروبك المفضّل", "Trouvez votre préférée", "Найдите любимый напиток")}</p>
          <h2>{choose(l, "Which flavour speaks to you?", "أي نكهة تناسب ذوقك؟", "Quelle saveur vous inspire ?", "Какой вкус вам близок?")}</h2>
          <p>{choose(l, "Choose a flavour below to see the corresponding Mivan drink and explore its packaging and serving suggestion.", "اختر نكهة أدناه لعرض مشروب ميوان المقابل واستكشاف عبوته واقتراح تقديمه.", "Choisissez une saveur ci-dessous pour découvrir la boisson Mivan correspondante, son emballage et sa suggestion de service.", "Выберите вкус ниже, чтобы узнать о соответствующем напитке Mivan, его упаковке и рекомендациях по подаче.")}</p>
        </section>
        <div className="brand-finder"><FlavourFinder l={l} items={site?.products || products} /></div>
        <CompleteCollection l={l} site={site} />
      </>
    );
  if (route === "trade/thank-you")
    return (
      <>
        <img className="receipt-image" src={media(p.image)} alt="" />
        <section className="receipt center">
          <h1 className="eyebrow">{p.title[l]}</h1>
          <p>{choose(l,"Thank you for your interest in Mivan. To contact Golden Wave use the inquiry form.", "شكراً لاهتمامكم بميوان. للتواصل مع الموج الذهبي، استخدموا نموذج الاستفسار.", "Merci de votre intérêt pour Mivan. Pour contacter Golden Wave, utilisez le formulaire de demande.", "Благодарим за интерес к Mivan. Чтобы связаться с Golden Wave, воспользуйтесь формой запроса.")}</p>
          <SiteLink className="text-link" href={url(l,"contact")}>
            {L.contact}
          </SiteLink>
        </section>
      </>
    );
  const exporting = route === "trade/export";
  return (
    <>
      {exporting ? (
        <section className="white-stage brand-export-hero">
          <div>
            <p className="eyebrow">{copy.export[l]}</p>
            <h1>{p.title[l]}</h1>
            <p>{p.body[l]}</p>
            {ask}
          </div>
          <div className="still-life">
            <img src={media(p.image)} alt={products[0].n[l]} />
          </div>
        </section>
      ) : (
        <Banner kind="info-trade brand-distribution-hero" l={l} image={p.image} tag={p.name[l]} title={p.title[l]} />
      )}
      {!exporting && <section className="section narrow center brand-special-intro">
        <p className="eyebrow">{copy.distribution[l]}</p>
        <h2>{choose(l, "Discover the range for your business", "اكتشف المجموعة لأعمالكم", "Découvrez la gamme pour votre activité", "Откройте ассортимент для вашего бизнеса")}</h2>
        <p>{p.body[l]}</p>
        {ask}
      </section>}
      <EditorialFilm l={l} site={site} route={route} film={exporting ? "trade" : "collection"}
        title={choose(l, "The Mivan range in motion", "مجموعة ميوان بالحركة", "La gamme Mivan en mouvement", "Ассортимент Mivan в движении")}
        body={copy.story[l]}/>
      <TradeBrief l={l} exporting={exporting} />
      <CompleteCollection l={l} site={site} />
      <EditorialPanel l={l} flip={exporting} tag={copy.format[l]}
        title={choose(l, "Choose the right range for your inquiry", "اختر المجموعة المناسبة لاستفساركم", "Choisissez la gamme adaptée à votre demande", "Выберите подходящий ассортимент для вашего запроса")}
        body={copy.story[l]} image={exporting ? "mivan-citrus-editorial.webp" : "mivan-original-editorial.webp"}
        href={url(l, "drinks")} action={L.all}/>
      <InquiryBand l={l} site={site} route={exporting ? "trade" : "distribution"} />
      <BusinessResources l={l} site={site}/>
    </>
  );
}
export function BrandPage({ l, route, site }) {
  const current=site ? pageContent(site,route,l) : {};
  const original=information(l,route), x=[current.image || original[0],current.title || original[1],current.body || original[2],current.link ?? original[3],current.cta || original[4]],
    L = site?.labels?.[l] || labels[l],
    isTrade = route === "trade",
    story = route === "story",
    factory = route === "production",
    quality = route === "quality";
  const heading = Object.fromEntries(more(l))[route] || L[route];
  const second=editorialSection(site,route,2), third=editorialSection(site,route,3);
  const linkFor=(block,fallback)=>url(l,block?.link ?? fallback);
  return (
    <>
      <Banner
        l={l}
        kind={"info-cover info-" + route}
        image={
          current.image || (story ? "film-story.webp" : factory ? "film-collection.webp" : x[0])
        }
        tag={heading === x[1] ? (site?.brand?.[l] || brand[l]) : heading}
        title={x[1]}
      />
      <section className={"section center narrow intro" + (story || isTrade ? " brand-opening" : "")}>
        {(story || factory || isTrade) && <h2 className="eyebrow">{heading}</h2>}
        {story && <h2>{choose(l, "Meet the Mivan collection", "تعرّف على مجموعة ميوان", "Découvrez la collection Mivan", "Познакомьтесь с коллекцией Mivan")}</h2>}
        {isTrade && <h2>{choose(l, "Let’s explore the possibilities", "لنستكشف الإمكانات معاً", "Explorons les possibilités", "Давайте рассмотрим возможности")}</h2>}
        <p>{x[2]}</p>
      </section>
      {isTrade ? (
        <>
          <TradeRows l={l} site={site} />
          {site?.pageFilms?.[route]?.length>0 && <EditorialFilm l={l} site={site} route={route} title={x[1]} body={x[2]}/> }
          <section className="brand-trade-range section center">
            <p className="eyebrow">{L.drinks}</p>
            <h2>{second?.heading?.[l] || choose(l, "Explore the Mivan range", "اكتشف مجموعة ميوان", "Découvrez la gamme Mivan", "Изучите ассортимент Mivan")}</h2>
            <p className="trade-range-summary">{second?.body?.[l] || copy.story[l]}</p>
            {second?.image && <img src={media(second.image)} alt="" loading="lazy" style={{width:"100%",maxHeight:560,objectFit:"contain"}}/>}
            {second?.cta?.[l] && second.link!==null && <SiteLink className="button outlined" href={linkFor(second,"drinks")}>{second.cta[l]}</SiteLink>}
            <RefinedRangeLinks l={l} site={site} />
          </section>
          <BusinessResources l={l} site={site}/>
          <InquiryBand l={l} site={site} route="trade" />
        </>
      ) : story ? (
        <>
          <EditorialPanel l={l} tag={families.malt[l]}
            title={second?.heading?.[l] || choose(l, "The character of Original Malt", "طابع الشعير الأصلي", "Le caractère d’Original Malt", "Характер Original Malt")}
            body={second?.body?.[l] || copy.malt[l]} image={second?.image || "mivan-original-editorial.webp"}
            href={linkFor(second,"drinks/malt")} action={second?.cta?.[l] || L.explore} />
          <EditorialPanel l={l} flip tag={families.sparkling[l]}
            title={third?.heading?.[l] || choose(l, "A world of sparkling flavours", "عالم من النكهات الغازية", "Un monde de saveurs pétillantes", "Мир газированных вкусов")}
            body={third?.body?.[l] || copy.sparkling[l]} image={third?.image || "mivan-citrus-editorial.webp"}
            href={linkFor(third,"drinks/sparkling")} action={third?.cta?.[l] || L.explore}/>
          <EditorialFilm l={l} site={site} route={route} film="story" title={choose(l, "Drinks with character", "مشروبات بطابع مميّز", "Des boissons de caractère", "Напитки с характером")} body={copy.story[l]} />
          <section className="section center narrow brand-story-close">
            <p className="eyebrow">{heading}</p>
            <h2>{choose(l, "From flavour to bottle", "من النكهة إلى العبوة", "De la saveur à la bouteille", "От вкуса до бутылки")}</h2>
            <p>{copy.process[l]}</p>
            <SiteLink className="button" href={url(l, "production")}>{x[4]}</SiteLink>
          </section>
          <CompleteCollection l={l} site={site} />
        </>
      ) : quality ? (
        <section className="section quality-note center">
          <h2 className="eyebrow">{second?.heading?.[l] || copy.request[l]}</h2>
          <p>{second?.body?.[l] || copy.quality[l]}</p>
          {second?.image && <img src={media(second.image)} alt="" loading="lazy" style={{width:"100%",maxHeight:560,objectFit:"contain"}}/>}
          {site?.documents?.Certificates.some(doc=>doc.language===l)
            ? <VerifiedDocuments l={l} items={site.documents.Certificates}/>
            : <p>{choose(l,"No verified files available yet.", "لا توجد ملفات معتمدة متاحة حالياً.", "Aucun document vérifié n’est encore disponible.", "Проверенные файлы пока недоступны.")}</p>}
          <SiteLink className="button" href={linkFor(second,"contact")}>
            {second?.cta?.[l] || L.contact}
          </SiteLink>
        </section>
      ) : (
        <>
          {factory && site?.production?.map(block=><ContentBlock key={block.id} l={l} block={{...block,link:null}}/>)}
          <PairPhotos
            a={second?.image || "film-trade.webp"}
            b="film-collection-mobile.webp"
          />
          <section className="section center narrow">
            <h2 className="eyebrow">{second?.heading?.[l] || (factory ? copy.formats[l] : L.drinks)}</h2>
            <p>{second?.body?.[l] || (factory ? copy.process[l] : copy.story[l])}</p>
            <SiteLink
              className="button"
              href={linkFor(second,factory ? "quality" : "production")}
            >
              {second?.cta?.[l] || (factory ? more(l)[1][1] : x[4])}
            </SiteLink>
          </section>
        </>
      )}
    </>
  );
}
