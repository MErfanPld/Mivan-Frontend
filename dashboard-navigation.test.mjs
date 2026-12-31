import test from "node:test";
import assert from "node:assert/strict";
import {allowedModules,groups} from "./app/api.js";
import {routes} from "./app/data.js";
import {MAIN_PATHS,ABOUT_PATHS,MANUFACTURING_PATHS,LEGAL_PATHS} from "./app/final-navigation.js";
import {visibleGroups,sitePages,groupFor,scopeRows,listAllRecords,pageHref,systemPaths} from "./app/dashboard/navigation.js";
import {RETIRED_PAGES,isRetiredStudioModule} from "./app/retired-pages.js";
import {translator} from "./app/dashboard/locale.js";
test("sidebar contains only core pages and one products entry under actual grants",()=>{
 const admin=allowedModules(["content.read","content.write","accounts.manage","inquiries.manage"]);
 const modules=visibleGroups(admin).flatMap(g=>g.items).filter(i=>i.module).map(i=>i.module);
 assert.deepEqual(modules,["CatalogProducts","Articles"]);
 assert.deepEqual(visibleGroups(admin).map(g=>g.id),["home","about","products","manufacturing","news","morePages"]);
 assert.deepEqual(visibleGroups(["Users","Roles"]),[]);
 assert.deepEqual(visibleGroups([]),[]);
}); 
test("canonical site paths are represented exactly; redirect aliases excluded",()=>{
  const paths=sitePages.map(p=>p[0]);
  assert.equal(new Set(paths).size,paths.length);
  for(const path of [...ABOUT_PATHS,...MANUFACTURING_PATHS,...LEGAL_PATHS,"","sitemap","trade/thank-you"])assert.ok(paths.includes(path),path);
  assert.ok(RETIRED_PAGES.every(p=>!paths.includes(p)));
  assert.ok(!paths.includes("drinks")&&!paths.includes("production")&&!paths.includes("quality")&&!paths.includes("articles"));
  assert.deepEqual(MAIN_PATHS,["","story","products","manufacturing-technology","news","contact"]);
  assert.equal(groupFor("Pages","story"),"about");
  assert.equal(groupFor("Pages",""),"home");
  assert.equal(pageHref("ar",""),"/ar/");
  assert.equal(pageHref("ru","contact"),"/ru/contact/");
  assert.ok(systemPaths.has("sitemap"));
  for(const lang of ["fa","en","ar"])for(const p of sitePages)assert.notEqual(translator(lang)(p[1]),p[1]);
});
test("page scoped rows include only exact path and correct references; home video has no page",()=>{
 const record=(id,module,fields)=>({id,module,fields:JSON.stringify(fields)});
 const rows=[
   record("p1","Pages",{path:"story"}),
   record("p2","Pages",{path:""}),
   record("s1","Sections",{path:"story",page:"p1"}),
   record("s2","Sections",{path:"story",page:"p2"}),
   record("s3","Sections",{path:"story-other"}),
   record("s4","Sections",{path:""}),
   record("v1","Videos",{page:"p1"}),
   record("v2","Videos",{}),
   record("v3","Videos",{page:"p2"}),
   record("seo","SEO",{path:"story"}),
   record("other","Articles",{path:"story"})
 ];
 assert.deepEqual(scopeRows(rows,"story").map(r=>r.id),["p1","s1","v1","seo"]);
 assert.deepEqual(scopeRows(rows,"").map(r=>r.id),["p2","s4","v2","v3"]);
 assert.deepEqual(scopeRows(rows,"missing"),[]);
});
test("page list follows pagination beyond 100 without mutation",async()=>{
 const calls=[];
 const rows=await listAllRecords(async(m,o)=>{calls.push([m,o.page,o.pageSize]);return {count:201,results:[o.page]}},"Sections",null);
 assert.deepEqual(rows,[1,2,3]);assert.equal(calls.length,3);
});
