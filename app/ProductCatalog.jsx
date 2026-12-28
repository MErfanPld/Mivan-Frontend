"use client";
import SiteLink from "./SiteLink";
import {useState} from "react";
import TradeInquiry from "./TradeInquiry";
import {url,choose} from "./data";
import "./catalog.css";
const strings={faq:["Frequently asked questions","الأسئلة الشائعة","Questions fréquentes","Частые вопросы"],whereToBuy:["Where to buy","أماكن الشراء","Où acheter","Где купить"],certifications:["Certifications","الشهادات","Certifications","Сертификаты"],
 search:["Search products","ابحث عن المنتجات","Rechercher un produit","Поиск продуктов"],all:["All","الكل","Tous","Все"],category:["Category","الفئة","Catégorie","Категория"],subcategory:["Subcategory","الفئة الفرعية","Sous-catégorie","Подкатегория"],brand:["Brand","العلامة التجارية","Marque","Бренд"],type:["Product type","نوع المنتج","Type de produit","Тип продукта"],flavour:["Flavour","النكهة","Saveur","Вкус"],variant:["Variant","الإصدار","Version","Вариант"],packaging:["Packaging","التعبئة","Emballage","Упаковка"],size:["Size","الحجم","Volume","Объём"],features:["Product features","خصائص المنتج","Caractéristiques","Характеристики"],empty:["No approved products are available here yet.","لا تتوفر منتجات معتمدة هنا بعد.","Aucun produit approuvé n’est disponible pour le moment.","Пока нет утверждённых продуктов."],noResults:["No products match your filters.","لا توجد منتجات مطابقة للفلاتر.","Aucun produit ne correspond à vos filtres.","Нет продуктов по выбранным фильтрам."],explore:["Explore products","استكشف المنتجات","Découvrir les produits","Открыть продукты"],view:["View products","عرض المنتجات","Voir les produits","Посмотреть продукты"],reset:["Reset filters","إعادة ضبط الفلاتر","Réinitialiser les filtres","Сбросить фильтры"],home:["Home","الرئيسية","Accueil","Главная"],products:["Products","المنتجات","Produits","Продукты"],about:["About the product","نبذة عن المنتج","À propos du produit","О продукте"],nutrition:["Nutrition facts","الحقائق الغذائية","Valeurs nutritionnelles","Пищевая ценность"],per100:["Per 100 ml","لكل ١٠٠ مل","Pour 100 ml","На 100 мл"],perServing:["Per serving","لكل حصة","Par portion","На порцию"],daily:["% Daily value","٪ القيمة اليومية","% valeur quotidienne","% суточной нормы"],ingredients:["Ingredients","المكوّنات","Ingrédients","Состав"],allergens:["Allergens & warnings","مسببات الحساسية والتحذيرات","Allergènes et avertissements","Аллергены и предупреждения"],warnings:["Warnings","التحذيرات","Avertissements","Предупреждения"],storage:["Storage","التخزين","Conservation","Хранение"],shelfLife:["Shelf life","مدة الصلاحية","Durée de conservation","Срок годности"],country:["Country of origin","بلد المنشأ","Pays d’origine","Страна происхождения"],serving:["Serving suggestions","اقتراحات التقديم","Suggestions de dégustation","Рекомендации по подаче"],trade:["Trade information","المعلومات التجارية","Informations commerciales","Торговые сведения"],download:["Downloads","التنزيلات","Téléchargements","Загрузки"],inquire:["Trade enquiry","استفسار تجاري","Demande commerciale","Коммерческий запрос"],consumer:["Consumer enquiries","استفسارات المستهلكين","Questions des consommateurs","Вопросы потребителей"],related:["Related products","منتجات ذات صلة","Produits associés","Похожие продукты"],sku:["SKU","رمز المنتج","Référence","Артикул"],company:["Company name","اسم الشركة","Entreprise","Компания"],contact:["Contact name","اسم المسؤول","Nom du contact","Контактное лицо"],position:["Position","المنصب","Fonction","Должность"],market:["Country / market","الدولة / السوق","Pays / marché","Страна / рынок"],business:["Business type","نوع النشاط","Activité","Вид бизнеса"],email:["Business email","البريد الإلكتروني للشركة","E-mail professionnel","Рабочая эл. почта"],phone:["Phone number","رقم الهاتف","Téléphone","Телефон"],quantity:["Estimated order quantity","الكمية التقديرية للطلب","Volume de commande estimé","Ожидаемый объём заказа"],details:["Enquiry details","تفاصيل الاستفسار","Détails de la demande","Подробности запроса"],send:["Send enquiry","إرسال الاستفسار","Envoyer la demande","Отправить запрос"],sent:["Enquiry received.","تم استلام استفسارك.","Demande reçue.","Запрос получен."],error:["Could not send. Please retry.","تعذر الإرسال، يرجى المحاولة مرة أخرى.","Envoi impossible. Veuillez réessayer.","Не удалось отправить. Повторите попытку."],photos:["Product gallery","معرض المنتج","Galerie produit","Галерея продукта"],zoom:["Expand image","تكبير الصورة","Agrandir l’image","Увеличить изображение"],close:["Close","إغلاق","Fermer","Закрыть"]};
const t=(l,key)=>choose(l,...(strings[key]||[key,key,key,key]));
const value=(l,v)=>v?.[l]||v?.en||"";
const unique=values=>[...new Set(values.filter(Boolean))];
const num=(l,n)=>n==null?"—":new Intl.NumberFormat(l).format(n);
function Card({l,node,product=false}){
 const image=node.media?.[0]||node.skus?.[0]?.media?.[0];
 return <SiteLink className="mc-card" href={url(l,node.path)}>
 {image?<img className="mc-card-image" src={image} alt={value(l,node.name)} loading="lazy" width="640" height="420"/>:<div className="mc-card-plain" aria-hidden="true"><span>MIVAN</span></div>}
 <div><p className="mc-kicker">{product?value(l,node.group):t(l,node.kind==="group"?"category":node.kind==="subgroup"?"subcategory":"brand")}</p><h2>{value(l,node.name)}</h2>{!product&&node.description&&<p>{value(l,node.description)}</p>}{product&&node.brand&&<p>{value(l,node.brand)}</p>}<span className="mc-link">{product?t(l,"explore"):t(l,"view")} <span aria-hidden="true">→</span></span></div></SiteLink>;
}
function Breadcrumb({l,catalog,node}){return <nav className="mc-breadcrumb" aria-label={t(l,"category")}><SiteLink href={url(l)}>{t(l,"home")}</SiteLink>{node.parents.map(p=><SiteLink href={url(l,p)} key={p}>{value(l,catalog.nodes[p]?.name)}</SiteLink>)}<span aria-current="page">{value(l,node.name)}</span></nav>;}
function Browse({l,catalog,node}){
 const [query,setQuery]=useState(""),[filters,setFilters]=useState({});
 const products=catalog.products.filter(p=>p.parents.includes(node.path));
 const options=(p,s,k)=>k==="size"?s.volume?num(l,s.volume)+" ml":"":k==="features"?s.features.map(f=>value(l,f)):k==="category"?value(l,p.group):k==="subcategory"?value(l,p.subgroup):k==="brand"?value(l,p.brand):value(l,s[k]||p.facts[k]);
 const keys=["category","subcategory","brand","type","flavour","variant","packaging","size","features"];
 const match=(p,s,ignore)=>keys.every(k=>k===ignore||!filters[k]||[].concat(options(p,s,k)).includes(filters[k]));
 const searchable=p=>[value(l,p.name),value(l,p.brand),value(l,p.group),...p.skus.flatMap(s=>[s.code,...keys.flatMap(k=>[].concat(options(p,s,k)))])].join(" ").toLocaleLowerCase(l).includes(query.trim().toLocaleLowerCase(l));
 const results=products.filter(p=>searchable(p)&&p.skus.some(s=>match(p,s)));
 const children=node.children.map(path=>catalog.nodes[path]).filter(n=>n&&n.kind!=="product");
 const active=query||Object.values(filters).some(Boolean);
 return <><header className="mc-heading"><p className="mc-kicker">MIVAN</p><h1>{value(l,node.name)}</h1>{node.logo&&<img className="mc-brand-logo" src={node.logo} alt={value(l,node.name)}/>} {node.description&&<p>{value(l,node.description)}</p>}{node.media?.[0]&&<img className="mc-heading-image" src={node.media[0]} alt={value(l,node.name)}/>} {node.video&&<video className="mc-heading-video" controls preload="metadata" src={node.video}/>}</header>
 {!active&&children.length>0&&<div className="mc-grid mc-children">{children.map(n=><Card key={n.path} l={l} node={n}/>)}</div>}
 {products.length>0?<><div className="mc-filters"><label>{t(l,"search")}<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 {keys.map(k=>{const values=unique(products.filter(searchable).flatMap(p=>p.skus.filter(s=>match(p,s,k)).flatMap(s=>[].concat(options(p,s,k)))));if(!values.length&&!filters[k]||values.length===1&&!filters[k])return null;return <label key={k}>{t(l,k)}<select value={filters[k]||""} onChange={e=>setFilters({...filters,[k]:e.target.value})}><option value="">{t(l,"all")}</option>{unique([filters[k],...values]).map(v=><option key={v}>{v}</option>)}</select></label>})}
 {active&&<button type="button" className="button" onClick={()=>{setFilters({});setQuery("")}}>{t(l,"reset")}</button>}</div>
 <div className="mc-grid">{results.map(n=><Card key={n.path} node={n} l={l} product/>)}</div>{!results.length&&<p className="mc-empty">{t(l,"noResults")}</p>}</>:!children.length&&<p className="mc-empty">{t(l,"empty")}</p>}</>;
}
function Section({title,children}){return <section className="mc-section"><h2>{title}</h2>{children}</section>}
function Detail({l,catalog,node}){
 const [selected,setSelected]=useState(node.skus[0].id),[current,setCurrent]=useState(0),[zoom,setZoom]=useState(false);
 const sku=node.skus.find(s=>s.id===selected)||node.skus[0];
 const show=k=>sku.modules?.[k]!=="hide"&&node.modules?.[k]!=="hide";
 const media=show("gallery")?(sku.media.length?sku.media:node.media):[];
 const video=show("video")?(sku.video||node.video):null;
 const trade=show("trade")?sku.trade:[];
 const specifications=show("specifications")?sku.specifications:[];
 const docs=show("downloads")?sku.documents:[];
 const related=catalog.products.filter(p=>p.id!==node.id&&(node.related?.length?node.related.includes(p.id):p.groupPath===node.groupPath));
 const facts={...node.facts,...sku};
 const optional=(k)=>show(k)?(sku[k]?.length?sku[k]:node[k]||[]):[];
 const faq=optional("faq"),whereToBuy=optional("whereToBuy"),certificates=(show("certifications")?(sku.certificates?.length?sku.certificates:node.certificates||[]):[]).filter(c=>!c.language||c.language===l);
 const servingMedia=show("serving")?(sku.servingMedia||node.servingMedia):null;
 const attributes=["variant","flavour","packaging","size"], attribute=(s,k)=>k==="size"?s.volume?num(l,s.volume)+" ml":"":value(l,s[k]);
 const change=(k,x)=>{const candidates=node.skus.filter(s=>attribute(s,k)===x);const next=candidates.find(s=>attributes.every(a=>a===k||attribute(s,a)===attribute(sku,a)))||candidates[0];if(next){setSelected(next.id);setCurrent(0);setZoom(false)}};
 const about=value(l,sku.about||sku.description||node.facts.about||node.facts.description);
 const info=["ingredients","allergens","warnings","storage","shelfLife","country"].filter(k=>value(l,facts[k])&&(!["storage","shelfLife"].includes(k)||show("storage")));
 const serving=show("serving")?value(l,sku.servingSuggestions||sku.serving||node.facts.servingSuggestions||node.facts.serving):"";
 return <><div className={"mc-detail"+(!media.length&&!video?" mc-detail-no-gallery":"")}><div className="mc-gallery">
 {media.length>0&&<><button className="mc-image" type="button" aria-label={t(l,"zoom")} onClick={()=>setZoom(!zoom)}><img src={media[Math.min(current,media.length-1)]} alt={value(l,node.name)} /></button>
 {media.length>1&&<div className="mc-thumbs" aria-label={t(l,"photos")}>{media.map((src,i)=><button key={src} type="button" onClick={()=>{setCurrent(i);setZoom(false)}} aria-pressed={i===current}><img src={src} alt={t(l,"photos")+" "+(i+1)}/></button>)}</div>}
 {zoom&&<div className="mc-zoom" role="dialog" aria-modal="true" aria-label={t(l,"zoom")} onClick={()=>setZoom(false)} onKeyDown={e=>{if(e.key==="Escape")setZoom(false)}}><button autoFocus type="button" onClick={()=>setZoom(false)}>{t(l,"close")} ×</button><img src={media[Math.min(current,media.length-1)]} alt={value(l,node.name)}/></div>}</>}
 {video&&<video controls preload="metadata" src={video}/>}</div>
 <div className="mc-product-info"><p className="mc-kicker">{value(l,node.group)}</p>{node.brand&&<SiteLink href={url(l,node.brandPath)}>{catalog.nodes[node.brandPath]?.logo&&<img className="mc-brand-logo" src={catalog.nodes[node.brandPath].logo} alt=""/>}{value(l,node.brand)}</SiteLink>}<h1>{value(l,node.name)}</h1>{node.description&&<p>{value(l,node.description)}</p>}
 {attributes.map(k=>{const values=unique(node.skus.map(s=>attribute(s,k)));return values.length>1?<label className="mc-select" key={k}>{t(l,k)}<select value={attribute(sku,k)} onChange={e=>change(k,e.target.value)}>{values.map(v=><option key={v}>{v}</option>)}</select></label>:values.length===1?<p key={k}><strong>{t(l,k)}: </strong>{values[0]}</p>:null})}
 {node.skus.length>1?<label className="mc-select">{t(l,"sku")}<select value={sku.id} onChange={e=>{setSelected(e.target.value);setCurrent(0)}}>{node.skus.map(s=><option key={s.id} value={s.id}>{s.code}</option>)}</select></label>:<p><strong>{t(l,"sku")}: </strong>{sku.code}</p>}
 {show("features")&&sku.features.length>0&&<ul className="mc-features">{sku.features.map((f,i)=><li key={i}>{value(l,f)}</li>)}</ul>}
 {show("enquiry")&&<SiteLink href="#trade-enquiry" className="button filled">{t(l,"inquire")}</SiteLink>}</div></div>
 {(about||sku.nutrition.length>0||info.length>0||specifications.length>0)&&<Section title={t(l,"about")}>
 {about&&<p>{about}</p>}
 {info.map(k=><div key={k}><h3>{t(l,k)}</h3><p>{value(l,facts[k])}</p></div>)}
 {specifications.length>0&&<dl>{specifications.map((s,i)=><div key={i}><dt>{value(l,s.name)}</dt><dd>{value(l,s.value)}</dd></div>)}</dl>}
 {sku.nutrition.length>0&&<div><h3>{t(l,"nutrition")}</h3>{sku.servingSize&&<p>{choose(l,"Serving size","حجم الحصة","Portion","Размер порции")}: {num(l,sku.servingSize)} ml · {choose(l,"Servings per container","الحصص في العبوة","Portions par emballage","Порций в упаковке")}: {num(l,sku.servingsPerContainer)}</p>}<div className="mc-table-scroll"><table><thead><tr><th scope="col">{t(l,"nutrition")}</th><th scope="col">{t(l,"per100")}</th><th scope="col">{t(l,"perServing")}</th>{sku.nutrition.some(r=>r.dailyValue!=null)&&<th scope="col">{t(l,"daily")}</th>}</tr></thead><tbody>{sku.nutrition.map((r,i)=><tr key={i}><th scope="row">{value(l,r.name)}</th><td>{r.per100==null?"—":num(l,r.per100)+" "+r.unit}</td><td>{r.perServing==null?"—":num(l,r.perServing)+" "+r.unit}</td>{sku.nutrition.some(r=>r.dailyValue!=null)&&<td>{num(l,r.dailyValue)}</td>}</tr>)}</tbody></table></div></div>}
 </Section>}
 {(serving||servingMedia)&&<Section title={t(l,"serving")}>{serving&&<p>{serving}</p>}{servingMedia&&<img className="mc-serving" src={servingMedia} alt={t(l,"serving")} loading="lazy"/>}</Section>}
 {certificates.length>0&&<Section title={t(l,"certifications")}><ul>{certificates.map((c,i)=><li key={i}><SiteLink href={c.url} target="_blank" rel="noopener noreferrer">{value(l,c.name)}</SiteLink></li>)}</ul></Section>}
 {show("trade")&&(trade.length>0||sku.barcode||sku.caseBarcode)&&<Section title={t(l,"trade")}><dl>{sku.barcode&&<div><dt>{choose(l,"Unit GTIN","الرمز الشريطي للوحدة","GTIN unité","GTIN единицы")}</dt><dd>{sku.barcode}</dd></div>}{sku.caseBarcode&&<div><dt>{choose(l,"Case GTIN","الرمز الشريطي للكرتون","GTIN carton","GTIN коробки")}</dt><dd>{sku.caseBarcode}</dd></div>}{trade.map((r,i)=><div key={i}><dt>{value(l,r.name)}</dt><dd>{value(l,r.value)}</dd></div>)}</dl></Section>}
 {docs.length>0&&<Section title={t(l,"download")}><ul>{docs.map((d,i)=><li key={i}><SiteLink href={d.url} target="_blank" rel="noopener noreferrer">{value(l,d.name)}</SiteLink></li>)}</ul></Section>}
 {whereToBuy.length>0&&<Section title={t(l,"whereToBuy")}><ul>{whereToBuy.map((c,i)=><li key={i}><SiteLink href={c.url} target="_blank" rel="noopener noreferrer">{value(l,c.name)}</SiteLink></li>)}</ul></Section>}
 {faq.length>0&&<Section title={t(l,"faq")}>{faq.map((f,i)=><details key={i}><summary>{value(l,f.question)}</summary><p>{value(l,f.answer)}</p></details>)}</Section>}
 {show("enquiry")&&<section className="mc-section" id="trade-enquiry"><h2>{t(l,"inquire")}</h2><TradeInquiry key={sku.id} l={l} product={node} sku={sku}/><SiteLink className="mc-link" href={url(l,"contact")}>{t(l,"consumer")}</SiteLink></section>}
 {show("related")&&related.length>0&&<Section title={t(l,"related")}><div className="mc-grid">{related.slice(0,6).map(p=><Card key={p.path} l={l} node={p} product/>)}</div></Section>}</>;
}
export default function ProductCatalog({l,catalog,path}){
 const node=catalog?.nodes?.[path];if(!node)return null;
 return <div className="mc-catalog" dir={l==="ar"?"rtl":"ltr"}><Breadcrumb l={l} catalog={catalog} node={node}/>{node.kind==="product"?<Detail key={node.id} l={l} catalog={catalog} node={node}/>:<Browse key={node.id} l={l} catalog={catalog} node={node}/>}</div>;
}
