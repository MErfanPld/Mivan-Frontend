import test from "node:test";
import assert from "node:assert/strict";
import { projectPublicSite,pageContent,pageSeo,contentReady,pendingCopy } from "./app/public-content.js";
import { routes } from "./app/data.js";
const id=(n)=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
const r=(n,module,fields,en="English",ar="العربية",asset="",status="published")=>({id:id(n),module,en,ar,fields,asset,status,version:2,updatedAt:"2026-01-01T00:00:00Z"});
const pair=(en,ar)=>({en,ar});
test("empty or unavailable API keeps routes but never displays or indexes sample content",()=>{
 const site=projectPublicSite();
 assert.ok(routes.every(path=>site.routes.includes(path)));
 assert.ok(site.routes.includes("products")&&site.routes.includes("manufacturing-technology")&&!site.routes.includes("cookie-settings"));
 assert.equal(site.catalog.products.length,0);
 assert.equal(pageSeo(site,"manufacturing-technology","en").indexable,false);
 assert.ok(site.routes.includes("news"));
 assert.equal(pageSeo(site,"news","en").indexable,false);
 assert.equal(site.products.length,0);
 assert.equal(site.articles.length,0);
 assert.equal(site.films.length,0);
 assert.equal(pageSeo(site,"trade/thank-you","en").indexable,false);
 assert.equal(pageSeo(site,"story","ar").indexable,false);
 assert.equal(pageSeo(site,"story","en").description,pendingCopy.en);
 assert.deepEqual(site.livePaths,[]);
});
test("only published records override copy and route, media and SEO remain safe",()=>{
 const secure="/api/v1/media/"+id(1)+"/";
 const rows=[
 r(1,"Media",{mime:"image/webp"},"Image","صورة",secure),
 r(2,"Pages",{path:"story",heading:pair("Live Heading","العنوان المنشور"),sections:[id(3)]}),
 r(3,"Sections",{path:"story",page:id(2),position:1,body:pair("Published paragraph","فقرة منشورة")}),
 r(4,"SEO",{path:"story",title:pair("Live SEO","عنوان سيو"),description:pair("Verified text","وصف") ,canonicalPath:"story",indexable:false,socialImage:id(1)}),
 r(5,"Pages",{path:"private-draft"},"SECRET-DRAFT","سري","","draft"),
 r(6,"Categories",{slug:"sparkling"},"New category","تصنيف"),
 r(7,"Products",{slug:"limona",group:id(6),n:pair("Published drink","مشروب"),sub:pair("Live sub","نكهة"),desc:pair("Live desc","وصف"),pack:pair("Glass","زجاج"),color:"#abc123"},"Live","منشور",secure),
 r(8,"Specifications",{product:id(7),verified:true,ingredients:pair("Verified ingredients","مكونات مؤكدة")}),
 r(9,"Products",{slug:"menta",group:id(6),n:pair("DRAFT PRODUCT","مسودة"),sub:pair("Draft","مسودة"),desc:pair("Draft","مسودة"),pack:pair("Glass","زجاج"),color:"#abc123"},"Draft","مسودة","","draft"),
 r(10,"Pages",{path:"new-live"},"Published page","صفحة"),
 r(11,"Menus",{location:"header",links:[{page:id(10),label:pair("Custom link","رابط") },"private-draft"]}),
 ];
 const site=projectPublicSite(rows,null,true);
 assert.equal(pageContent(site,"story","en").title,"Live Heading");
 assert.equal(pageContent(site,"story","ar").body,"فقرة منشورة");
 assert.equal(pageSeo(site,"story","en").title,"Live SEO");
 assert.equal(pageSeo(site,"story","en").image,secure);
 assert.equal(pageSeo(site,"story","ar").indexable,false);
 assert.ok(!site.routes.includes("private-draft"));
 assert.ok(site.routes.includes("new-live"));
 assert.equal(site.products.length,0); // legacy products require migration into approved catalog
 assert.equal(pageSeo(site,"drinks/sparkling/menta","en").indexable,false);
 assert.deepEqual(site.menus.header.map(x=>x.path),["new-live"]);
 assert.equal(site.mediaFor("https://evil.invalid/foo.webp"),null);
 assert.equal(site.mediaFor("/api/v1/media/"+id(99)+"/"),null);
});

test("QA preview fallback remains non-indexable", () => {
  const old=process.env.MIVAN_QA_PREVIEW;
  process.env.MIVAN_QA_PREVIEW="1";
  try {
    const site=projectPublicSite([],null);
    const seo=pageSeo(site,"","en");
    assert.equal(seo.indexable,false);
    assert.equal(seo.follow,false);
  } finally { if(old===undefined) delete process.env.MIVAN_QA_PREVIEW; else process.env.MIVAN_QA_PREVIEW=old; }
});

test("all four published locales override static, draft stays excluded",()=>{
 const tr={en:"Live content",ar:"المحتوى المنشور",fr:"Contenu publié",ru:"Опубликованный контент"};
 const rows=[
  {...r(20,"Pages",{path:"story",heading:tr,sections:[id(21)]}),...tr},
  {...r(21,"Sections",{path:"story",page:id(20),position:1,body:tr}),...tr},
  {...r(22,"SEO",{path:"story",title:tr,description:tr}),...tr},
  {...r(23,"Pages",{path:"new-draft"}, "Draft","مسودة","","draft"),...tr},
 ];
 const site=projectPublicSite(rows,null,true);
 for(const l of ["en","ar","fr","ru"]){
  assert.equal(pageContent(site,"story",l).title,tr[l]);
  assert.equal(pageContent(site,"story",l).body,tr[l]);
  assert.equal(pageSeo(site,"story",l).title,tr[l]);
  assert.equal(pageSeo(site,"story",l).indexable,true);
 }
 assert.equal(site.routes.includes("new-draft"),false);
 assert.deepEqual(Object.keys(pageSeo(site,"story","fr").alternates),["en","ar","fr","ru","x-default"]);
});
test("changed bilingual source never reuses unrelated static FR/RU translation",()=>{
 const changed={en:"New company information",ar:"معلومات جديدة"};
 const site=projectPublicSite([r(30,"Pages",{path:"story",heading:changed,sections:[id(31)]},changed.en,changed.ar),r(31,"Sections",{path:"story",page:id(30),position:1,body:changed},changed.en,changed.ar)],null,true);
 assert.equal(pageContent(site,"story","fr").title,changed.en);
 assert.equal(pageSeo(site,"story","fr").indexable,false);
 assert.equal(pageSeo(site,"story","en").indexable,true);
 assert.equal(pageSeo(site,"story","en").alternates.fr,undefined);
});
test("published new untranslated pages show deliberate English fallback without FR/RU indexing",()=>{
 const site=projectPublicSite([r(40,"Pages",{path:"new-information",sections:[id(41)]},"English page","صفحة عربية"),r(41,"Sections",{path:"new-information",page:id(40),position:1,body:pair("Approved body","نص معتمد")},"English page","صفحة عربية")],null,true);
 assert.equal(pageContent(site,"new-information","ru").title,"English page");
 assert.equal(pageSeo(site,"new-information","ru").indexable,false);
 assert.equal(pageSeo(site,"new-information","en").indexable,true);
});

test("approved home scenes only; missing and archived sections never use sample text",()=>{
 const tr={en:"Approved scene",ar:"عنوان معتمد",fr:"Section approuvée",ru:"Утверждено"};
 const rows=[r(80,"Pages",{path:"",sections:[id(81),id(82),id(83)]}),r(81,"Sections",{path:"",page:id(80),position:1,heading:tr,body:tr,cta:tr,link:"story"}),r(82,"Sections",{path:"",page:id(80),position:2,heading:tr,body:tr},"Draft","مسودة","","draft"),r(83,"Sections",{path:"",page:id(80),position:3,heading:tr,body:tr},"Archived","مؤرشف","","archived")];
 const site=projectPublicSite(rows,null,true);
 assert.equal(site.films.length,1); assert.equal(site.films[0].en[1],tr.en);
 assert.equal(contentReady(site,"","en"),true);assert.equal(contentReady(site,"privacy","en"),false);
 assert.equal(pageSeo(site,"privacy","en").description,pendingCopy.en);
});

test("manufacturing body is bilingual, optional published section video, untranslated locales stay nonindexable",()=>{
 const tr={en:"Manufacturing & Technology",ar:"التصنيع والتكنولوجيا",fr:"Fabrication et technologie",ru:"Производство и технологии"};
 const body={en:"Approved text",ar:"النص المعتمد",fr:"",ru:""};
 const video="/api/v1/media/"+id(901)+"/";
 const rows=[r(901,"Media",{mime:"video/mp4"},"Video","فيديو",video),r(902,"Pages",{path:"manufacturing-technology",heading:tr,sections:[id(903)]}),r(903,"Sections",{path:"manufacturing-technology",page:id(902),position:1,heading:body,body,media:id(901)})];
 const site=projectPublicSite(rows,null,true);
 assert.equal(site.sections["manufacturing-technology"][0].video,video);
 assert.equal(site.sections["manufacturing-technology"][0].body.ar,body.ar);
 assert.equal(pageSeo(site,"manufacturing-technology","en").indexable,true);
 assert.equal(pageSeo(site,"manufacturing-technology","ar").indexable,true);
 assert.equal(pageSeo(site,"manufacturing-technology","fr").indexable,false);
 assert.equal(pageSeo(site,"manufacturing-technology","ru").indexable,false);
 assert.equal(projectPublicSite(rows.slice(1),null,true).sections["manufacturing-technology"][0].video,null);
});

test("every locale has a linked Coming Soon news landing without legacy CMS or draft leakage",()=>{
 const records=[
   r(101,"Pages",{path:"news",heading:pair("Old News","الأخبار القديمة"),sections:[id(102)]}),
   r(102,"Sections",{path:"news",page:id(101),position:1,body:pair("Old sample news","نموذج قديم")})
 ];
 const site=projectPublicSite(records,null,true,{news:{active:false,categories:[],articles:[]}});
 assert.deepEqual(site.finalNav.main.map(x=>x.path),["story","products","manufacturing-technology","news"]);
 assert.deepEqual(site.finalNav.main.at(-1).children,[]);
 for(const l of ["en","ar","fr","ru"]){
   assert.ok(site.finalNav.main.at(-1).title[l]);
   assert.equal(contentReady(site,"news",l),false);
   const seo=pageSeo(site,"news",l);
   assert.equal(seo.indexable,false);
   assert.equal(seo.description,pendingCopy[l]);
   assert.notEqual(seo.title,"Old News");
 }
});

test("retired pages cannot reappear from published CMS records, menus, aliases or home CTAs",async()=>{
 const {RETIRED_PAGES,isRetiredStudioRecord}=await import("./app/retired-pages.js");
 const rows=RETIRED_PAGES.map((path,i)=>r(1000+i,"Pages",{path}));
 rows.push(r(1100,"Pages",{path:"",sections:[id(1101)]}),
   r(1101,"Sections",{path:"",page:id(1100),position:3,heading:pair("Verified home heading","عنوان"),body:pair("Verified body","النص"),cta:pair("Explore","استكشف"),link:"business-partnerships"}),
   r(1102,"Menus",{location:"header",links:RETIRED_PAGES.map(path=>({path}))}),
   r(1103,"Pages",{path:"contact",sections:[id(1104)]}),r(1104,"Sections",{path:"contact",page:id(1103),position:1,body:pair("Approved contact","تواصل")}));
 const site=projectPublicSite(rows,null,true);
 for(const path of RETIRED_PAGES){
   assert.ok(!site.routes.includes(path),path);
   assert.equal(site.pageRecords[path],undefined,path);
   assert.equal(contentReady(site,path,"en"),false,path);
   assert.equal(pageSeo(site,path,"en").indexable,false,path);
   assert.ok(isRetiredStudioRecord({module:"Pages",fields:{path}}));
 }
 assert.ok(site.routes.includes("contact"));
 assert.equal(site.films[0].id,null);
 assert.equal(site.sections[""][0].link,null);
 assert.equal(site.menus.header.length,0);
 assert.equal(site.finalNav.main.flatMap(n=>[n.path,...n.children.map(c=>c.path)]).some(p=>RETIRED_PAGES.includes(p)),false);
 assert.ok(!isRetiredStudioRecord({module:"CatalogDocuments",fields:{path:"catalogs"}}));
});
