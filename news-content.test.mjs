import test from "node:test";
import assert from "node:assert/strict";
import { projectNewsEditorial, normalizeSocialLinks, validHTTPS, footerChannels } from "./app/news-content.js";
const id="57eb2c58-8b2f-4f16-961e-5cc571463dcb", image="57eb2c58-8b2f-4f16-961e-5cc571463dca";
const en={topic:"Company",title:"News title",intro:"Summary intro",sections:[["Body","Something useful"]]}, ar={topic:"الشركة",title:"عنوان",intro:"ملخص",sections:[["محتوى","مقال"]]};
const category={slug:"company-news",position:1,labels:{en:"Company News",ar:"أخبار الشركة",fr:"Actualités",ru:"Новости"}};
const article={id,module:"Articles",status:"published",fields:{slug:"verified-news",en,ar,fr:{...en,title:"Nouvelle"},ru:{...en,title:"Новости"},image},editorial:{category:category.slug,publishedAt:"2026-12-27T00:00:00Z",updatedAt:"2026-12-28T00:00:00Z",summary:{en:"A",ar:"ب",fr:"A",ru:"А"},media:[image],relatedArticles:[],relatedProducts:[],sources:[{label:"good",url:"https://example.com/ref"},{label:"bad",url:"javascript:alert(1)"}],modules:{media:false}}};
const mediaFor=(v,kind)=>v===image&&kind==="image/"?"/api/v1/media/"+image+"/":null;
test("only explicitly active and verified news are routable",()=>{
 const feed={news:{active:true,categories:[category],articles:[article,{...article,id:"not-valid",status:"draft"},{...article,fields:{...article.fields,slug:"future"},editorial:{...article.editorial,publishedAt:null}}]}};
 const p=projectNewsEditorial(feed,{mediaFor});assert.equal(p.active,true);assert.equal(p.articles.length,1);assert.deepEqual(p.routes,["news","news/category/company-news","news/verified-news"]);assert.equal(p.titleFor("news/verified-news").fr,"Nouvelle");assert.equal(p.byPath["news/verified-news"].sources.length,1);assert.equal(p.byPath["news/verified-news"].modules.media,false);
 const disabled=projectNewsEditorial({news:{...feed.news,active:false}},{mediaFor});
 assert.deepEqual(disabled.routes,[]); assert.deepEqual(disabled.articles,[]); assert.deepEqual(disabled.byPath,{}); assert.deepEqual(disabled.categories,[]);
 assert.equal(projectNewsEditorial({news:{...feed.news,articles:[{...article,status:"draft"}]}},{mediaFor}).active,false);
});
test("unsafe links and unapproved platforms excluded; position respected",()=>{
 assert.equal(validHTTPS("javascript:alert(1)"),null);assert.equal(validHTTPS("https://user:pw@example.com"),null);
 const links=normalizeSocialLinks([{platform:"instagram",url:"https://instagram.com/mivan",position:3},{platform:"x",url:"https://x.com/mivan",position:2},{platform:"facebook",url:"https://bad-facebook.com/mivan",position:0},{platform:"snapchat",url:"https://snapchat.com/mivan",active:false},{platform:"youtube",url:"https://youtube.com/foo"}]);
 assert.deepEqual(links.map(x=>x.platform),["x","instagram"]);
});
test("missing translation is explicit, never old content",()=>{
 const p=projectNewsEditorial({news:{active:true,categories:[category],articles:[{...article,fields:{...article.fields,fr:null}}]}},{mediaFor});
 assert.equal(p.translationReady("news/verified-news","fr"),false);assert.equal(p.titleFor("news/verified-news").fr,en.title);
});

test("only published localized tags and article section flags are projected",()=>{
 const tagged={...article,editorial:{...article.editorial,tags:[{en:"Oman",ar:"عمان"},{en:"Bad-only"}],modules:{tags:false,cover:false,dates:false}}};
 const p=projectNewsEditorial({news:{active:true,categories:[category],articles:[tagged]}},{mediaFor});
 const a=p.articles[0];
 assert.deepEqual(a.tags,[{en:"Oman",ar:"عمان",fr:null,ru:null}]);
 assert.equal(a.modules.tags,false); assert.equal(a.modules.cover,false); assert.equal(a.modules.dates,false);
 assert.equal(a.publishedAt,article.editorial.publishedAt);assert.equal(a.updatedAt,article.editorial.updatedAt);
});

test("four footer channels only; no guessed social URLs, official sales mail only",()=>{
 const links=[{platform:"instagram",url:"https://instagram.com/verified-brand"},{platform:"facebook",url:"https://facebook.com/verified-brand"},{platform:"x",url:"https://x.com/verified-brand",active:false},{platform:"tiktok",url:"https://tiktok.com/@verified"}];
 const result=footerChannels(links,[{url:"mailto:hr@mivan.om"},{url:"mailto:sales@mivan.om"}]);
 assert.deepEqual(result,[{platform:"instagram",url:"https://instagram.com/verified-brand"},{platform:"facebook",url:"https://facebook.com/verified-brand"},{platform:"x",url:null},{platform:"email",url:"mailto:sales@mivan.om"}]);
 assert.ok(footerChannels([],[]).every(x=>x.url===null));
 assert.equal(footerChannels([{platform:"instagram",url:"https://instagram.com.evil.example/fake"}],[])[0].url,null);
});
