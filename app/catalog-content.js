/** The catalog deliberately has no editorial fallback: only approved, enabled
 * immutable records and their approved ancestors/SKUs can produce a route. */
export const catalogModules=["CatalogGroups","CatalogSubgroups","CatalogBrands","CatalogProducts","CatalogSKUs","CatalogFields","CatalogDocuments"];
const locales=["en","ar","fr","ru"], slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const object=v=>v&&typeof v==="object"&&!Array.isArray(v);
const text=v=>typeof v==="string"&&v.trim()?v.trim():null;
const live=r=>r?.status==="published"&&uuid.test(r.id||"")&&object(r.fields)&&r.fields.approved===true&&r.fields.enabled!==false&&r.fields.display!=="hide";
const pair=v=>object(v)&&text(v.en)&&text(v.ar)?Object.fromEntries(locales.map(l=>[l,text(v[l])||text(v.en)])):null;
const translated=v=>object(v)&&locales.every(l=>!!text(v[l]));
const list=v=>Array.isArray(v)?v:[];
const sort=rows=>[...rows].sort((a,b)=>(a.fields.position||0)-(b.fields.position||0)||a.id.localeCompare(b.id));
const rootName={en:"Products",ar:"المنتجات",fr:"Produits",ru:"Продукты"};
const rootDescription={en:"Explore the MIVAN beverage portfolio.",ar:"اكتشف مجموعة مشروبات ميوان.",fr:"Découvrez la gamme de boissons MIVAN.",ru:"Откройте для себя ассортимент напитков MIVAN."};
const validMedia=/^\/api\/v1\/media\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\/$/i;
export function projectCatalog(records=[],mediaFor=()=>null){
  const valid=records.filter(live);
  const rows=m=>sort(valid.filter(r=>r.module===m));
  const resolve=(id,mime="image/")=>{const value=mediaFor(id,mime);return typeof value==="string"&&validMedia.test(value)?value:null;};
  const media=r=>[...new Set([r.asset,r.fields.image,...list(r.fields.media),...list(r.fields.gallery)].map(id=>resolve(id)).filter(Boolean))];
  const clip=r=>[r.fields.video,...list(r.fields.media)].map(id=>resolve(id,"video/mp4")).find(Boolean)||null;
  const safeHttps=v=>{if(typeof v!=="string"||!/^https:\/\//i.test(v)||/\s/.test(v))return null;try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password&&u.hostname?v:null;}catch{return null;}};
  const certs=new Map(records.filter(r=>r?.module==="Certificates"&&live(r)&&(!r.fields.validUntil||r.fields.validUntil>=new Date().toISOString().slice(0,10))&&(!r.fields.validFrom||r.fields.validFrom<=new Date().toISOString().slice(0,10))).flatMap(r=>{const name=pair(r),url=resolve(r.fields.pdf||r.asset,"application/pdf");return name&&url?[[r.id,{name,url,language:r.fields.language}]]:[];}));
  const extras=f=>({faq:list(f.faq).filter(x=>object(x)&&pair(x.question)&&pair(x.answer)).map(x=>({question:pair(x.question),answer:pair(x.answer)})),whereToBuy:list(f.whereToBuy).filter(x=>object(x)&&x.approved===true&&pair(x.label)&&safeHttps(x.url)).map(x=>({name:pair(x.label),url:safeHttps(x.url)})),servingMedia:resolve(f.servingMedia),certificates:list(f.certificates).map(id=>certs.get(id)).filter(Boolean)});
  const extrasTranslated=f=>list(f.faq).every(x=>translated(x.question)&&translated(x.answer))&&list(f.whereToBuy).filter(x=>x?.approved===true).every(x=>translated(x.label));
  const localeFacts=["description","type","flavour","variant","packaging","ingredients","allergens","warnings","storage","shelfLife","country","serving","servingSuggestions","shortDescription","about"];
  const facts=r=>Object.fromEntries(localeFacts.flatMap(k=>{const p=pair(r.fields[k]);return p?[[k,p]]:[]}));
  const nodes={}, key={};
  const root={id:"catalog-root",kind:"root",path:"products",name:rootName,description:rootDescription,media:[],children:[],parents:[],complete:true};
  nodes[root.path]=root;
  function add(row,parent,kind,path){
    const name=pair(row),description=pair(row.fields.description);
    if(!name||!slug.test(row.fields.slug||"")||!parent||nodes[path])return null;
    const node={id:row.id,kind,path,name,description,media:media(row),video:clip(row),logo:resolve(row.fields.logo),modules:{...row.fields.modules},parents:[...parent.parents,parent.path],children:[],complete:translated(row)&&(!description||translated(row.fields.description))};
    nodes[path]=node;key[row.id]=node;parent.children.push(path);return node;
  }
  for(const r of rows("CatalogGroups"))add(r,root,"group","products/"+r.fields.slug);
  for(const r of rows("CatalogSubgroups")){const p=key[r.fields.group];if(p?.kind==="group")add(r,p,"subgroup",p.path+"/"+r.fields.slug);}
  for(const r of rows("CatalogBrands")){
    const g=key[r.fields.group],s=r.fields.subgroup?key[r.fields.subgroup]:null;
    if(g?.kind!=="group"||(r.fields.subgroup&&(!s||s.kind!=="subgroup"||!s.parents.includes(g.path))))continue;
    const p=s||g;add(r,p,"brand",p.path+"/brand/"+r.fields.slug);
  }
  const products=[];
  for(const r of rows("CatalogProducts")){
    const f=r.fields,g=key[f.group],s=f.subgroup?key[f.subgroup]:null,b=f.brand?key[f.brand]:null;
    if(g?.kind!=="group"||(f.subgroup&&(!s||s.kind!=="subgroup"||!s.parents.includes(g.path)))||(f.brand&&(!b||b.kind!=="brand"||!b.parents.includes((s||g).path))))continue;
    const p=b||s||g,n=add(r,p,"product",p.path+"/product/"+f.slug);
    if(n){Object.assign(n,{facts:facts(r),...extras(f),complete:n.complete&&extrasTranslated(f),skus:[],brand:b?.name||null,brandPath:b?.path||null,group:g.name,groupPath:g.path,subgroup:s?.name||null,subgroupPath:s?.path||null,related:list(f.related),video:clip(r)});products.push(n);}
  }
  const fields=new Map(rows("CatalogFields").map(r=>[r.id,pair(r)]).filter(x=>x[1]));
  const skuById={};
  const finite=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0;
  for(const r of rows("CatalogSKUs")){
    const p=key[r.fields.product];if(p?.kind!=="product")continue;
    const f=r.fields, code=text(f.skuCode);
    if(!code)continue;
    const sku={id:r.id,code,name:pair(r),...facts(r),...extras(f),volume:finite(f.volume)&&f.volume>0?f.volume:null,servingSize:finite(f.servingSize)?f.servingSize:null,servingsPerContainer:finite(f.servingsPerContainer)?f.servingsPerContainer:null,barcode:text(f.barcode),caseBarcode:text(f.caseBarcode),modules:{...f.modules},media:media(r),video:clip(r),features:list(f.features).map(pair).filter(Boolean),
      nutrition:list(f.nutrition).filter(n=>object(n)&&pair(n.name)&&text(n.unit)&&(finite(n.per100)||finite(n.perServing)||finite(n.dailyValue))).map(n=>({name:pair(n.name),unit:text(n.unit),per100:finite(n.per100)?n.per100:null,perServing:finite(n.perServing)?n.perServing:null,dailyValue:finite(n.dailyValue)?n.dailyValue:null})),
      trade:list(f.trade).filter(v=>object(v)&&pair(v.name)&&pair(v.value)).map(v=>({name:pair(v.name),value:pair(v.value)})),
      specifications:list(f.specifications).filter(v=>object(v)&&fields.has(v.field)&&pair(v.value)).map(v=>({name:fields.get(v.field),value:pair(v.value)})),documents:[],complete:translated(r)&&extrasTranslated(f)&&localeFacts.every(k=>!pair(f[k])||translated(f[k]))&&list(f.features).every(translated)&&list(f.nutrition).every(x=>translated(x.name))&&list(f.trade).every(x=>translated(x.name)&&translated(x.value))&&list(f.specifications).every(x=>translated(x.value))};
    if(sku.name){p.skus.push(sku);skuById[r.id]=sku;}
  }
  // An access field is mandatory; restricted/hidden files never become public links.
  for(const r of rows("CatalogDocuments")){
    const f=r.fields,s=skuById[f.sku];if(!s||f.access!=="public")continue;
    const document=resolve(f.document,"application/pdf");
    if(document&&pair(r))s.documents.push({name:pair(r),url:document});
  }
  // Products without an approved SKU are not discoverable; do not silently
  // substitute a marketing/fallback item for a draft or expired SKU.
  for(const p of products.filter(p=>!p.skus.length)){const parent=nodes[p.parents.at(-1)];parent.children=parent.children.filter(x=>x!==p.path);delete nodes[p.path];}
  const published=products.filter(p=>p.skus.length);
  for(const p of published)p.complete=p.complete&&p.skus.every(s=>s.complete);
  const tree=path=>{const n=nodes[path];return {path,title:n.name,children:n.children.filter(x=>nodes[x]).map(tree)}};
  return {routes:Object.keys(nodes),nodes,products:published,root:"products",menu:root.children.map(tree)};
}
export const catalogTitle=(catalog,path,l)=>catalog?.nodes?.[path]?.name?.[l]||null;
export const catalogDescription=(catalog,path,l)=>catalog?.nodes?.[path]?.description?.[l]||null;
export const catalogTranslationReady=(catalog,path,l)=>["en","ar"].includes(l)||catalog?.nodes?.[path]?.complete===true;
