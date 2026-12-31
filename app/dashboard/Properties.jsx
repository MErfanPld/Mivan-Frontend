"use client";
import { useContext } from "react";
import { Locale } from "./ui";
import { GRANTS } from "../api";
import { CONTENT_LANGUAGES, localizedMap, expandLocalizedFields } from "./translations";
import { optionalFields, arrayItem, labelKeys } from "./fieldSchemas";
import {catalogRelation,catalogChoices,catalogNumericFields} from "./catalogSchemas.js";
const choices={language:CONTENT_LANGUAGES,topic:["contact","trade","distribution"],location:["header","footer"],type:["website","email","phone","instagram","facebook","linkedin","youtube","whatsapp","x","tiktok"]};
const lockedMediaFields=new Set(["mediaId","storageKey","mime","bytes","width","height","duration","derivatives","verified","checksum"]);
function safeJson(text){try{return JSON.parse(text);}catch{return {};}}
function Fields({value,set,path=[],options,labelOverride}){
  const {t,num,lang}=useContext(Locale);
  const key=path.at(-1),title=labelOverride?t(labelOverride):typeof key==="number"?num(key+1):t(key??"details");
  const {module,roles,accounts,grants,references,contentLang}=options;
  if(module==="Media"&&path.length===1&&lockedMediaFields.has(key)){
    return <label>{title}<input readOnly value={typeof value==="object"?JSON.stringify(value):String(value??"")} dir="ltr"/></label>;
  }
  if(module==="Roles"&&key==="permissions"&&path.length===1&&Array.isArray(value)){
    return <fieldset><legend>{t("permissions")}</legend>
      {GRANTS.map(grant=><label className="grant-option" key={grant}>
        <input type="checkbox" checked={value.includes(grant)} disabled={!grants.includes(grant)}
          onChange={event=>set(event.target.checked?[...value,grant]:value.filter(x=>x!==grant))}/>
        <span dir="ltr">{grant}</span>
      </label>)}
    </fieldset>;
  }
  if(module==="Users"&&key==="roles"&&path.length===1&&Array.isArray(value)){
    const fixed=roles.filter(role=>["Super Admin","Site Manager","Employee"].includes(role.en)||["Super Admin","Site Manager","Employee"].includes(safeJson(role.fields).name));
    const selected=value.find(id=>fixed.some(r=>r.id===id))||"";
    return <label>{t("role")}<select value={selected} required onChange={event=>set(event.target.value?[event.target.value]:[])}>
      <option value="">{t("chooseRole")}</option>{fixed.map(role=><option value={role.id} key={role.id}>{t(safeJson(role.fields).name||role.en)}</option>)}
    </select></label>;
  }
  if(module==="Inquiries"&&key==="assignee"&&accounts.length){
    const managers=accounts.filter(account=>{
      const fields=safeJson(account.fields);
      return fields.active!==false&&(fields.roles||[]).some(id=>safeJson(roles.find(r=>r.id===id)?.fields||"{}").permissions?.includes("inquiries.manage"));
    });
    return <label>{title}<select value={value||""} onChange={event=>set(event.target.value||null)}>
      <option value="">—</option>
      {value&&!managers.some(account=>account.id===value)&&<option value={value}>{value}</option>}
      {managers.map(account=><option key={account.id} value={account.id}>{account.en}</option>)}
    </select></label>;
  }
  const ancestor=path.at(-2);
  const prop=typeof key==="number"?ancestor:key;
  const linkModule=catalogRelation(module,prop)|| (prop==="group"&&module==="Products"?"Categories":
    ["product","products"].includes(prop)?"Products":
    prop==="factory"?"Factory":
    prop==="page"?"Pages":
    prop==="parent"&&module==="Menus"?"Menus":
    prop==="sections"&&module==="Pages"?"Sections":
    (prop==="pack"&&module==="Specifications"||prop==="packs"&&module==="Products")?"Packaging":
    ["media","image","pdf","logo","desktop","mobile","poster","mobilePoster","socialImage"].includes(prop)?"Media":null);
  if((typeof value==="string"||value===null)&&linkModule&&references[linkModule]?.length){
    const rows=references[linkModule];
    const ids=rows.map(row=>row.id);
    return <label>{title}<select value={value||""} onChange={e=>set(e.target.value)} required={["group","product"].includes(key)}>
      <option value="">—</option>
      {value&&!ids.includes(value)&&<option value={value}>{value}</option>}
      {rows.map(row=><option key={row.id} value={row.id}>{row[contentLang|| (lang==="ar"?"ar":"en")]||row.en||row.ar}</option>)}
    </select></label>;
  }
  if(Array.isArray(value)){
    const articlePair=module==="Articles"&&path.at(-2)==="sections"&&typeof key==="number";
    const videoTriplet=module==="Videos"&&path.length===1&&CONTENT_LANGUAGES.includes(key);
    const fixed=articlePair||videoTriplet;
    const labels=articlePair?["heading","body"]:videoTriplet?["caption","heading","cta"]:[];
    return <fieldset className="field-array"><legend>{title}</legend>
      {value.map((v,i)=>{
        const fields=<><Fields value={v} path={[...path,i]} set={next=>set(value.map((item,j)=>j===i?next:item))} options={options} labelOverride={labels[i]}/>
        {!fixed&&<button type="button" onClick={()=>set(value.filter((_,j)=>j!==i))}>{t("removeItem")}</button>}</>;
        return module==="Settings"&&key==="contacts"&&v&&typeof v==="object"?<details className="contact-item" key={i}><summary><span>{v.label?.[contentLang]||v.label?.en||t(v.type)||num(i+1)}</span><small dir="ltr">{v.url||""}</small></summary>{fields}</details>:<div className="field-array-item" key={i}>{fields}</div>;
      })}
      {!fixed&&<button type="button" onClick={()=>set([...value,arrayItem(module,path)])}>{t("add")}</button>}
    </fieldset>;
  }
  if(module==="Inquiries"&&key==="tradeDetails")return null;
  if(module==="Users"&&key==="password"&&path.length===1)return <label>{t("password")}<input name="account-password" type="password" autoComplete="new-password" minLength={8} maxLength={1024} value={value||""} onChange={e=>set(e.target.value)}/><small>{t("passwordHint")}</small></label>;
  if(value&&typeof value==="object")return <fieldset className={path.length?"field-object":"field-root"}><legend>{title}</legend>
    {module==="Settings"&&key==="labels"&&<label>{t("addLabel")}<select value="" onChange={event=>{
      const name=event.target.value;if(name)set(Object.fromEntries(CONTENT_LANGUAGES.map(l=>[l,{...(value[l]||{}),[name]:""}])));
    }}><option value="">—</option>{labelKeys.filter(name=>!CONTENT_LANGUAGES.some(l=>Object.hasOwn(value[l]||{},name))).map(name=><option key={name} value={name}>{t(name)}</option>)}</select></label>}
    {Object.entries(value).filter(([k])=>!contentLang||!(localizedMap(value)||(!path.length&&["Articles","Videos"].includes(module)))||!CONTENT_LANGUAGES.includes(k)||k===contentLang).map(([k,v])=>{
      const field=<Fields value={v} path={[...path,k]} set={next=>set({...value,[k]:next})} options={options}/>;
      return module==="Settings"&&!path.length&&["labels","links"].includes(k)?<details key={k} className="advanced-fields"><summary>{t(k)}</summary>{field}</details>:<div key={k} className={v&&typeof v==="object"?"field-cell field-wide":"field-cell"}>{field}</div>;
    })}
  </fieldset>;
  if(typeof value==="boolean")return <label className="grant-option">
    <input type="checkbox" checked={value} onChange={e=>set(e.target.checked)}/>{title}
  </label>;
  const catalogSelection=path.at(-2)==="modules"?(["ingredients","nutrition","allergens","warnings"].includes(key)?["auto","show"]:["auto","show","hide"]):catalogChoices[key];
  if(catalogSelection&&module.startsWith("Catalog"))return <label>{title}<select value={value||catalogSelection[0]} onChange={e=>set(e.target.value)}>{catalogSelection.map(x=><option key={x} value={x}>{t(x)}</option>)}</select></label>;
  if(choices[key]&&(key!=="type"||module==="Settings")&&(key!=="topic"||module==="Inquiries")&&(!value||choices[key].includes(value)))return <label>{title}<select value={value} onChange={e=>set(e.target.value)}>
    {choices[key].map(item=><option key={item} value={item}>{t(item)}</option>)}
  </select></label>;
  // Null facts remain unknown unless the editor explicitly enters data.
  if(value===null&&["nutrition","ingredients","servingBasis"].includes(key))
    return <div><label>{title}<input readOnly value="—"/></label><button type="button" onClick={()=>set(key==="ingredients"?{en:"",ar:"",fr:"",ru:""}:key==="nutrition"?{servingBasis:{value:null,unit:""},nutrients:[]}:{value:null,unit:""})}>{t("enterVerifiedData")}</button></div>;
  const optionalNumber=value===null&&["value","size","duration",...catalogNumericFields].includes(key);
  const props={dir:path.includes("ar")?"rtl":path.some(k=>CONTENT_LANGUAGES.includes(k))?"ltr":"auto",
    lang:path.find(k=>CONTENT_LANGUAGES.includes(k)),value:value??"",
    onChange:e=>set(typeof value==="number"||optionalNumber?e.target.value===""?null:Number(e.target.value):key==="assignee"&&!e.target.value?null:e.target.value)};
  const multiLineKeys=["message","notes","description","desc","body","intro","copy","ingredients"];
  const multiline=multiLineKeys.includes(labelOverride||key)||multiLineKeys.includes(path.at(-2));
  return <label>{title}
    {multiline?<textarea {...props} rows={4}/>:<input {...props}
      type={key==="email"?"email":key==="publicationDate"||key==="validUntil"||key==="validFrom"?"date":typeof value==="number"||optionalNumber?"number":"text"}
      step={["size","value"].includes(key)?"any":undefined}
      required={["email","slug","product"].includes(key)&&module!=="Certificates"}
      pattern={key==="slug"?"[a-z0-9]+(-[a-z0-9]+)*":undefined}/>}
  </label>;
}
export default function Properties({text,onChange,module,roles=[],accounts=[],grants=[],references={},contentLang}){
  const {t}=useContext(Locale);
  let object;
  try{object=JSON.parse(text); if(module==="Users"&&object&&typeof object==="object"&&!Object.hasOwn(object,"password"))object={...object,password:""}; if(contentLang)object=expandLocalizedFields(object,module);}catch{}
  return <div className="properties">
    {object&&typeof object==="object"&&!Array.isArray(object)&&Object.keys(object).length>0&&
      <Fields value={object} set={next=>onChange(JSON.stringify(next,null,2))} options={{module,roles,accounts,grants,references,contentLang}}/>}
    {object&&typeof object==="object"&&!Array.isArray(object)&&Object.keys(optionalFields[module]||{}).some(k=>!Object.hasOwn(object,k))&&
      <label>{t("addProperty")}<select value="" onChange={event=>{
        const key=event.target.value;if(key)onChange(JSON.stringify({...object,[key]:optionalFields[module][key]()},null,2));
      }}><option value="">—</option>{Object.keys(optionalFields[module]||{}).filter(k=>!Object.hasOwn(object,k)).map(k=><option key={k} value={k}>{t(k)}</option>)}</select></label>}
    {!["Users","Inquiries","Roles"].includes(module)&&<details><summary>{t("json")}</summary><textarea aria-label="JSON" dir="ltr" className="json" required
      value={text} readOnly={module==="Media"} onChange={e=>onChange(e.target.value)}/></details>}
  </div>;
}
