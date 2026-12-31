"use client";
import {useContext,useEffect,useState} from "react";
import {Locale} from "./ui";
import {ApiError} from "../api";
import {studioError} from "./errors";
import {permits} from "./access";
const LANGS=["en","ar","fr","ru"],PLATFORMS=["instagram","tiktok","snapchat","facebook","x"];
const defaults=["category","dates","cover","summary","media","sources","relatedArticles","relatedProducts","share","tags"];
const labels={
 tags:["برچسب‌ها","Tags","الوسوم"],dates:["تاریخ‌ها","Publication dates","تواريخ النشر"],cover:["تصویر اصلی","Cover image","الصورة الرئيسية"],
 editorial:["انتشار اخبار و بینش‌ها","News & Insights publishing","نشر الأخبار والرؤى"],
 save:["ذخیره تنظیمات","Save settings","حفظ الإعدادات"],approved:["تأیید نسخه فعلی","Approve saved revision","اعتماد النسخة المحفوظة"],schedule:["زمان‌بندی انتشار","Schedule approved revision","جدولة نشر النسخة المعتمدة"],date:["تاریخ و زمان محلی انتشار","Local publication date and time","تاريخ ووقت النشر المحلي"],
 category:["دسته خبری","News category","الفئة الإخبارية"],summary:["خلاصه مقاله","Article summary","ملخص المقال"],seoTitle:["عنوان سئو","SEO title","عنوان تحسين البحث"],seoDescription:["توضیحات سئو","SEO description","وصف تحسين البحث"],publishNow:["انتشار نسخه تأییدشده","Publish approved version","نشر النسخة المعتمدة"],media:["تصاویر و ویدیوهای مرتبط","Related media","وسائط ذات صلة"],sources:["منابع","Sources","المصادر"],relatedArticles:["مقالات مرتبط","Related articles","مقالات ذات صلة"],relatedProducts:["محصولات مرتبط","Related products","منتجات ذات صلة"],share:["اشتراک‌گذاری","Sharing","المشاركة"],social:["شبکه‌های اجتماعی","Social media","وسائل التواصل الاجتماعي"],active:["فعال","Active","نشط"],position:["ترتیب","Position","الترتيب"],add:["افزودن","Add","إضافة"],remove:["حذف","Remove","حذف"],link:["پیوند","Link","الرابط"],loading:["دریافت اطلاعات…","Loading…","جاري التحميل…"],ok:["در سرور ذخیره شد","Saved on server","تم الحفظ على الخادم"],dirty:["ابتدا پیش‌نویس مقاله را ذخیره کنید.","Save the article draft before approving it.","احفظ مسودة المقال أولاً."],approval:["نسخه تأییدشده","Approved version","النسخة المعتمدة"],scheduled:["زمان انتشار","Scheduled publication","وقت النشر المجدول"],status:["تنظیمات اخبار","News settings","إعدادات الأخبار"],ai:["سرویس‌های خارجی فقط به API محدود پیش‌نویس دسترسی دارند؛ انتشار نیازمند تأیید مدیر است.","External services use a limited draft API; publishing requires administrator approval.","الخدمات الخارجية لها واجهة محدودة للمسودات؛ يتطلب النشر موافقة المدير."],none:["—","—","—"]
};
function useLabels(){let {lang}=useContext(Locale);return k=>labels[k]?.[lang==="ar"?2:lang==="en"?1:0]||k;}
async function req(path,method="GET",data){
 const headers={Accept:"application/json"};
 if(method!=="GET"){
  const csrf=await fetch("/api/v1/auth/csrf/",{credentials:"same-origin",cache:"no-store"});
  if(!csrf.ok)throw new ApiError(csrf.status,"Session or CSRF unavailable");
  const token=(await csrf.json())?.token;if(!token)throw new ApiError(502,"CSRF unavailable");
  headers["X-CSRFToken"]=token;headers["Content-Type"]="application/json";
 }
 const r=await fetch("/api/v1/admin/editorial/"+path,{method,headers,credentials:"same-origin",cache:"no-store",...(data===undefined?{}:{body:JSON.stringify(data)})});
 const body=await r.json().catch(()=>({}));if(!r.ok)throw new ApiError(r.status,body.detail||"Request failed.",body.fields||null);return body;
}
const unique=(a)=>[...new Set(a)];
function Arrays({values=[],set,rows,name,disabled,contentLang}){
 const L=useLabels();return <fieldset><legend>{L(name)}</legend>{values.map(id=><label key={id}><span dir="auto">{rows.find(r=>r.id===id)?.[contentLang]||id}</span><button type="button" disabled={disabled} onClick={()=>set(values.filter(x=>x!==id))}>{L("remove")}</button></label>)}<select value="" disabled={disabled} aria-label={L(name)} onChange={e=>e.target.value&&set(unique([...values,e.target.value]))}><option value="">{L("add")}</option>{rows.filter(r=>!values.includes(r.id)).map(r=><option key={r.id} value={r.id}>{r[contentLang]||r.en}</option>)}</select></fieldset>;
}
function ArticleControls({row,session,dirty,contentLang,references={},media=[],onRefresh}){
 const L=useLabels(),{t}=useContext(Locale),write=permits(session,"Articles","update"),publish=permits(session,"Articles","publish");
 const [data,setData]=useState(null),[metaDirty,setMetaDirty]=useState(false),[categories,setCategories]=useState([]),[date,setDate]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const path="articles/"+row.id+"/";
 useEffect(()=>{let stale=false;setData(null);setMetaDirty(false);setError("");setNotice("");Promise.all([req(path),req("settings/")]).then(([a,b])=>{if(!stale){setData(a);setCategories(b.categories||[]);}}).catch(e=>!stale&&setError(studioError(e,t)));return()=>{stale=true}},[row.id,row.version]);
 const update=(k,v)=>{setMetaDirty(true);setData(x=>({...x,[k]:v}));};
 const act=async(method,suffix="",body)=>{setBusy(true);setError("");setNotice("");try{const result=await req(path+suffix,method,body);setData(await req(path));setMetaDirty(false);setNotice(L("ok"));if(suffix==="schedule/"&&result.publishedAt&&onRefresh)await onRefresh();return result;}catch(e){setError(studioError(e,t))}finally{setBusy(false)}};
 const editable=write&&!dirty;
 const save=()=>act("PUT","",Object.fromEntries(["category","summary","seoTitle","seoDescription","relatedArticles","relatedProducts","media","sources","modules","tags","revision"].map(k=>[k,data[k]])));
 if(!data)return <section className="card block"><h2>{L("editorial")}</h2><p>{error||L("loading")}</p></section>;
 const selected=contentLang||"en";
 return <section className="card block"><h2>{L("editorial")}</h2>{dirty&&<p className="note">{L("dirty")}</p>}
 <fieldset disabled={busy||!editable}><label>{L("category")}<select value={data.category||""} onChange={e=>update("category",e.target.value)}><option value="">{L("none")}</option>{categories.map(c=><option key={c.slug} value={c.slug}>{c.labels?.[selected]||c.slug}</option>)}</select></label>
 <label>{L("summary")} · {selected.toUpperCase()}<textarea rows={4} value={data.summary?.[selected]||""} dir={selected==="ar"?"rtl":"ltr"} onChange={e=>update("summary",{...data.summary,[selected]:e.target.value})}/></label>
 <label>{L("seoTitle")} · {selected.toUpperCase()}<input maxLength={160} value={data.seoTitle?.[selected]||""} dir={selected==="ar"?"rtl":"ltr"} onChange={e=>update("seoTitle",{...data.seoTitle,[selected]:e.target.value})}/></label><label>{L("seoDescription")} · {selected.toUpperCase()}<textarea rows={3} value={data.seoDescription?.[selected]||""} dir={selected==="ar"?"rtl":"ltr"} onChange={e=>update("seoDescription",{...data.seoDescription,[selected]:e.target.value})}/></label>
 <fieldset><legend>{L("tags")}</legend>{(data.tags||[]).map((tag,i)=><div key={i}><input aria-label={L("tags")+" "+selected.toUpperCase()+" "+(i+1)} dir={selected==="ar"?"rtl":"ltr"} value={tag[selected]||""} maxLength={80} onChange={e=>update("tags",data.tags.map((t,j)=>i===j?{...t,[selected]:e.target.value}:t))}/><button type="button" onClick={()=>update("tags",data.tags.filter((_,j)=>i!==j))}>{L("remove")}</button></div>)}<button type="button" disabled={(data.tags||[]).length>=20} onClick={()=>update("tags",[...(data.tags||[]),Object.fromEntries(LANGS.map(l=>[l,""]))])}>{L("add")}</button></fieldset>
 <Arrays name="media" values={data.media} set={v=>update("media",v)} rows={media} contentLang={selected}/>
 <Arrays name="relatedArticles" values={data.relatedArticles} set={v=>update("relatedArticles",v)} rows={(references.Articles||[]).filter(r=>r.id!==row.id)} contentLang={selected}/>
 <Arrays name="relatedProducts" values={data.relatedProducts} set={v=>update("relatedProducts",v)} rows={references.CatalogProducts||references.Products||[]} contentLang={selected}/>
 <fieldset><legend>{L("sources")}</legend>{(data.sources||[]).map((s,i)=><div key={i}><input aria-label={L("sources")} value={s.label||""} onChange={e=>update("sources",data.sources.map((v,j)=>j===i?{...v,label:e.target.value}:v))}/><input aria-label={L("link")} type="url" value={s.url||""} onChange={e=>update("sources",data.sources.map((v,j)=>j===i?{...v,url:e.target.value}:v))}/><button type="button" onClick={()=>update("sources",data.sources.filter((_,j)=>j!==i))}>{L("remove")}</button></div>)}<button type="button" onClick={()=>update("sources",[...(data.sources||[]),{label:"",url:""}])}>{L("add")}</button></fieldset>
 <fieldset><legend>{L("status")}</legend>{defaults.map(k=><label key={k} className="grant-option"><input type="checkbox" checked={data.modules?.[k]!==false} onChange={e=>update("modules",{...data.modules,[k]:e.target.checked})}/>{L(k)}</label>)}</fieldset>
 <button type="button" className="secondary-action" onClick={save}>{L("save")}</button></fieldset>
 <p>{L("approval")}: {data.approvedVersion??"—"}</p><p>{L("scheduled")}: {data.scheduledAt||"—"}</p>
 {publish&&<fieldset disabled={busy||dirty||metaDirty}><button type="button" className="secondary-action" onClick={()=>act("POST","approve/",{version:row.version})}>{L("approved")}</button>
 <button type="button" className="secondary-action" disabled={data.approvedVersion!==row.version} onClick={()=>act("POST","schedule/",{version:row.version,scheduledAt:new Date().toISOString()})}>{L("publishNow")}</button><label>{L("date")}<input type="datetime-local" value={date} onChange={e=>setDate(e.target.value)}/></label><button type="button" className="secondary-action" disabled={!date||!Number.isFinite(Date.parse(date))||Date.parse(date)<=Date.now()||data.approvedVersion!==row.version} onClick={()=>act("POST","schedule/",{version:row.version,scheduledAt:new Date(date).toISOString()})}>{L("schedule")}</button></fieldset>}
 {notice&&<p role="status">{notice}</p>}{error&&<p role="alert" className="api-error" dir="auto">{error}</p>}</section>;
}
function SiteControls({session}){
 const L=useLabels(),{t}=useContext(Locale),socialWrite=permits(session,"Settings","update"),[social,setSocial]=useState(null),[socialVersion,setSocialVersion]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 useEffect(()=>{let stale=false;req("social/").then(b=>{if(!stale){setSocial(b.links||[]);setSocialVersion(b.version??null);}}).catch(e=>!stale&&setError(studioError(e,t)));return()=>{stale=true}},[]);
 const save=async()=>{setBusy(true);setError("");setNotice("");try{await req("social/","PUT",{links:social,...(socialVersion!=null?{version:socialVersion}:{})});const fresh=await req("social/");setSocial(fresh.links||[]);setSocialVersion(fresh.version??null);setNotice(L("ok"));}catch(e){setError(studioError(e,t))}finally{setBusy(false)}};
 const edit=(i,patch)=>setSocial(v=>v.map((x,j)=>i===j?{...x,...patch}:x));
 return <section className="card block settings-social"><h2>{L("social")}</h2>
 {!social?<p className="note">{error||L("loading")}</p>:<>
 <fieldset disabled={busy||!socialWrite} className="social-fields">
 <div className="social-grid">{social.map((s,i)=><fieldset key={s.platform} className="social-card">
 <div className="social-title"><strong dir="ltr">{s.platform}</strong><label className="grant-option"><input type="checkbox" checked={s.active===true} onChange={e=>edit(i,{active:e.target.checked})}/>{L("active")}</label></div>
 <label>{L("link")}<input type="url" dir="ltr" placeholder="https://" value={s.url||""} onChange={e=>edit(i,{url:e.target.value})}/></label>
 <div className="social-bottom"><label>{L("position")}<input type="number" min="0" value={s.position} onChange={e=>edit(i,{position:Number(e.target.value)})}/></label><button type="button" className="danger-text" onClick={()=>setSocial(v=>v.filter((_,j)=>i!==j))}>{L("remove")}</button></div>
 </fieldset>)}</div>
 {socialWrite&&<div className="social-actions"><select aria-label={L("add")} value="" onChange={e=>e.target.value&&setSocial(v=>[...v,{platform:e.target.value,url:"",position:v.length+1,active:false}])}><option value="">{L("add")}</option>{PLATFORMS.filter(p=>!social.some(s=>s.platform===p)).map(p=><option key={p}>{p}</option>)}</select><button type="button" className="primary" onClick={save}>{L("save")}</button></div>}
 </fieldset>{notice&&<p role="status" className="note">{notice}</p>}{error&&<p role="alert" className="api-error" dir="auto">{error}</p>}</>}
 </section>;
}
function NewsSettings({session}){
 const L=useLabels(),{t}=useContext(Locale),canPublish=permits(session,"Articles","publish"),[state,setState]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 useEffect(()=>{let stale=false;req("settings/").then(data=>!stale&&setState(data)).catch(e=>!stale&&setError(studioError(e,t)));return()=>{stale=true}},[]);
 const save=async()=>{setBusy(true);setError("");setNotice("");try{await req("settings/","PUT",{active:state.active,categories:state.categories,...(state.version!=null?{version:state.version}:{})});setState(await req("settings/"));setNotice(L("ok"));}catch(e){setError(studioError(e,t))}finally{setBusy(false)}};
 return <section className="card block news-settings"><details><summary>{L("status")}</summary>
 {!state?<p>{error||L("loading")}</p>:<fieldset disabled={busy||!canPublish}><label className="grant-option"><input type="checkbox" checked={state.active===true} onChange={e=>setState(s=>({...s,active:e.target.checked}))}/>{L("active")}</label>
 <div className="social-grid">{(state.categories||[]).map((cat,i)=><fieldset key={cat.slug} className="social-card"><legend>{cat.slug}</legend><label>{L("position")}<input type="number" value={cat.position} onChange={e=>setState(s=>({...s,categories:s.categories.map((x,j)=>i===j?{...x,position:Number(e.target.value)}:x)}))}/></label>{LANGS.map(l=><label key={l}>{l.toUpperCase()}<input dir={l==="ar"?"rtl":"ltr"} value={cat.labels?.[l]||""} onChange={e=>setState(s=>({...s,categories:s.categories.map((x,j)=>i===j?{...x,labels:{...x.labels,[l]:e.target.value}}:x)}))}/></label>)}<label className="grant-option"><input type="checkbox" checked={cat.active!==false} onChange={e=>setState(s=>({...s,categories:s.categories.map((x,j)=>i===j?{...x,active:e.target.checked}:x)}))}/>{L("active")}</label></fieldset>)}</div>
 {canPublish&&<button type="button" className="primary" onClick={save}>{L("save")}</button>}</fieldset>}
 {notice&&<p role="status">{notice}</p>}{error&&<p className="api-error" role="alert">{error}</p>}</details></section>;
}
export default function EditorialControls({row,section,session,dirty,contentLang,references,media,onRefresh}){
 if(section==="Articles"&&row?.id)return <ArticleControls {...{row,session,dirty,contentLang,references,media,onRefresh}}/>;
 if(section==="Settings"&&!row)return <SiteControls {...{session}}/>;
 if(section==="Articles"&&!row)return <NewsSettings {...{session}}/>;
 return null;
}
