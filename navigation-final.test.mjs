import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFinalNavigation,NAV,MAIN_MENU_NAME,ABOUT_MENU_NAME} from './app/final-navigation.js';
const paths=['','story','company-profile','business-partnerships','careers','contact','products','products/functional','manufacturing-technology','quality-certifications','news','news/category/company-news','privacy','terms','cookies','cookie-settings'];
const catalog={menu:[{path:'products/functional',title:{en:'Functional Drinks',ar:'المشروبات الوظيفية'},children:[]}]};
test('five user-approved main links, visible empty Articles, About manufacturing, legal footer and dynamic products',()=>{
 const n=buildFinalNavigation({paths,catalog,news:{active:false}});
 assert.deepEqual(n.main.map(x=>x.path),['','products','news','story','contact']);
 assert.deepEqual(n.main.map(x=>x.title.en),['Home','Products','Articles','About Us','Contact Us']);
 assert.equal(n.main[2].title.ar,'المقالات');
 assert.deepEqual(n.main[3].children.map(x=>x.path),['story','company-profile','business-partnerships','careers','manufacturing-technology','quality-certifications']);
 assert.equal(n.main[1].children[0].path,'products/functional');
 assert.deepEqual(n.legal.map(x=>x.path),['privacy','terms','cookies','cookie-settings']);
});
test('previous menu automatically upgrades while new configured ordering is respected',()=>{
 const legacy=buildFinalNavigation({paths,catalog,menuRecords:[{en:MAIN_MENU_NAME,fields:{links:['','story','products','manufacturing-technology','news']}},{en:ABOUT_MENU_NAME,fields:{links:['story','company-profile','business-partnerships','careers','contact']}}]});
 assert.deepEqual(legacy.main.map(x=>x.path),['','products','news','story','contact']);
 assert.equal(legacy.main[3].children.at(-1).path,'quality-certifications');
 let n=buildFinalNavigation({paths,catalog,news:{active:true},menuRecords:[{en:MAIN_MENU_NAME,fields:{links:[{path:'news',position:3},{path:'products',position:2,enabled:false},{path:'',position:1},{path:'story',position:2,label:{en:'About Mivan',ar:'عن ميوان'}}]}},{en:ABOUT_MENU_NAME,fields:{links:[{path:'manufacturing-technology',position:1},{path:'careers',position:2,enabled:false}]}}]});
 assert.deepEqual(n.main.map(x=>x.path),['','story','news']);
 assert.equal(n.main[1].title.en,'About Mivan');
 assert.deepEqual(n.main[1].children.map(x=>x.path),['manufacturing-technology']);
 assert.equal(n.main[2].children.length,0);
});
