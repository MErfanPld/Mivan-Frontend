import test from 'node:test';
import assert from 'node:assert/strict';
import {projectCatalog,catalogTitle,catalogTranslationReady} from './app/catalog-content.js';
const tr=(s)=>({en:s,ar:s+' AR',fr:s+' FR',ru:s+' RU'});
const id=(n)=>"aaaaaaaa-aaaa-4aaa-8aaa-"+String(n).padStart(12,"0");
const r=(module,n,name,fields={})=>({id:id(n),...tr(name),status:"published",module,fields:{approved:true,enabled:true,display:"auto",slug:name.toLowerCase().replaceAll(" ","-"),...fields}});
const media=id=>id?"/api/v1/media/"+id+"/":null;
const group=r("CatalogGroups",1,"Functional Drinks");
const subgroup=r("CatalogSubgroups",2,"Vitamin",{group:id(1)});
const brand=r("CatalogBrands",3,"Vitavan",{group:id(1),subgroup:id(2)});
const product=r("CatalogProducts",4,"Multivitamin",{group:id(1),subgroup:id(2),brand:id(3)});
const sku=r("CatalogSKUs",5,"250 ml",{product:id(4),skuCode:"SKU-250",volume:250,packaging:tr("Can"),media:[id(6)],features:[tr("Sparkling")],nutrition:[{name:tr("Energy"),unit:"kcal",per100:0,perServing:0}],trade:[{name:tr("Case count"),value:tr("12")}]});
const doc=r("CatalogDocuments",7,"Certificate",{sku:id(5),document:id(6),access:"restricted"});
const publicDoc=r("CatalogDocuments",8,"Catalogue",{sku:id(5),document:id(6),access:"public"});
test("published complete SKU tree and route projected only with its approved ancestors",()=>{
 const c=projectCatalog([group,subgroup,brand,product,sku,doc,publicDoc],media);
 assert.deepEqual(c.routes,["products","products/functional-drinks","products/functional-drinks/vitamin","products/functional-drinks/vitamin/brand/vitavan","products/functional-drinks/vitamin/brand/vitavan/product/multivitamin"]);
 assert.equal(c.products.length,1);assert.equal(c.products[0].skus[0].nutrition[0].per100,0);assert.equal(c.products[0].skus[0].documents.length,1);assert.equal(c.menu[0].children[0].children[0].children[0].title.en,"Multivitamin");
 assert.equal(catalogTitle(c,c.products[0].path,"ar"),"Multivitamin AR");assert.equal(catalogTranslationReady(c,c.products[0].path,"fr"),true);
});
test("no fallback products; unpublished/disabled ancestor, hidden SKU and restricted document fail closed",()=>{
 for(const bad of [{...brand,status:"draft"},{...group,fields:{...group.fields,enabled:false}},{...sku,fields:{...sku.fields,display:"hide"}},{...sku,fields:{...sku.fields,approved:false}}]){
 const c=projectCatalog([group,subgroup,brand,product,sku].map(r=>r.id===bad.id?bad:r),media);assert.equal(c.products.length,0);assert.ok(c.routes.every(p=>!p.includes("/product/")));
 }
 assert.deepEqual(projectCatalog().routes,["products"]);
});
test("optional group-only hierarchy, orphan relations and media protocol safety",()=>{
 const p=r("CatalogProducts",10,"Classic",{group:id(1)});const s=r("CatalogSKUs",11,"Classic",{product:id(10),skuCode:"X",media:[id(6)],volume:330});
 const c=projectCatalog([group,p,s],()=>"javascript:alert(1)");assert.equal(c.products[0].path,"products/functional-drinks/product/classic");assert.deepEqual(c.products[0].skus[0].media,[]);
 const orphan={...p,fields:{...p.fields,brand:id(22)}};assert.equal(projectCatalog([group,orphan,s],media).products.length,0);
});
test('approved consumer modules, serving media, certificate validity and video',()=>{
 const p={...product,fields:{...product.fields,faq:[{question:tr('Q'),answer:tr('A')}],whereToBuy:[{label:tr('Valid'),url:'https://example.com/store',approved:true},{label:tr('Unsafe'),url:'javascript:alert(1)',approved:true},{label:tr('Pending'),url:'https://example.com/',approved:false}],servingMedia:id(80),certificates:[id(81),id(82),id(83)],video:id(84)}};
 const good=r('Certificates',81,'Official certificate',{pdf:id(85),language:'en',validUntil:'2099-12-31'}), expired=r('Certificates',82,'Expired',{pdf:id(85),language:'en',validUntil:'2000-01-01'}), pending=r('Certificates',83,'Pending',{pdf:id(85),language:'en',approved:false});
 const resolve=(ident,mime)=>({[id(80)]:'image/',[id(84)]:'video/mp4',[id(85)]:'application/pdf'}[ident]===mime)?media(ident):null;
 const c=projectCatalog([group,subgroup,brand,p,sku,good,expired,pending],resolve).products[0];
 assert.equal(c.faq.length,1);assert.equal(c.whereToBuy.length,1);assert.equal(c.whereToBuy[0].name.en,'Valid');assert.equal(c.servingMedia,media(id(80)));assert.equal(c.certificates.length,1);assert.equal(c.video,media(id(84)));assert.equal(c.certificates[0].name.en,'Official certificate');
});
