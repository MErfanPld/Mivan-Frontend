import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFinalNavigation,NAV,MAIN_MENU_NAME,ABOUT_MENU_NAME,MANUFACTURING_MENU_NAME,LEGAL_MENU_NAME} from './app/final-navigation.js';
const paths=['','story','company-profile','business-partnerships','careers','contact','products','products/functional','manufacturing-technology','quality-certifications','news','news/category/company-news','news/category/product-innovations','privacy','terms','cookies','cookie-settings','where-to-buy','new-live'];
const catalog={menu:[{path:'products/functional',title:{en:'Functional Drinks',ar:'المشروبات الوظيفية'},children:[]}]};
const categories=[{slug:'company-news',labels:{en:'Company News',ar:'أخبار الشركة'}},{slug:'product-innovations',labels:{en:'Product Innovations',ar:'ابتكارات المنتجات'}}];
const activeNews={active:true,categories};
test('client-approved root order, pending news root visible, contact nested, independent manufacturing, legal footer and dynamic products',()=>{
 const n=buildFinalNavigation({paths,catalog,news:{active:false}});
 assert.deepEqual(n.main.map(x=>x.path),['story','products','manufacturing-technology','news']);
 assert.deepEqual(n.main.map(x=>x.title.en),['About Us','Products','Manufacturing','News & Insights']);
 assert.deepEqual(n.main[3].children,[]);
 assert.deepEqual(n.main[0].children.map(x=>x.path),['story','company-profile','business-partnerships','careers','contact']);
 assert.deepEqual(n.main[2].children.map(x=>x.path),['manufacturing-technology','quality-certifications']);
 assert.equal(n.main[1].children[0].path,'products/functional');
 assert.deepEqual(n.legal.map(x=>x.path),['privacy','terms','cookies','cookie-settings']);
 const active=buildFinalNavigation({paths,catalog,news:activeNews});
 assert.equal(active.main[3].title.en,'News & Insights');
 assert.equal(active.main[3].title.ar,'الأخبار والرؤى');
 assert.deepEqual(active.main[3].children.map(x=>x.path),categories.map(c=>'news/category/'+c.slug));
});
test('previous release upgrades while new configured ordering, labels, enabled status and approved extensions are respected',()=>{
 const legacy=buildFinalNavigation({paths,catalog,menuRecords:[{en:MAIN_MENU_NAME,fields:{links:['','products','news','story','contact']}},{en:ABOUT_MENU_NAME,fields:{links:['story','company-profile','business-partnerships','careers','manufacturing-technology','quality-certifications']}}]});
 assert.deepEqual(legacy.main.map(x=>x.path),['story','products','manufacturing-technology','news']);
 assert.equal(legacy.main[0].children.at(-1).path,'contact');
 const menuRecords=[{en:MAIN_MENU_NAME,fields:{links:[{path:'news',position:3},{path:'products',position:2,enabled:false},{path:'',position:1},{path:'story',position:2,label:{en:'About Mivan',ar:'عن ميوان'}},{path:'manufacturing-technology',position:4},{path:'privacy',position:5},{path:'where-to-buy',position:6}]}},{en:ABOUT_MENU_NAME,fields:{links:[{path:'careers',position:2,enabled:false},{path:'contact',position:1},{page:'approved-id',position:3,label:{en:'New page',ar:'صفحة جديدة'}}]}},{en:MANUFACTURING_MENU_NAME,fields:{links:[{path:'quality-certifications',position:1},{path:'manufacturing-technology',position:2,enabled:false}]}},{en:LEGAL_MENU_NAME,fields:{links:[{path:'privacy',enabled:false},{path:'terms'}]}}];
 const opts={paths,catalog,news:activeNews,menuRecords,pageById:{'approved-id':'new-live'},approvedPaths:['new-live','privacy','where-to-buy']};
 const n=buildFinalNavigation(opts);
 assert.deepEqual(n.main.map(x=>x.path),['story','news','manufacturing-technology']);
 assert.equal(n.main[0].title.en,'About Mivan');
 assert.deepEqual(n.main[0].children.map(x=>x.path),['contact','new-live']);
 assert.deepEqual(n.main[2].children.map(x=>x.path),['quality-certifications']);
 assert.deepEqual(n.legal.map(x=>x.path),['terms']);
 assert.equal(buildFinalNavigation({...opts,news:{active:false}}).main.some(n=>n.path==='news'),true);
});
test('news remains linked even if old CMS config disables it',()=>{
 const n=buildFinalNavigation({paths,news:activeNews,menuRecords:[{en:MAIN_MENU_NAME,fields:{links: ['','story','products','manufacturing-technology','news'].map((path,i)=>({path,position:i,enabled:path!=='news'}))}}]});
 assert.deepEqual(n.main.map(x=>x.path),['story','products','manufacturing-technology','news']);
});

test('old published menu may contain a homepage link but root navigation never shows it, even for an approved homepage',()=>{
 const old=['','story','products','manufacturing-technology','news'];
 const n=buildFinalNavigation({paths,catalog,news:activeNews,approvedPaths:[''],menuRecords:[{en:MAIN_MENU_NAME,fields:{links:old.map((path,i)=>({path,position:i,enabled:true}))}}]});
 assert.deepEqual(n.main.map(x=>x.path),['story','products','manufacturing-technology','news']);
 assert.deepEqual(n.main.map(x=>x.title.en),['About Us','Products','Manufacturing','News & Insights']);
});
