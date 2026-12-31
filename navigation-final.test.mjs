import test from "node:test";
import assert from "node:assert/strict";
import {buildFinalNavigation,MAIN_PATHS,ABOUT_PATHS,MANUFACTURING_PATHS,LEGAL_PATHS,MAIN_MENU_NAME} from "./app/final-navigation.js";
const groups=["functional-drinks","non-alcoholic-malt","energy-drinks","carbonated-soft-drinks","mocktails","sparkling-waters-mixers"];
const catalog={menu:groups.map(slug=>({path:"products/"+slug,title:{en:slug,ar:slug,fr:slug,ru:slug},children:[{path:"products/"+slug+"/subgroup",title:{en:"hidden"},children:[]}]}))};
const paths=[...MAIN_PATHS,...ABOUT_PATHS,...MANUFACTURING_PATHS,...LEGAL_PATHS,...groups.map(p=>"products/"+p),"products/functional-drinks/subgroup","careers","news","articles","new-live","trade/thank-you"];
test("exact approved root and About navigation; six category links only",()=>{
 const result=buildFinalNavigation({paths,catalog});
 assert.deepEqual(result.main.map(x=>x.path),["","story","products","manufacturing-technology","news","contact"]);
 assert.deepEqual(result.main.map(x=>x.title.en),["Home","About Us","Products","Manufacturing","News & Insights","Contact Us"]);
 assert.deepEqual(result.main[1].children.map(x=>x.path),["story","company-profile","contact"]);
 assert.deepEqual(result.main[2].children.map(x=>x.path),groups.map(p=>"products/"+p));
 assert.ok(result.main[2].children.every(x=>x.children.length===0));
 assert.deepEqual(result.main[3].children.map(x=>x.path),["manufacturing-technology"]);
 assert.deepEqual(result.legal.map(x=>x.path),["privacy","terms"]);
});
test("stale CMS menu and active news cannot reintroduce retired sections",()=>{
 const result=buildFinalNavigation({paths,catalog,menuRecords:[{en:MAIN_MENU_NAME,fields:{links:["news","careers","new-live"]}}],news:{active:true}});
 assert.deepEqual(result.main.map(x=>x.path),MAIN_PATHS);
 assert.ok(result.main.flatMap(n=>[n.path,...n.children.map(c=>c.path)]).every(p=>!["careers","new-live","articles"].includes(p)));
});
