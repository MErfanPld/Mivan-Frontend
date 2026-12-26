// The administration interface locale is independent of the four content locales.
// Never copy source-language text into missing translations.
export const CONTENT_LANGUAGES = Object.freeze(["en","ar","fr","ru"]);
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const own = (value,key) => Object.prototype.hasOwnProperty.call(value,key);
export function localizedMap(value) {
  return isObject(value) && (own(value,"en") || own(value,"ar")) &&
    Object.keys(value).every(key=>CONTENT_LANGUAGES.includes(key));
}
function rootLanguages(value,module,path) {
  return !path.length && ["Articles","Videos"].includes(module) && isObject(value) &&
    CONTENT_LANGUAGES.some(key=>own(value,key));
}
function blankShape(value) {
  if(Array.isArray(value))return value.map(blankShape);
  if(isObject(value))return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,blankShape(v)]));
  // Localized fields contain plain text; do not invent facts or duplicate values.
  return "";
}
export function hasText(value) {
  if(typeof value==="string")return Boolean(value.trim());
  if(Array.isArray(value))return value.some(hasText);
  if(isObject(value))return Object.values(value).some(hasText);
  return false;
}
function allText(value) {
  if(typeof value==="string")return Boolean(value.trim());
  if(Array.isArray(value))return value.every(allText);
  if(isObject(value))return Object.values(value).every(allText);
  return true;
}
// An empty translated article body or missing Settings label is incomplete
// even when another text in the same locale group is nonempty. Article
// section counts may differ legitimately between languages.
function fillsShape(value,source){
  if(!hasText(source))return true;
  if(typeof source==="string")return hasText(value);
  if(Array.isArray(source))return Array.isArray(value)&&value.length>0&&hasText(value)&&allText(value);
  if(isObject(source))return isObject(value)&&Object.entries(source).every(([k,v])=>fillsShape(value[k],v));
  return true;
}
export function expandLocalizedFields(value,module,path=[]) {
  if(Array.isArray(value))return value.map((v,i)=>expandLocalizedFields(v,module,[...path,i]));
  if(!isObject(value))return value;
  const output=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,expandLocalizedFields(v,module,[...path,k])]));
  if(localizedMap(value)||rootLanguages(value,module,path)){
    const source=value.en??value.ar??"";
    for(const language of CONTENT_LANGUAGES)
      if(!own(output,language)||output[language]===null||((isObject(source)||Array.isArray(source))&&!hasText(output[language])))
        output[language]=blankShape(source);
  }
  return output;
}
export function fieldsForLanguage(value,module,language,path=[]) {
  if(Array.isArray(value))return value.map((v,i)=>fieldsForLanguage(v,module,language,[...path,i]));
  if(!isObject(value))return value;
  if(localizedMap(value))return value[language]??"";
  return Object.fromEntries(Object.entries(value)
    .filter(([k])=>!rootLanguages(value,module,path)||!CONTENT_LANGUAGES.includes(k)||k===language)
    .map(([k,v])=>[k,fieldsForLanguage(v,module,language,[...path,k])]));
}
export function translationCoverage(row) {
  const values=Object.fromEntries(CONTENT_LANGUAGES.map(l=>[l,{filled:hasText(row?.[l])?1:0,total:1}]));
  if(!row)return values;
  let fields;
  try{fields=typeof row.fields==="string"?JSON.parse(row.fields):row.fields;}catch{return values;}
  function add(value){
    const active=CONTENT_LANGUAGES.some(l=>hasText(value[l]));
    if(!active)return;
    for(const l of CONTENT_LANGUAGES){
      values[l].total++;
      if(hasText(value[l])&&allText(value[l])&&[value.en,value.ar].every(source=>fillsShape(value[l],source)))values[l].filled++;
    }
  }
  function visit(value,path=[]){
    if(Array.isArray(value)){value.forEach((v,i)=>visit(v,[...path,i]));return;}
    if(!isObject(value))return;
    if(localizedMap(value)){add(value);return;}
    const root=rootLanguages(value,row.module,path);
    if(root)add(value);
    for(const [k,v] of Object.entries(value)){
      if(root&&CONTENT_LANGUAGES.includes(k))continue;
      visit(v,[...path,k]);
    }
  }
  visit(fields);
  return values;
}
