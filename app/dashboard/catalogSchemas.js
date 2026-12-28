const tr=()=>({en:"",ar:"",fr:"",ru:""});
const base=()=>({slug:"",position:1,enabled:true,approved:false,display:"auto"});
const modules=()=>Object.fromEntries(["gallery","video","features","ingredients","nutrition","allergens","warnings","storage","serving","certifications","trade","downloads","enquiry","faq","whereToBuy","related","specifications"].map(k=>[k,"auto"]));
const modulesExtra={faq:()=>[],whereToBuy:()=>[],servingMedia:()=>"",certificates:()=>[],video:()=>""};
const group=()=>({...base(),description:tr(),media:[]});
export const catalogTemplates={
 CatalogGroups:group(),
 CatalogSubgroups:{...group(),group:""},
 CatalogBrands:{...group(),group:""},
 CatalogProducts:{...group(),group:""},
 CatalogSKUs:{...base(),product:"",skuCode:"",volume:null,servingSize:null,servingsPerContainer:null,variant:tr(),flavour:tr(),packaging:tr(),features:[],media:[],nutrition:[],trade:[],specifications:[]},
 CatalogFields:{...base()},
 CatalogDocuments:{...base(),sku:"",document:"",access:"hidden"},
};
export const catalogOptionalFields={
 CatalogGroups:{description:tr,media:()=>[]},
 CatalogSubgroups:{description:tr,media:()=>[]},
 CatalogBrands:{subgroup:()=>"",description:tr,media:()=>[],logo:()=>""},
 CatalogProducts:{subgroup:()=>"",brand:()=>"",description:tr,type:tr,flavour:tr,allergens:tr,warnings:tr,storage:tr,serving:tr,media:()=>[],related:()=>[],modules,...modulesExtra},
 CatalogSKUs:{variant:tr,flavour:tr,packaging:tr,volume:()=>null,features:()=>[],media:()=>[],nutrition:()=>[],trade:()=>[],specifications:()=>[],ingredients:tr,allergens:tr,warnings:tr,storage:tr,shelfLife:tr,country:tr,serving:tr,barcode:()=>"",caseBarcode:()=>"",modules,...modulesExtra},
 CatalogFields:{description:tr,unit:()=>""},CatalogDocuments:{},
};
export function catalogArrayItem(module,path){
 if(!Object.hasOwn(catalogTemplates,module))return undefined;
 const k=path.at(-1);
 return k==="faq"?{question:tr(),answer:tr()}:k==="whereToBuy"?{label:tr(),url:"",approved:false}:k==="features"?tr():k==="nutrition"?{name:tr(),unit:"",per100:null,perServing:null,dailyValue:null}:k==="trade"?{name:tr(),value:tr()}:k==="specifications"?{field:"",value:tr()}:"";
}
export function catalogRelation(module,key){
 if(!Object.hasOwn(catalogTemplates,module))return null;
 return ({group:"CatalogGroups",subgroup:"CatalogSubgroups",brand:"CatalogBrands",product:"CatalogProducts",related:"CatalogProducts",sku:module==="CatalogDocuments"?"CatalogSKUs":null,field:"CatalogFields",media:"Media",logo:"Media",document:"Media",servingMedia:"Media",video:"Media",certificates:"Certificates"})[key]||null;
}
export const catalogChoices={display:["auto","show","hide"],access:["public","restricted","hidden"]};
export const catalogNumericFields=["volume","servingSize","servingsPerContainer","per100","perServing","dailyValue"];
