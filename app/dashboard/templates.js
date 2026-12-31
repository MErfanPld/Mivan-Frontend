// Initial blank forms (not sample entries). The backend validates every field.
import {catalogTemplates} from "./catalogSchemas.js";
const translated=()=>({en:"",ar:"",fr:"",ru:""});
export const templates = {
  ...catalogTemplates,
  Pages: { path:"", sections:[], indexable:false },
  Settings: { brand:translated(), logo:"", contacts:[] },
  Categories: { slug:"", position:1, description:translated() },
  Factory: { path:"production", stages:[] },
  Production: { path:"production", position:1, stages:[] },
  Flavors: { product:"", name:translated() },
  Packaging: { product:"", name:translated(), unit:"", size:null, verified:false },
  Banners: { path:"", position:1, media:"", heading:translated(), link:"" },
  Sliders: { path:"", position:1, media:"", heading:translated(), link:"" },
  Certificates: { issuer:"", validUntil:"", language:"en", approved:false, pdf:"" },
  Catalogs: { language:"en", products:[], approved:false, pdf:"" },
  Inquiries: { name:"", email:"", topic:"contact", message:"", language:"en", notes:"", assignee:null },
  Media: {},
  Users: { email:"", roles:[], active:true, password:"" },
  Roles: { name:"", permissions:[] },
  SEO: { path:"", description:translated(), title:translated(), indexable:false },
  Products: { slug:"", group:"", n:translated(), sub:translated(), pack:translated(), desc:translated(), color:"#ffffff" },
  Menus: { location:"header", links:[], position:1 },
  Sections: { path:"", blockType:"text", position:1, body:translated() },
  Specifications: { product:"", nutrition:null, ingredients:null, verified:false },
  Articles: { slug:"", publicationDate:"", en:{topic:"",title:"",intro:"",sections:[]}, ar:{topic:"",title:"",intro:"",sections:[]}, fr:{topic:"",title:"",intro:"",sections:[]}, ru:{topic:"",title:"",intro:"",sections:[]} },
  Videos: { destination:"", mobile:"", poster:"", mobilePoster:"", position:1, heading:translated(), cta:translated() },
};
