import test from "node:test";
import assert from "node:assert/strict";
import {CONTENT_LANGUAGES, expandLocalizedFields, fieldsForLanguage, translationCoverage} from "./app/dashboard/translations.js";
import {api} from "./app/api.js";
import {templates} from "./app/dashboard/templates.js";
import {arrayItem, optionalFields} from "./app/dashboard/fieldSchemas.js";

test("four locale fields are editable without populating unverified translation",()=>{
  assert.deepEqual(CONTENT_LANGUAGES,["en","ar","fr","ru"]);
  const source={path:"about",heading:{en:"About us",ar:"من نحن"}, body:{en:"Brand",ar:"علامة"},links:[{label:{en:"Contact",ar:"اتصال"},path:"contact"}]};
  const result=expandLocalizedFields(source,"Pages");
  assert.notEqual(result,source);
  assert.deepEqual(result.heading,{en:"About us",ar:"من نحن",fr:"",ru:""});
  assert.deepEqual(result.links[0].label,{en:"Contact",ar:"اتصال",fr:"",ru:""});
  assert.equal(source.heading.fr,undefined);
  assert.equal(fieldsForLanguage(result,"Pages","fr").heading,"");
});
test("nested article, video and site label translation structures stay separate",()=>{
  const article={slug:"sample",en:{title:"Title",intro:"Intro",sections:[["Heading","Body"]]},ar:{title:"عنوان",intro:"مقدمة",sections:[["عنوان","محتوى"]]}};
  const item=expandLocalizedFields(article,"Articles");
  assert.deepEqual(item.fr,{title:"",intro:"",sections:[["",""]]});
  item.fr.title="Titre";
  assert.equal(fieldsForLanguage(item,"Articles","fr").fr.title,"Titre");
  assert.equal(fieldsForLanguage(item,"Articles","fr").en,undefined);
  const video=expandLocalizedFields({position:1,en:["One","Two","Three"],ar:["أ","ب","ج"]},"Videos");
  assert.deepEqual(video.ru,["","",""]);
  const settings=expandLocalizedFields({labels:{en:{menu:"Menu",close:"Close"},ar:{menu:"القائمة",close:"إغلاق"}}},"Settings");
  assert.deepEqual(settings.labels.ru,{menu:"",close:""});
});
test("coverage flags incomplete translations without pretending a valid publication",()=>{
  const row={module:"Products",en:"English",ar:"Arabic",fr:"French",ru:"",fields:JSON.stringify({n:{en:"Name",ar:"اسم",fr:"Nom",ru:""},desc:{en:"Description",ar:"وصف",fr:"",ru:""}})};
  const coverage=translationCoverage(row);
  assert.deepEqual(coverage.en,{filled:3,total:3});
  assert.deepEqual(coverage.fr,{filled:2,total:3});
  assert.deepEqual(coverage.ru,{filled:0,total:3});
});
test("structured CMS fields never invent metadata or facts",()=>{
  assert.deepEqual(templates.Products.n,{en:"",ar:"",fr:"",ru:""});
  assert.deepEqual(arrayItem("Menus",["links"]),{path:"",position:0,enabled:true,label:{en:"",ar:"",fr:"",ru:""}});
  assert.equal(arrayItem("Settings",["contacts"]).approved,false);
  assert.equal(arrayItem("Specifications",["nutrition","nutrients"]).value,null);
  assert.deepEqual(optionalFields.Pages.heading(),{en:"",ar:"",fr:"",ru:""});
});
test("real client writes four editorial locales, preserves explicit clear, sends only account labels and supports four inquiry languages",async()=>{
 const fetch=globalThis.fetch;
 const requests=[];
 const id="00000000-0000-4000-8000-000000000001";
 globalThis.fetch=async (path,options)=>{
   if(path.includes("/auth/csrf/"))return Response.json({token:"test-csrf"});
   requests.push([path,options]);
   return Response.json({id,module:"Pages",en:"E",ar:"A",fr:"",ru:"",fields:{},status:"draft"});
 };
 try{
   await api.csrf();
   const base={id,module:"Pages",en:"E",ar:"A",fr:"F",ru:"R",asset:"",status:"draft",version:2,fields:JSON.stringify({heading:{en:"E",ar:"A",fr:"",ru:"R"}})};
   await api.save(base);
   const payload=JSON.parse(requests.at(-1)[1].body);
   assert.equal(payload.fr,"F");assert.equal(payload.ru,"R");assert.equal(payload.fields.heading.fr,"");
   assert.equal(payload.version,2);assert.equal(payload.status,undefined);
   await api.save({...base,module:"Users",fields:'{"email":"test@example.invalid"}'});
   assert.equal(JSON.parse(requests.at(-1)[1].body).fr,undefined);
   await api.inquire({name:"Test",email:"test@example.invalid",message:"test body",topic:"contact",language:"fr"});
   assert.equal(JSON.parse(requests.at(-1)[1].body).language,"fr");
   await api.upload(new Blob(["test"],{type:"image/png"}),"English","عربي","Français","Русский");
   const form=requests.at(-1)[1].body;
   assert.equal(form.get("fr"),"Français");assert.equal(form.get("ru"),"Русский");
 }finally{globalThis.fetch=fetch;}
});
test("missing nested labels and article text cannot be counted complete",()=>{
  const row={module:"Settings",en:"E",ar:"A",fr:"F",ru:"R",fields:{labels:{en:{menu:"Menu",close:"Close"},ar:{menu:"قائمة",close:"إغلاق"},fr:{menu:"Menu"},ru:{menu:"Меню",close:"Закрыть"}}}};
  assert.deepEqual(translationCoverage(row).fr,{filled:1,total:2});
  const article={...row,module:"Articles",fields:{en:{title:"Title",sections:[["Heading","Body"]]},ar:{title:"عنوان",sections:[["عنوان","محتوى"]]},fr:{title:"Titre",sections:[]},ru:{title:"Название",sections:[["Заголовок","Текст"]]}}};
  assert.deepEqual(translationCoverage(article).fr,{filled:1,total:2});
});
