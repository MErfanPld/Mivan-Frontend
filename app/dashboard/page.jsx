"use client";
import { useState, useEffect, useRef } from "react";
import {
  Menu, Search, Plus, ChevronDown, ChevronLeft, ChevronRight, LogOut,
  ExternalLink, ArrowRight, ArrowLeft, Check, Trash2, UploadCloud, X, Info,
} from "lucide-react";
import { api, ApiError, allowedModules, accountModule, editorialModule } from "../api";
import { Locale, Login, Brand, Switch, Icon, Overview, Table, Modal, Preview } from "./ui";
import { translator } from "./locale";
import { templates } from "./templates";
import Properties from "./Properties";
import EditorialControls from "./EditorialControls";
import RestrictedCatalog from "./RestrictedCatalog";
import {catalogModules} from "../catalog-content.js";
import { CONTENT_LANGUAGES, translationCoverage, fieldsForLanguage } from "./translations";
const navigation = [
  [
    "content",
    [
      "Pages",
      "Articles",
      "Media",
      "Menus",
      "Sections",
      "Videos",
      "Banners",
      "Sliders",
    ],
  ],
  [
    "business",
    [
      ...catalogModules,
      "Products",
      "Categories",
      "Flavors",
      "Packaging",
      "Specifications",
      "Catalogs",
      "Factory",
      "Production",
      "Certificates",
      "Inquiries",
    ],
  ],
  ["system", ["SEO", "Settings", "Users", "Roles"]],
];
const clusters = {
  Pages: ["Pages", "Sections", "Menus"],
  CatalogGroups: catalogModules,
  Products: [
    "Products",
    "Categories",
    "Flavors",
    "Packaging",
    "Specifications",
  ],
  Videos: ["Videos", "Banners", "Sliders"],
  Factory: ["Factory", "Production", "Certificates"],
  Users: ["Users", "Roles"],
};
const subitems = Object.values(clusters).flatMap((x) => x.slice(1));
const normalize = (s) =>
  s.toLocaleLowerCase().replaceAll("ي", "ی").replaceAll("ك", "ک").trim();
const emptyOverview = { rows:[], counts:{}, statusCounts:{draft:0,published:0} };
function parsed(text) {
  try { return JSON.parse(text); } catch { return {}; }
}
function fileLimit(file) {
  const limits = {"image/jpeg":10,"image/png":10,"image/webp":10,"application/pdf":25,"video/mp4":250};
  return limits[file.type] && file.size > 0 && file.size <= limits[file.type]*1024*1024;
}

export default function Studio() {
  const [lang,setLang] = useState("fa"),
    [session,setSession] = useState(null),
    [contentLang,setContentLang] = useState("en"),
    [checking,setChecking] = useState(true),
    [section,select] = useState("Overview"),
    [overview,setOverview] = useState(emptyOverview),
    [list,setList] = useState({count:0,results:[]}),
    [loading,setLoading] = useState(false),
    [revision,setRevision] = useState(0),
    [q,search] = useState(""),
    [status,filter] = useState(""),
    [page,go] = useState(0),
    [sort,order] = useState("recent"),
    [row,edit] = useState(null),
    [file,setFile] = useState(null),
    [previewUrl,setPreviewUrl] = useState(""),
    [roles,setRoles] = useState([]),
    [accounts,setAccounts] = useState([]),
    [media,setMedia] = useState([]),
    [references,setReferences] = useState({}),
    [error,warn] = useState(""),
    [modal,show] = useState(""),
    [drawer,toggle] = useState(false),
    [expanded,expand] = useState(""),
    [query,find] = useState(""),
    [quickRows,setQuickRows] = useState([]),
    [notice,notify] = useState(""),
    [dirty,mark] = useState(false),
    [busy,wait] = useState(false);
  const t=translator(lang), num=n=>new Intl.NumberFormat(lang).format(n);
  const Back=lang==="en"?ArrowLeft:ArrowRight, Prev=lang==="en"?ChevronLeft:ChevronRight, Next=lang==="en"?ChevronRight:ChevronLeft;
  const grants = session?.permissions || [];
  const has = (grant) => grants.includes(grant);
  const allowed = allowedModules(grants);
  const home=section==="Overview", side=useRef(null);
  const restricted=section==="RestrictedCatalog";
  const canWrite = (g) => allowed.includes(g) && (
    g==="Inquiries" ? has("inquiries.manage") :
    accountModule(g) ? has("accounts.manage") :
    g==="Settings" ? has("content.write") && has("accounts.manage") :
    has("content.write"));
  const canCreate = (g) => g==="Media" ? allowed.includes(g) && has("media.upload") : canWrite(g);
  const canPublish = (g) => editorialModule(g) && allowed.includes(g) && has("content.publish") &&
    (g !== "Settings" || has("accounts.manage"));
  const write = row?.module==="Media" && !row.id ? canCreate("Media") : canWrite(section);
  const anyCreate = allowed.some(canCreate);
  const pages = Math.max(1,Math.ceil(list.count/8));
  const operational = accountModule(section) || section==="Inquiries";
  const isMedia = section==="Media";
  const isInquiry = section==="Inquiries";
  const data = row ? parsed(row.fields) : {};
  const coverage = row&&!operational ? translationCoverage(row) : null;
  const incomplete=coverage?CONTENT_LANGUAGES.filter(l=>coverage[l].filled<coverage[l].total):[];
  const builtInRole = section==="Roles" && row?.id && ["Admin","Editor","Viewer"].includes(data.name);
  const editable = write && !builtInRole;
  const mayUpload = has("media.upload") && !operational && (!isMedia || !row?.id);
  const effectiveWrite = editable || (!row?.id && isMedia && canCreate("Media"));

  function language(l) {
    setLang(l);
    document.documentElement.dir=l==="en"?"ltr":"rtl";
    document.documentElement.lang=l;
    // Language preference alone is local; auth and content never are.
    try { localStorage.setItem("mivan.admin.language",l); } catch {}
  }
  useEffect(()=>{
    try { const l=localStorage.getItem("mivan.admin.language"); if (["fa","ar","en"].includes(l)) language(l); } catch {}
    const controller=new AbortController();
    api.session(controller.signal).then(value=>{setSession(value);warn("");})
      .catch(error=>{if(error.name!=="AbortError"&&error.status!==401) warn(error.message);})
      .finally(()=>{if(!controller.signal.aborted)setChecking(false);});
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{
    if(!notice)return;
    const id=setTimeout(()=>notify(""),4500);
    return ()=>clearTimeout(id);
  },[notice]);
  useEffect(()=>{
    if(!session)return;
    const keys=e=>{
      if(e.key==="Escape"){toggle(false);show("");}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();find("");show("search");toggle(false);}
    };
    const leaving=e=>{if(dirty){e.preventDefault();e.returnValue="";}};
    window.addEventListener("keydown",keys);window.addEventListener("beforeunload",leaving);
    return()=>{window.removeEventListener("keydown",keys);window.removeEventListener("beforeunload",leaving);};
  },[session,dirty]);
  useEffect(()=>{if(drawer)side.current?.querySelector("button")?.focus();},[drawer]);
  useEffect(()=>{
    if(!file){setPreviewUrl("");return;}
    const url=URL.createObjectURL(file);setPreviewUrl(url);
    return()=>URL.revokeObjectURL(url);
  },[file]);

  function failed(error) {
    if(error?.name==="AbortError")return;
    if(error?.status===401){
      setSession(null);edit(null);setFile(null);setList({count:0,results:[]});setOverview(emptyOverview);mark(false);show("");
      warn(t("sessionExpired"));return;
    }
    const fields = error?.fields && Object.entries(error.fields).map(([field,messages]) => field+": "+(Array.isArray(messages)?messages.join("; "):String(messages))).join("\n");
    warn((error?.message || t("storage")) + (fields?"\n"+fields:""));
  }
  useEffect(()=>{
    if(!session || row || (section!=="Overview"&&!allowed.includes(section))) return;
    const controller=new AbortController();
    setLoading(true);
    const timer=setTimeout(async()=>{
      try{
        if(home) setOverview(await api.overview(allowed,controller.signal));
        else {
          const ordering = isInquiry ? (sort==="ascending"?"name":"-createdAt") : ({recent:"-updatedAt",ascending:"en",descending:"-en"})[sort];
          const value=await api.list(section,{page:page+1,pageSize:8,search:q,ordering,status:accountModule(section)?"":status,signal:controller.signal});
          setList(value);
          if(page>0&&page>=Math.max(1,Math.ceil(value.count/8)))go(Math.max(0,Math.ceil(value.count/8)-1));
        }
      }catch(error){if(!controller.signal.aborted)failed(error);}
      finally{if(!controller.signal.aborted)setLoading(false);}
    },q&&!home?250:0);
    return()=>{clearTimeout(timer);controller.abort();};
  },[session,section,row?.id,revision,q,status,page,sort]);
  useEffect(()=>{
    if(!session||!row)return;
    const controller=new AbortController();
    const tasks=[];
    if(has("accounts.manage")&&["Users","Roles","Inquiries"].includes(section)){
      tasks.push(api.list("Roles",{pageSize:100,signal:controller.signal}).then(result=>setRoles(result.results)));
      if(isInquiry)tasks.push(api.list("Users",{pageSize:100,signal:controller.signal}).then(result=>setAccounts(result.results)));
    }
    if(has("content.read")&&!operational&&!isMedia){
      tasks.push(api.list("Media",{pageSize:100,signal:controller.signal}).then(result=>{setMedia(result.results);setReferences(existing=>({...existing,Media:result.results}));}));
      const needed = section.startsWith("Catalog") ? catalogModules : section==="Articles" ? ["Pages","Articles","Products","CatalogProducts"] : section==="Products" ? ["Categories","Packaging"] :
        ["Flavors","Packaging"].includes(section) ? ["Products"] :
        section==="Specifications" ? ["Products","Packaging"] :
        section==="Pages" ? ["Sections"] :
        section==="Menus" ? ["Pages","Menus","Products"] :
        ["Sections","Videos","Banners","Sliders","Factory","Production","SEO"].includes(section) ? ["Pages"] :
        ["Certificates","Catalogs"].includes(section) ? ["Products","Factory"] : [];

      for(const module of needed) tasks.push(api.list(module,{pageSize:100,signal:controller.signal}).then(result=>setReferences(existing=>({...existing,[module]:result.results}))));
    }
    Promise.all(tasks).catch(error=>{if(!controller.signal.aborted)failed(error);});
    return()=>controller.abort();
  },[session,section,row?.id]);
  useEffect(()=>{
    if(modal!=="search"||!query.trim()){setQuickRows([]);return;}
    const controller=new AbortController();
    const timer=setTimeout(()=>api.search(query.trim(),allowed,controller.signal).then(setQuickRows).catch(error=>{if(!controller.signal.aborted)failed(error);}),250);
    return()=>{clearTimeout(timer);controller.abort();};
  },[query,modal,session]);

  async function enter(email,password) {
    if(busy)return;
    wait(true);warn("");
    try {
      const value=await api.login(email,password);
      setSession(value);select("Overview");setRevision(x=>x+1);warn("");
    } catch(error){failed(error);}
    finally{wait(false);}
  }
  async function signout(){
    if(dirty&&!confirm(t("discard")))return;
    wait(true);warn("");
    try{
      await api.logout();
      setSession(null);edit(null);setFile(null);mark(false);select("Overview");
      setOverview(emptyOverview);setList({count:0,results:[]});setRoles([]);setAccounts([]);setMedia([]);
    }catch(error){failed(error);}finally{wait(false);}
  }
  function open(g,item=null,force=false){
    if(g!=="Overview"&&!allowed.includes(g)&&!(g==="RestrictedCatalog"&&has("catalog.restricted")))return false;
    if(!force&&dirty&&!confirm(t("discard")))return false;
    select(g);search("");filter("");go(0);order("recent");edit(item);setFile(null);setContentLang(lang==="ar"?"ar":"en");mark(false);warn("");show("");toggle(false);
    setList({count:0,results:[]});
    expand(Object.keys(clusters).find(k=>clusters[k].includes(g))||"");
    window.scrollTo(0,0);
    return true;
  }
  async function choose(item){
    if(!allowed.includes(item.module))return;
    if(dirty&&!confirm(t("discard")))return;
    wait(true);warn("");
    try { const fresh=await api.get(item.id,item.module);open(item.module,fresh,true); }
    catch(error){failed(error);}finally{wait(false);}
  }
  function create(g){
    if(!canCreate(g))return;
    open(g,{module:g,id:"",en:"",ar:"",fr:"",ru:"",fields:JSON.stringify(templates[g]||{},null,2),asset:"",status:g==="Inquiries"?"new":accountModule(g)?"published":"draft"});
  }
  function update(key,value){
    mark(true);warn("");edit(x=>({...x,[key]:value}));
  }

  async function saveCurrent(){
    let current={...row};
    if(current.module!=="Inquiries"&&(!current.en.trim()||!current.ar.trim()))throw new ApiError(400,t("invalid"));
    try {
      const f=JSON.parse(current.fields);
      if(!f||Array.isArray(f)||typeof f!=="object")throw new Error();
    }catch{throw new ApiError(400,t("invalid"));}
    if(file){
      if(!has("media.upload"))throw new ApiError(403,t("forbidden"));
      if(!current.en.trim()||!current.ar.trim())throw new ApiError(400,t("invalid"));
      const uploaded=await api.upload(file,current.en,current.ar,current.fr,current.ru);
      setFile(null);
      if(current.module==="Media"){
        current=uploaded; edit(uploaded);mark(false);
        return uploaded;
      }
      // A verified upload creates a distinct draft Media entry. It isn't
      // automatically public just because a dependent draft uses it.
      current=current.module==="CatalogDocuments"?{...current,asset:"",fields:JSON.stringify({...JSON.parse(current.fields),document:uploaded.id},null,2)}:{...current,asset:uploaded.asset};
      edit(current);mark(true);notify("mediaDraft");
    }
    if(current.module==="Media"&&!current.id)throw new ApiError(400,t("selectFile"));
    if(current.id&&!dirty&&!file&&current.status!=="archived")return current;
    const saved=await api.save(current);
    edit(saved);mark(false);
    return saved;
  }
  async function commit(action="save"){
    if(!row||busy)return;
    if(action==="delete"&&!canWrite(section))return;
    if(action==="save"&&!effectiveWrite)return;
    if(["publish","unpublish"].includes(action)&&(!canPublish(section)||row.status==="archived"))return;
    if(action==="unpublish"&&dirty){warn(t("saveFirst"));return;}
    wait(true);warn("");
    try {
      if(action==="delete"){
        await api.remove(row);open(section,null,true);notify("deleted");
      }else if(action==="unpublish"){
        const saved=await api.transition(row,"unpublish");edit(saved);mark(false);notify("unpublished");
      }else{
        const saved=await saveCurrent();
        if(action==="publish"){
          // Save any edited draft first; publication uses the returned version.
          const published=await api.transition(saved,"publish");edit(published);mark(false);notify("publishedNotice");
        }else {edit(saved);notify("saved");}
      }
      setRevision(x=>x+1);show("");
    }catch(error){show("");failed(error);}
    finally{wait(false);}
  }

  function navItem(g,nested=false){
    const kids=!nested&&clusters[g]?.filter(k=>allowed.includes(k));
    const active=kids?.length?kids.includes(section):section===g;
    return <div key={g} className={nested?"child":""}>
      <button data-section={g} className={active?"active":""} aria-current={section===g?"page":undefined}
        aria-expanded={kids?.length?expanded===g:undefined} onClick={()=>kids?.length?expand(expanded===g?"":g):open(g)}>
        <Icon name={g}/>{t(g)}{kids?.length>0&&<ChevronDown className="caret" size={15}/>}
        {g==="Inquiries"&&overview.counts.Inquiries>0&&<b>{num(overview.counts.Inquiries)}</b>}
      </button>
      {kids?.length>0&&expanded===g&&<div className="sub">{kids.map(k=>navItem(k,true))}</div>}
    </div>;
  }
  const langState={lang,setLang:language,t,num};
  if(checking||!session)return <Locale.Provider value={langState}><Login enter={enter} loading={checking} busy={busy} error={error}/></Locale.Provider>;

  const field=lang==="ar"?"ar":"en";
  const statusOptions=isInquiry?["","new","assigned","closed"]:["","draft","published","archived"];
  const sortOptions=isInquiry?["recent","ascending"]:["recent","ascending","descending"];
  const isRoleLocked=builtInRole;
  return <Locale.Provider value={langState}>
    <div className={"shell "+(drawer?"expanded":"")}>
      {drawer&&<button className="veil" aria-label={t("close")} onClick={()=>toggle(false)}/>}
      <aside ref={side}>
        <div className="mast"><Brand/><button className="icon mobile" aria-label={t("close")} onClick={()=>toggle(false)}><X/></button></div>
        <nav aria-label={t("menu")}>
          {navItem("Overview")}
          {has("catalog.restricted")&&navItem("RestrictedCatalog")}
          {navigation.map(([heading,items])=><div key={heading}>
            {items.some(k=>allowed.includes(k))&&<h3>{t(heading)}</h3>}
            {items.filter(k=>allowed.includes(k)&&!subitems.includes(k)).map(k=>navItem(k))}
          </div>)}
        </nav>
        <div className="account">
          <div className="avatar">{(session.email||"M")[0].toUpperCase()}</div>
          <div><strong>{session.roles.map(t).join(" · ")||t("role")}</strong><small dir="ltr" title={session.email}>{session.email}</small></div>
          <button className="icon" aria-label={t("signout")} title={t("signout")} disabled={busy} onClick={signout}><LogOut/></button>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <button className="mobile icon" aria-label={t("menu")} onClick={()=>toggle(true)}><Menu/></button>
          <button className="mobileMark" onClick={()=>open("Overview")} aria-label={t("Overview")}><img alt="" src="/media/mivan-crest.webp"/></button>
          <button className="searchbox" aria-label={t("quick")} onClick={()=>{find("");show("search");}}><Search/><span>{t("quick")}</span><kbd dir="ltr">Ctrl K</kbd></button>
          <div className="tools">
            <a className="website" target="_blank" rel="noreferrer" aria-label={t("site")} href={row&&!operational?"/"+contentLang+"/":lang==="ar"?"/ar/":"/en/"}><ExternalLink/><span>{t("site")}</span></a>
            <Switch/><button aria-label={t("secureSignIn")} className="icon help" onClick={()=>show("info")}><Info/></button>
          </div>
        </header>
        <main>
          <div className="pageTitle">
            <div>
              {row&&<button className="link" onClick={()=>open(section)}><Back/>{t(section)}</button>}
              <h1>{row?t(row.id?(editable?"edit":"view"):"new")+" · "+t(section):t(home?"dashboard":section)}</h1>
            </div>
            {!row&&(home?anyCreate:canCreate(section))&&<button className="primary create" onClick={()=>home?show("add"):create(section)}>
              <Plus/>{t(home?"create":section==="Products"?"addProduct":"new")}
            </button>}
          </div>
          {!row&&error&&<p role="alert" className="api-error" dir="auto">{error}</p>}
          {loading&&!row&&<p role="status" className="loading-note">{t("loading")}</p>}
          {restricted ? <RestrictedCatalog lang={lang} permissions={session.permissions}/> : home ? <Overview {...overview} {...{allowed,open,choose,write:canWrite("Products")}}/> : row ? (
            <form onSubmit={event=>{event.preventDefault();commit("save");}}>
              <fieldset disabled={busy} className="editor">
                <div>
                  {!isInquiry&&<section className="card block">
                    <h2>{t(operational?"accountLabels":"translations")}</h2>
                    {!operational&&<>
                      <p className="note">{t("contentLocaleNote")}</p>
                      <div className="content-language-tabs" role="group" aria-label={t("translations")}>
                        {CONTENT_LANGUAGES.map(k=><button type="button" className={contentLang===k?"selected":""}
                          key={k} aria-pressed={contentLang===k} data-content-language={k} onClick={()=>setContentLang(k)}>
                          <span>{t(k)}</span>
                          <small className={coverage[k].filled===coverage[k].total?"complete":"incomplete"}>{num(coverage[k].filled)} / {num(coverage[k].total)}</small>
                        </button>)}
                      </div>
                      <small className="note">{t("coverageNote")}</small>
                    </>}
                    {(operational?["en","ar"]:[contentLang]).map(k=><label key={k}>
                      {t(isMedia?"alt":"content")} · {t(k)}
                      <textarea name={k} lang={k} dir={k==="ar"?"rtl":"ltr"} value={row[k]||""} disabled={!effectiveWrite}
                        onChange={event=>update(k,event.target.value)}/>
                    </label>)}
                    {!operational&&<button type="button" className="secondary-action" onClick={()=>show("preview")}>{t("previewDraft")} · {t(contentLang)}</button>}
                  </section>}
                  {(!isMedia||row.id)&&<section className="card block">
                    <h2>{t("details")}</h2>
                    <fieldset disabled={!editable}>
                      <Properties text={row.fields} onChange={text=>update("fields",text)} module={section}
                        roles={roles} accounts={accounts} grants={grants} references={references} contentLang={!operational?contentLang:undefined}/>
                    </fieldset>
                  </section>}
                  {row?.id&&row.status!=="archived"&&["Articles","Settings"].includes(section)&&<EditorialControls {...{row,section,session,dirty,contentLang,references,media}} onRefresh={async()=>{const fresh=await api.get(row.id,row.module);edit(fresh);mark(false);setRevision(x=>x+1);}}/>}
                  {section==="Users"&&!row.id&&<p className="note">{t("provisionPassword")}</p>}
                  {isRoleLocked&&<p className="note">{t("builtinRole")}</p>}
                </div>
                <div>
                  <section className="card block">
                    <h2>{t("status")}</h2>
                    {isInquiry?<select aria-label={t("status")} value={row.status} disabled={!editable} onChange={event=>update("status",event.target.value)}>
                      {["new","assigned","closed"].map(s=><option key={s} value={s}>{t(s)}</option>)}
                    </select>:!accountModule(section)&&<span className={"badge "+row.status}>{t(row.status)}</span>}
                    {accountModule(section)&&<p className="note">{t("operationalRecord")}</p>}
                    {effectiveWrite&&<button type="submit" className="primary save"><Check/>{t(row.status==="archived"?"restoreDraft":editorialModule(section)?"saveDraft":"save")}</button>}
                    {canPublish(section)&&row.status!=="archived"&&(row.id||effectiveWrite)&&<button type="button" className="primary publish-action" onClick={()=>show("publish")} disabled={busy}>{t("publish")}</button>}
                    {canPublish(section)&&row.id&&row.status!=="archived"&&<button type="button" className="secondary-action" onClick={()=>show("unpublish")} disabled={dirty}>{t("unpublish")}</button>}
                    {canWrite(section)&&row.id&&!isRoleLocked&&<button type="button" className="danger" onClick={()=>show("delete")}><Trash2/>{t("remove")}</button>}
                    {row.status==="archived"&&<p className="note">{t("archiveNote")}</p>}{editorialModule(section)&&<p className="note">{t("publicationNote")}</p>}
                    {editorialModule(section)&&incomplete.length>0&&<p className="translation-warning">{t("incompleteLocales")}: {incomplete.map(t).join(" · ")}</p>}
                    {error&&<p role="alert" className="api-error" dir="auto">{error}</p>}
                  </section>
                  {!operational&&<section className="card block media">
                    <h2>{t("Media")}</h2>
                    <Preview src={previewUrl||row.asset} mime={file?.type||data.mime||""} module={section}/>
                    {(!isMedia||row.id)&&<label>{t("asset")}<input dir="ltr" value={row.asset} placeholder="/api/v1/media/…" disabled={!editable||isMedia}
                      onChange={event=>update("asset",event.target.value)}/></label>}
                    {!isMedia&&editable&&media.length>0&&<label>{t("chooseMedia")}<select value="" onChange={event=>{if(event.target.value)update("asset",event.target.value);}}>
                      <option value="">{t("chooseMedia")}</option>{media.filter(item=>item.asset).map(item=><option key={item.id} value={item.asset}>{item[field]} · {t(item.status)}</option>)}
                    </select></label>}
                    {mayUpload&&effectiveWrite&&<label className="drop"><UploadCloud/>{file?file.name:t("upload")}<small>{t("uploadHint")}</small>
                      <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf" onChange={event=>{
                        const selected=event.target.files?.[0];if(!selected)return;
                        if(!fileLimit(selected)){event.target.value="";warn(t("invalidFile"));return;}
                        setFile(selected);mark(true);warn("");
                      }}/></label>}
                    {file&&<button type="button" className="link" onClick={()=>{setFile(null);}}>{t("removeItem")}</button>}
                    {row.asset&&!isMedia&&editable&&<button type="button" className="link" onClick={()=>update("asset","")}>{t("removeItem")}</button>}
                    {isMedia&&row.id&&<p className="note">{t("immutableMedia")}</p>}
                  </section>}
                </div>
              </fieldset>
            </form>
          ) : (
            <section className="card records">
              {section==="Settings"&&<EditorialControls {...{section,session,contentLang}}/>}
              <div className="filters">
                <label><Search/><input type="search" aria-label={t("search")} placeholder={t("search")} value={q} maxLength={200} onChange={event=>{search(event.target.value);go(0);}}/></label>
                {!accountModule(section)&&<select aria-label={t("status")} value={status} onChange={event=>{filter(event.target.value);go(0);}}>
                  {statusOptions.map(s=><option key={s} value={s}>{t(s||(isInquiry?"all":"activeStatuses"))}</option>)}
                </select>}
                <select aria-label={t("sort")} value={sort} onChange={event=>{order(event.target.value);go(0);}}>
                  {sortOptions.map(s=><option key={s} value={s}>{t(s)}</option>)}
                </select>
              </div>
              {list.results.length?<Table items={list.results} choose={choose} write={canWrite(section)}/>:!loading&&<div className="empty">
                <Icon name={section} size={36}/><p>{t(q||status?"empty":"nothing")}</p>
                {(q||status)&&<button className="link" onClick={()=>open(section)}>{t("clear")}</button>}
              </div>}
              <div className="pagination">
                <span>{num(list.count)} {t("count")}</span>
                <button aria-label={t("prev")} disabled={!page||loading} onClick={()=>go(page-1)} className="icon"><Prev/></button>
                <b>{num(page+1)} / {num(pages)}</b>
                <button aria-label={t("next")} disabled={page+1>=pages||loading} onClick={()=>go(page+1)} className="icon"><Next/></button>
              </div>
            </section>
          )}
        </main>
      </div>
      {notice&&<div className="toast" role="status"><Check/>{t(notice)}</div>}
      {modal&&<Modal close={()=>show("")} title={t(({add:"create",search:"quick",delete:"confirm",info:"secureSignIn",publish:"publish",unpublish:"unpublish",preview:"previewDraft"})[modal])}>
        {modal==="preview"?<div className="draft-preview" lang={contentLang} dir={contentLang==="ar"?"rtl":"ltr"}>
          <p className="note" dir="auto">{t("privatePreviewNote")}</p>
          <h3>{row?.[contentLang]||"—"}</h3>
          {incomplete.includes(contentLang)&&<p className="translation-warning">{t("missingTranslation")}</p>}
          <Preview src={previewUrl||row?.asset} mime={file?.type||data.mime||""} module={section}/>
          <DraftFields value={fieldsForLanguage(data,section,contentLang)} t={t}/>
        </div>:modal==="info"?<p>{t("publicationNote")}</p>:["delete","publish","unpublish"].includes(modal)?
          <div><p>{t(({delete:"confirm",publish:"confirmPublish",unpublish:"confirmUnpublish"})[modal])}</p>
            {modal==="publish"&&incomplete.length>0&&<p className="translation-warning">{t("incompleteLocales")}: {incomplete.map(t).join(" · ")}. {t("publishMissingNote")}</p>}
            <div className="buttons"><button onClick={()=>show("")}>{t("cancel")}</button>
              <button className={modal==="delete"?"danger":"primary"} disabled={busy} onClick={()=>commit(modal)}>{t(modal==="delete"?"remove":modal)}</button>
            </div>
          </div>:modal==="add"?<div className="options">
            {["Products","Articles","Pages","Media","Videos","Catalogs","Inquiries","Users","Roles"].filter(canCreate).map(g=><button key={g} onClick={()=>create(g)}><Icon name={g}/>{t(g)}</button>)}
          </div>:<>
            <input autoFocus type="search" placeholder={t("search")} maxLength={200} value={query} onChange={event=>find(event.target.value)}/>
            <div className="results">
              {allowed.filter(g=>normalize(g+" "+t(g)).includes(normalize(query))).map(g=><button key={g} onClick={()=>open(g)}><Icon name={g}/>{t(g)}</button>)}
              {quickRows.map(x=><button key={x.id} onClick={()=>choose(x)}><Icon name={x.module}/><span dir="auto">{x[field].slice(0,60)}</span><small>{t(x.module)}</small></button>)}
              {query&&!quickRows.length&&!allowed.some(g=>normalize(g+" "+t(g)).includes(normalize(query)))&&<p>{t("empty")}</p>}
            </div>
          </>}
      </Modal>}
    </div>
  </Locale.Provider>;
}

function DraftFields({value,t,label=""}){
  if(value===null||value===undefined||value==="")return null;
  if(Array.isArray(value))return value.map((v,i)=><DraftFields key={i} value={v} t={t} label={typeof v==="string"?label:""}/>);
  if(typeof value==="object")return Object.entries(value).map(([k,v])=><DraftFields key={k} value={v} t={t} label={k}/>);
  if(typeof value!=="string")return null;
  // Actual content is escaped by React, never interpreted as HTML. Technical IDs
  // and media paths aren't meaningful editorial preview text.
  if(/^\/(?!\/)|^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(value)||["slug","path","page","product","group","media","color","asset","language","position","dex","image","mobile","desktop","poster","mobilePoster","factory","canonical","canonicalPath","socialImage"].includes(label))return null;
  return <div className="draft-field"><small>{label?t(label):""}</small><p>{value}</p></div>;
}
