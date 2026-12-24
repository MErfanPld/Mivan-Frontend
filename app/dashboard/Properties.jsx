"use client";
import { useContext } from "react";
import { Locale } from "./ui";
import { GRANTS } from "../api";
const choices={language:["en","ar"],topic:["contact","trade","distribution"],location:["header","footer"]};
const lockedMediaFields=new Set(["mediaId","storageKey","mime","bytes","width","height","duration","derivatives","verified","checksum"]);
function safeJson(text){try{return JSON.parse(text);}catch{return {};}}
function Fields({value,set,path=[],options}){
  const {t,num,lang}=useContext(Locale);
  const key=path.at(-1),title=typeof key==="number"?num(key+1):t(key??"details");
  const {module,roles,accounts,grants,references}=options;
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
  if(module==="Users"&&key==="roles"&&path.length===1&&Array.isArray(value)&&roles.length){
    return <fieldset><legend>{t("Roles")}</legend>
      {roles.map(role=><label className="grant-option" key={role.id}>
        <input type="checkbox" checked={value.includes(role.id)}
          onChange={event=>set(event.target.checked?[...value,role.id]:value.filter(x=>x!==role.id))}/>
        <span>{role[lang==="ar"?"ar":"en"]}</span>
      </label>)}
      {value.filter(id=>!roles.some(role=>role.id===id)).map(id=><label key={id}><span dir="ltr">{id}</span></label>)}
    </fieldset>;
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
  const linkModule=key==="group"&&module==="Products"?"Categories":key==="product"?"Products":key==="factory"?"Factory":null;
  if(path.length===1&&linkModule&&references[linkModule]?.length){
    const rows=references[linkModule];
    const ids=rows.map(row=>row.id);
    return <label>{title}<select value={value||""} onChange={e=>set(e.target.value)} required={["group","product"].includes(key)}>
      <option value="">—</option>
      {value&&!ids.includes(value)&&<option value={value}>{value}</option>}
      {rows.map(row=><option key={row.id} value={row.id}>{row[lang==="ar"?"ar":"en"]}</option>)}
    </select></label>;
  }
  if(Array.isArray(value))return <fieldset><legend>{title}</legend>
    {value.map((v,i)=><div key={i}>
      <Fields value={v} path={[...path,i]} set={next=>set(value.map((item,j)=>j===i?next:item))} options={options}/>
      <button type="button" onClick={()=>set(value.filter((_,j)=>j!==i))}>{t("removeItem")}</button>
    </div>)}
    <button type="button" onClick={()=>set([...value,key==="sections"&&module==="Articles"?["",""]:""])}>{t("add")}</button>
  </fieldset>;
  if(value&&typeof value==="object")return <fieldset><legend>{title}</legend>
    {Object.entries(value).map(([k,v])=><Fields key={k} value={v} path={[...path,k]} set={next=>set({...value,[k]:next})} options={options}/>)}
  </fieldset>;
  if(typeof value==="boolean")return <label className="grant-option">
    <input type="checkbox" checked={value} onChange={e=>set(e.target.checked)}/>{title}
  </label>;
  if(choices[key]&&(!value||choices[key].includes(value)))return <label>{title}<select value={value} onChange={e=>set(e.target.value)}>
    {choices[key].map(item=><option key={item} value={item}>{t(item)}</option>)}
  </select></label>;
  // Null nutrition/ingredients mean explicitly unavailable. Keep null intact
  // until the administrator enters a verified structured object in JSON.
  if(value===null&&["nutrition","ingredients","servingBasis"].includes(key))
    return <label>{title}<input readOnly value="—"/></label>;
  const props={dir:path.includes("ar")?"rtl":"ltr",value:value??"",
    onChange:e=>set(typeof value==="number"?Number(e.target.value):key==="assignee"&&!e.target.value?null:e.target.value)};
  return <label>{title}
    {String(value).length>85||["message","notes"].includes(key)?<textarea {...props}/>:<input {...props}
      type={key==="email"?"email":key==="publicationDate"||key==="validUntil"||key==="validFrom"?"date":typeof value==="number"?"number":"text"}
      required={["email","slug","product"].includes(key)&&module!=="Certificates"}
      pattern={key==="slug"?"[a-z0-9]+(-[a-z0-9]+)*":undefined}/>}
  </label>;
}
export default function Properties({text,onChange,module,roles=[],accounts=[],grants=[],references={}}){
  const {t}=useContext(Locale);
  let object;
  try{object=JSON.parse(text);}catch{}
  return <div className="properties">
    {object&&typeof object==="object"&&!Array.isArray(object)&&Object.keys(object).length>0&&
      <Fields value={object} set={next=>onChange(JSON.stringify(next,null,2))} options={{module,roles,accounts,grants,references}}/>}
    <details><summary>{t("json")}</summary><textarea aria-label="JSON" dir="ltr" className="json" required
      value={text} readOnly={module==="Media"} onChange={e=>onChange(e.target.value)}/></details>
  </div>;
}
