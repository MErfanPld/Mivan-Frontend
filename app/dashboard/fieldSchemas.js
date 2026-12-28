import {catalogOptionalFields,catalogArrayItem} from "./catalogSchemas.js";
const tr=()=>({en:"",ar:"",fr:"",ru:""});
const labels=()=>({en:{},ar:{},fr:{},ru:{}});
export const labelKeys=["menu","close","drinks","story","articles","trade","contact","explore","all","language","preview","other","home","back","readMore","previous","next","discover","collection"];
// Optional properties are added only by an explicit editor action; no
// placeholder metadata, contact details or factual values are auto-created.
export const optionalFields={
  ...catalogOptionalFields,
  Pages:{heading:tr},
  Sections:{page:()=>"",heading:tr,media:()=>"",cta:tr,ctaPath:()=>"",link:()=>""},
  Menus:{parent:()=>""},
  Settings:{labels,links:()=>[],social:()=>[]},
  Videos:{page:()=>"",desktop:()=>"",link:()=>"",art:()=>""},
  Banners:{page:()=>"",copy:tr,body:tr,cta:tr},
  Sliders:{page:()=>"",copy:tr,body:tr,cta:tr},
  Categories:{image:()=>"",media:()=>[]},
  Products:{packs:()=>[],media:()=>[],i:()=>0,position:()=>0},
  Flavors:{position:()=>0,description:tr},
  Packaging:{position:()=>0,media:()=>[]},
  Specifications:{pack:()=>"",servingBasis:()=>({value:null,unit:""})},
  Factory:{page:()=>"",body:tr,media:()=>[],position:()=>0},
  Production:{page:()=>"",body:tr,media:()=>[]},
  Certificates:{validFrom:()=>"",product:()=>"",products:()=>[],factory:()=>""},
  Catalogs:{factory:()=>""},
  Articles:{image:()=>"",author:tr,media:()=>[],link:()=>""},
  Media:{alt:tr,credit:()=>"",source:()=>""},
  SEO:{canonicalPath:()=>"",socialImage:()=>"",robots:()=>({index:false,follow:true})},
};
export function arrayItem(module,path){
  const key=path.at(-1);
  const item=catalogArrayItem(module,path);if(item!==undefined)return item;
  if(module==="Articles"&&key==="sections")return ["",""];
  if(module==="Menus"&&key==="links")return {path:"",label:tr(),position:0,enabled:true};
  if(module==="Settings"&&["contacts","links","social"].includes(key))return {type:"website",url:"",approved:false,label:tr()};
  if(["Factory","Production"].includes(module)&&key==="stages")return {heading:tr(),body:tr(),position:0};
  if(module==="Specifications"&&(key==="nutrients"||key==="nutrition"))return {name:tr(),value:null,unit:""};
  return "";
}
