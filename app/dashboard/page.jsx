"use client";
import { useState, useEffect, useRef } from "react";
import {
  Menu, Search, Plus, ChevronDown, ChevronLeft, ChevronRight, LogOut,
  ExternalLink, ArrowRight, ArrowLeft, Check, Trash2, UploadCloud, X, Info, Bell, RefreshCw,
} from "lucide-react";
import { api, ApiError, allowedModules, accountModule, editorialModule } from "../api";
import { Locale, Login, Brand, Switch, ThemeControl, Icon, Overview, Table, Modal, Preview } from "./ui";
import { translator } from "./locale";
import { templates } from "./templates";
import Properties from "./Properties";
import EditorialControls from "./EditorialControls";
import Guide from "./Guide";
import {permits,roleLabel} from "./access";
import {studioError} from "./errors";
import {catalogModules} from "../catalog-content.js";
import { CONTENT_LANGUAGES, translationCoverage, fieldsForLanguage } from "./translations";
import {visibleGroups,groupFor,sitePage,pageModules,scopeRows,listAllRecords,pageHref,systemPaths,catalogTools,siteTools} from "./navigation.js";
import {PageWorkspace} from "./PageWorkspace";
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
    [theme,setTheme] = useState("system"),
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
    [pageScope,setPageScope]=useState(null),
    [scopedRecords,setScopedRecords]=useState([]),
    [query,find] = useState(""),
    [quickRows,setQuickRows] = useState([]),
    [notice,notify] = useState(""),
    [notifications,setNotifications] = useState({count:0,results:[],state:"loading"}),
    [notificationRefresh,refreshNotifications] = useState(0),
    [dirty,mark] = useState(false),
    [busy,wait] = useState(false);
  const t=translator(lang), num=n=>new Intl.NumberFormat(lang).format(n);
  const Back=lang==="en"?ArrowLeft:ArrowRight, Prev=lang==="en"?ChevronLeft:ChevronRight, Next=lang==="en"?ChevronRight:ChevronLeft;
  const grants = session?.permissions || [];
  const has = (grant) => grants.includes(grant);
  const allowed=allowedModules(grants,session?.access||{});
  const may=(module,action)=>permits(session,module,action);
  const home=section==="Overview", side=useRef(null), formRef=useRef(null), latestNotification=useRef(null);
  const scoped=pageScope!==null&&!row;
  const navGroups=visibleGroups(allowed);
  const catalogScreen=catalogTools.includes(section)&&!row;
  const availableSiteTools=siteTools.filter(g=>allowed.includes(g)&&(g!=="Roles"||roleLabel(session)==="Super Admin"));
  const visibleSearchModules=[...new Set([...catalogTools,...siteTools,"Articles"])].filter(g=>allowed.includes(g)&&(g!=="Roles"||roleLabel(session)==="Super Admin"));
    const canWrite=g=>may(g,"update");
  const canCreate=g=>may(g,"create");
  const canDelete=g=>may(g,"delete");
  const canPublish=g=>editorialModule(g)&&may(g,"publish");
  const write = row?.id?canWrite(section):canCreate(section);
  const canNotify=may("Inquiries","read");
  const pages = Math.max(1,Math.ceil(list.count/8));
  const operational = accountModule(section) || section==="Inquiries";
  const isMedia = section==="Media";
  const isInquiry = section==="Inquiries";
  const data = row ? parsed(row.fields) : {};
  const coverage = row&&!operational ? translationCoverage(row) : null;
  const incomplete=coverage?CONTENT_LANGUAGES.filter(l=>coverage[l].filled<coverage[l].total):[];
  const builtInRole=section==="Roles";
  const editable = write && !builtInRole;
  const mayUpload = may("Media","create") && !operational && (!isMedia || !row?.id);
  const effectiveWrite = editable || (!row?.id && isMedia && canCreate("Media"));

  useEffect(()=>{
    try{const saved=localStorage.getItem("mivan.admin.theme");if(["light","dark","system"].includes(saved))setTheme(saved);}catch{}
  },[]);
  useEffect(()=>{
    const query=window.matchMedia("(prefers-color-scheme: dark)");
    const apply=()=>{document.documentElement.dataset.theme=theme==="system"?(query.matches?"dark":"light"):theme;};
    apply();query.addEventListener("change",apply);
    return()=>query.removeEventListener("change",apply);
  },[theme]);
  function changeTheme(value){
    if(!["light","dark","system"].includes(value))return;
    setTheme(value);try{localStorage.setItem("mivan.admin.theme",value);}catch{}
  }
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
  useEffect(()=>{
    latestNotification.current=null;
    setNotifications({count:0,results:[],state:"loading"});
  },[session?.id,canNotify]);
  useEffect(()=>{
    if(!session||!canNotify)return;
    const controller=new AbortController();let fetching=false;
    const load=async()=>{
      if(fetching||controller.signal.aborted||document.visibilityState!=="visible")return;
      fetching=true;
      try{
        const data=await api.list("Inquiries",{status:"new",pageSize:6,ordering:"-createdAt",signal:controller.signal});
        if(controller.signal.aborted)return;
        const first=data.results[0]?.id||null,prior=latestNotification.current;
        if(prior&&first&&first!==prior.id&&data.results.some(x=>!prior.ids.has(x.id))&&data.count>=prior.count)notify("newInquiryNotice");
        latestNotification.current={id:first,ids:new Set(data.results.map(x=>x.id)),count:data.count};
        setNotifications({...data,state:"ready"});
      }catch(e){if(!controller.signal.aborted)setNotifications({count:0,results:[],state:"error"});}
      finally{fetching=false;}
    };
    load();const timer=setInterval(load,25000);
    window.addEventListener("focus",load);document.addEventListener("visibilitychange",load);
    return()=>{clearInterval(timer);window.removeEventListener("focus",load);document.removeEventListener("visibilitychange",load);controller.abort();};
  },[session?.id,canNotify,notificationRefresh,revision]);
  useEffect(()=>{if(drawer)side.current?.querySelector("button")?.focus();},[drawer]);
  useEffect(()=>{
    if(!file){setPreviewUrl("");return;}
    const url=URL.createObjectURL(file);setPreviewUrl(url);
    return()=>URL.revokeObjectURL(url);
  },[file]);

  function failed(error,context="") {
    if(error?.name==="AbortError")return;
    if(error?.status===401){
      setPageScope(null);setScopedRecords([]);setSession(null);edit(null);setFile(null);setList({count:0,results:[]});setOverview(emptyOverview);mark(false);show("");
      warn(t("sessionExpired"));return;
    }
    warn(studioError(error,t,context));
    if(row)requestAnimationFrame(()=>document.querySelector(".editor-error")?.scrollIntoView({block:"nearest",behavior:"smooth"}));
  }
  useEffect(()=>{
    if(!session || row || scoped || home || !allowed.includes(section)) return;
    const controller=new AbortController();
    setLoading(true);
    const timer=setTimeout(async()=>{
      try{
        {
          const ordering = isInquiry ? (sort==="ascending"?"name":"-createdAt") : ({recent:"-updatedAt",ascending:"en",descending:"-en"})[sort];
          const value=await api.list(section,{page:page+1,pageSize:8,search:q,ordering,status:accountModule(section)?"":status,signal:controller.signal});
          setList(value);
          if(page>0&&page>=Math.max(1,Math.ceil(value.count/8)))go(Math.max(0,Math.ceil(value.count/8)-1));
        }
      }catch(error){if(!controller.signal.aborted)failed(error);}
      finally{if(!controller.signal.aborted)setLoading(false);}
    },q&&!home?250:0);
    return()=>{clearTimeout(timer);controller.abort();};
  },[session,section,row?.id,revision,q,status,page,sort,scoped]);
  useEffect(()=>{
    if(!session||!scoped||!allowed.includes("Pages"))return;
    if(systemPaths.has(pageScope)){setLoading(false);setScopedRecords([]);return;}
    const controller=new AbortController();
    setLoading(true);setScopedRecords([]);
    Promise.all([...pageModules.filter(m=>allowed.includes(m)).map(m=>listAllRecords(api.list,m,controller.signal)),...["Pages","SEO"].filter(m=>allowed.includes(m)).map(m=>listAllRecords(api.list,m,controller.signal,"archived"))])
      .then(results=>{if(!controller.signal.aborted)setScopedRecords(scopeRows(results.flat(),pageScope));})
      .catch(e=>{if(!controller.signal.aborted)failed(e);})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[session,scoped,pageScope,revision]);
  useEffect(()=>{
    if(!session||!row)return;
    const controller=new AbortController();
    const tasks=[];
    if(allowed.includes("Roles")&&["Users","Roles","Inquiries"].includes(section)){
      tasks.push(api.list("Roles",{pageSize:100,signal:controller.signal}).then(result=>setRoles(result.results)));
      if(isInquiry&&allowed.includes("Users"))tasks.push(api.list("Users",{pageSize:100,signal:controller.signal}).then(result=>setAccounts(result.results)));
    }
    if(!operational&&!isMedia){
      if(allowed.includes("Media"))tasks.push(api.list("Media",{pageSize:100,signal:controller.signal}).then(result=>{setMedia(result.results);setReferences(existing=>({...existing,Media:result.results}));}));
      const needed = section.startsWith("Catalog") ? catalogModules : section==="Articles" ? ["Pages","Articles","Products","CatalogProducts"] : section==="Products" ? ["Categories","Packaging"] :
        ["Flavors","Packaging"].includes(section) ? ["Products"] :
        section==="Specifications" ? ["Products","Packaging"] :
        section==="Pages" ? ["Sections"] :
        section==="Menus" ? ["Pages","Menus","Products"] :
        ["Sections","Videos","Banners","Sliders","Factory","Production","SEO"].includes(section) ? ["Pages"] :
        ["Certificates","Catalogs"].includes(section) ? ["Products","Factory"] : [];

      for(const module of needed.filter(m=>allowed.includes(m))) tasks.push(api.list(module,{pageSize:100,signal:controller.signal}).then(result=>setReferences(existing=>({...existing,[module]:result.results}))));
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
      setSession(value);select("Overview");setPageScope(null);setRevision(x=>x+1);warn("");
    } catch(error){failed(error,"login");}
    finally{wait(false);}
  }
  async function signout(){
    if(dirty&&!confirm(t("discard")))return;
    wait(true);warn("");
    try{
      await api.logout();
      setSession(null);edit(null);setFile(null);mark(false);select("Overview");setPageScope(null);setScopedRecords([]);
      setOverview(emptyOverview);setList({count:0,results:[]});setRoles([]);setAccounts([]);setMedia([]);
    }catch(error){failed(error);}finally{wait(false);}
  }
  function open(g,item=null,force=false,scope=null,initialStatus=""){
    if(g!=="Overview"&&!allowed.includes(g))return false;
    if(!force&&dirty&&!confirm(t("discard")))return false;
    select(g);setPageScope(scope);if(scope!==pageScope)setScopedRecords([]);setLoading(scope!==null&&!item);search("");filter(initialStatus);go(0);order("recent");edit(item);setFile(null);setContentLang(lang==="ar"?"ar":"en");mark(false);warn("");show("");toggle(false);
    setList({count:0,results:[]});
    expand(groupFor(g,scope));
    window.scrollTo(0,0);
    return true;
  }
  function openPage(path){return open("Pages",null,false,path);}
  async function choose(item,scope=pageScope){
    if(!allowed.includes(item.module))return;
    if(dirty&&!confirm(t("discard")))return;
    wait(true);warn("");
    try { const fresh=await api.get(item.id,item.module);open(item.module,fresh,true,scope); }
    catch(error){failed(error);}finally{wait(false);}
  }
  function create(g,path=null,pageId=null){
    if(!canCreate(g))return;
    const fields={...(templates[g]||{})};
    if(path!==null){
      if(g==="Videos"){if(pageId)fields.page=pageId;}
      else fields.path=path;
      if(g==="Sections"&&pageId)fields.page=pageId;
    }
    open(g,{module:g,id:"",en:"",ar:"",fr:"",ru:"",fields:JSON.stringify(fields,null,2),asset:"",status:g==="Inquiries"?"new":accountModule(g)?"published":"draft"},false,path);
  }
  function update(key,value){
    mark(true);warn("");edit(x=>({...x,[key]:value}));
  }

  async function saveCurrent(){
    let current={...row};
    if(current.module==="Users"&&!current.id&&!parsed(current.fields).password?.trim())throw new ApiError(400,t("newAccountPassword"));
    if(current.module!=="Inquiries"&&(!current.en.trim()||!current.ar.trim())){if(!operational)setContentLang(!current.en.trim()?"en":"ar");throw new ApiError(400,t("invalid"));}
    try {
      const f=JSON.parse(current.fields);
      if(!f||Array.isArray(f)||typeof f!=="object")throw new Error();
    }catch{throw new ApiError(400,t("invalid"));}
    if(file){
      if(!may("Media","create"))throw new ApiError(403,t("forbidden"));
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
    if(action==="delete"&&!canDelete(section))return;
    if(action==="save"&&!effectiveWrite)return;
    if(["save","publish"].includes(action)&&formRef.current&&!formRef.current.reportValidity()){warn(t("validationNotice"));return;}
    if(["publish","unpublish"].includes(action)&&(!canPublish(section)||row.status==="archived"))return;
    if(action==="unpublish"&&dirty){warn(t("saveFirst"));return;}
    const wasNew=!row.id;
    wait(true);warn("");
    try {
      if(action==="delete"){
        await api.remove(row);open(pageScope!==null?"Pages":section,null,true,pageScope);notify("deleted");
      }else if(action==="unpublish"){
        const saved=await api.transition(row,"unpublish");edit(saved);mark(false);notify("unpublished");
      }else{
        const saved=await saveCurrent();
        if(action==="publish"){
          // Save any edited draft first; publication uses the returned version.
          const published=await api.transition(saved,"publish");edit(published);mark(false);notify("publishedNotice");
        }else {edit(saved);notify(wasNew?"createdNotice":"saved");}
      }
      setRevision(x=>x+1);show("");
    }catch(error){show("");failed(error);}
    finally{wait(false);}
  }

  function navItem(item){
    const isPage=Object.hasOwn(item,"path");
    const active=isPage?pageScope===item.path:pageScope===null&&(section===item.module||(item.module==="CatalogProducts"&&catalogTools.includes(section)));
    return <button key={isPage?"page:"+item.path:item.module} type="button"
      data-section={isPage?undefined:item.module} data-page={isPage?item.path||"home":undefined}
      className={active?"active":""} aria-current={active?"page":undefined}
      onClick={()=>isPage?openPage(item.path):open(item.module)}>
      <Icon name={item.icon}/><span>{t(item.label)}</span>
      {item.module==="Inquiries"&&notifications.count>0&&<b>{num(notifications.count)}</b>}
    </button>;
  }
  function navGroup(group){
    if(group.items.length===1)return <div key={group.id}>{navItem(group.items[0])}</div>;
    const active=groupFor(section,pageScope)===group.id;
    return <div key={group.id} className="nav-group">
      <button type="button" className={"nav-heading "+(active?"nav-selected":"")}
        aria-expanded={expanded===group.id} onClick={()=>expand(expanded===group.id?"":group.id)}>
        <Icon name={group.icon}/><span>{t(group.label)}</span><ChevronDown className="caret" size={15}/>
      </button>
      {expanded===group.id&&<div className="sub">{group.items.map(navItem)}</div>}
    </div>;
  }
  const langState={lang,setLang:language,t,num,theme,setTheme:changeTheme};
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
          {navItem({module:"Overview",label:"Overview",icon:"Overview"})}
          {navGroups.length>0&&<h3>{t("pageDirectory")}</h3>}
          {navGroups.map(navGroup)}
          {availableSiteTools.length>0&&<h3>{t("navWebsiteTools")}</h3>}
          {availableSiteTools.map(module=>navItem({module,label:module,icon:module}))}
        </nav>
        <div className="appearance-area"><ThemeControl/></div>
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
            <a className="website" target="_blank" rel="noreferrer" aria-label={t("site")} href={pageHref(contentLang,pageScope!==null?pageScope:catalogTools.includes(section)?"products":"")}><ExternalLink/><span>{t("site")}</span></a>
            <Switch/>{canNotify&&<button type="button" className="icon notification-bell" aria-label={t("notifications")+(notifications.count?" ("+num(notifications.count)+")":"")} title={t("notifications")} onClick={()=>{refreshNotifications(x=>x+1);show("notifications")}}><Bell/>{notifications.count>0&&<span className="notification-count">{notifications.count>99?"99+":num(notifications.count)}</span>}</button>}
            <button aria-label={t("guide")} title={t("guide")} className="icon help" onClick={()=>show("info")}><Info/></button>
          </div>
        </header>
        <main>
          <div className="pageTitle">
            <div>
              {row&&<button className="link" onClick={()=>pageScope!==null?openPage(pageScope):open(section)}><Back/>{t(pageScope!==null?sitePage(pageScope)?.[1]||"Pages":section)}</button>}
              <h1>{row?t(row.id?(editable?"edit":"view"):"new")+" · "+t(section):t(home?"dashboard":scoped?sitePage(pageScope)?.[1]||"Pages":section)}</h1>
            </div>
            {!row&&!scoped&&(!home&&canCreate(section))&&<button className="primary create" onClick={()=>create(section)}>
              <Plus/>{t(section==="CatalogProducts"?"addProduct":"new")}
            </button>}
          </div>
          {error&&<p role="alert" className={"api-error"+(row?" editor-error":"")} dir="auto">{error}</p>}
          {loading&&!row&&<p role="status" className="loading-note">{t("loading")}</p>}
          {home ? <Overview {...{allowed,open,openPage,navGroups,session}}/> : scoped ? <PageWorkspace path={pageScope} records={scopedRecords} loading={loading} loadError={error} {...{allowed,choose,canWrite,canCreate,create,open,contentLang}}/> : row ? (
            <form ref={formRef} onInvalidCapture={()=>warn(t("validationNotice"))} onSubmit={event=>{event.preventDefault();commit("save");}}>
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
                  {row?.id&&row.status!=="archived"&&section==="Articles"&&<EditorialControls {...{row,section,session,dirty,contentLang,references,media}} onRefresh={async()=>{const fresh=await api.get(row.id,row.module);edit(fresh);mark(false);setRevision(x=>x+1);}}/>}
                  {section==="Users"&&!row.id&&<p className="note">{t("newAccountPassword")}</p>}
                  {isRoleLocked&&<p className="note">{t("builtinRole")}</p>}
                </div>
                <div>
                  <section className="card block">
                    <h2>{t("status")}</h2>
                    {isInquiry?<select aria-label={t("status")} value={row.status} disabled={!editable} onChange={event=>update("status",event.target.value)}>
                      {["new","assigned","closed"].map(s=><option key={s} value={s}>{t(s==="new"?"newInquiryStatus":s)}</option>)}
                    </select>:!accountModule(section)&&<span className={"badge "+row.status}>{t(row.status)}</span>}
                    {accountModule(section)&&<p className="note">{t("operationalRecord")}</p>}
                    {effectiveWrite&&<button type="submit" className="primary save"><Check/>{t(row.status==="archived"?"restoreDraft":editorialModule(section)?"saveDraft":"save")}</button>}
                    {canPublish(section)&&row.status!=="archived"&&(row.id||effectiveWrite)&&<button type="button" className="primary publish-action" onClick={()=>show("publish")} disabled={busy}>{t("publish")}</button>}
                    {canPublish(section)&&row.id&&row.status!=="archived"&&<button type="button" className="secondary-action" onClick={()=>show("unpublish")} disabled={dirty}>{t("unpublish")}</button>}
                    {canDelete(section)&&row.id&&!isRoleLocked&&<button type="button" className="danger" onClick={()=>show("delete")}><Trash2/>{t("remove")}</button>}
                    {row.status==="archived"&&<p className="note">{t("archiveNote")}</p>}{editorialModule(section)&&<p className="note">{t("publicationNote")}</p>}
                    {editorialModule(section)&&incomplete.length>0&&<p className="translation-warning">{t("incompleteLocales")}: {incomplete.map(t).join(" · ")}</p>}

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
            <div className="records-layout">
            {["Settings","Articles"].includes(section)&&<EditorialControls {...{section,session,contentLang}}/>}
            <section className="card records">
              {section==="Settings"&&<div className="line records-heading"><h2>{t("generalSettings")}</h2></div>}
              {catalogScreen&&<div className="catalog-toolstrip"><button className="link" type="button" onClick={()=>open("CatalogProducts")}>{t("productList")}</button><button type="button" className="link" onClick={()=>open("CatalogGroups")}>{t("mainCategories")}</button><button type="button" className="link" onClick={()=>show("catalogTools")}>{t("catalogDetails")}</button></div>}
              <div className="filters">
                <label><Search/><input type="search" aria-label={t("search")} placeholder={t("search")} value={q} maxLength={200} onChange={event=>{search(event.target.value);go(0);}}/></label>
                {!accountModule(section)&&<select aria-label={t("status")} value={status} onChange={event=>{filter(event.target.value);go(0);}}>
                  {statusOptions.map(s=><option key={s} value={s}>{t(s==="new"?"newInquiryStatus":s||(isInquiry?"all":"activeStatuses"))}</option>)}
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
            </section></div>
          )}
        </main>
      </div>
      {notice&&<div className="toast" role="status"><Check/>{t(notice)}</div>}
      {modal&&<Modal close={()=>show("")} title={t(({add:"create",search:"quick",delete:"confirm",info:"guide",notifications:"notifications",publish:"publish",unpublish:"unpublish",preview:"previewDraft",tools:"navWebsiteTools",catalogTools:"catalogDetails"})[modal])}>
        {modal==="preview"?<div className="draft-preview" lang={contentLang} dir={contentLang==="ar"?"rtl":"ltr"}>
          <p className="note" dir="auto">{t("privatePreviewNote")}</p>
          <h3>{row?.[contentLang]||"—"}</h3>
          {incomplete.includes(contentLang)&&<p className="translation-warning">{t("missingTranslation")}</p>}
          <Preview src={previewUrl||row?.asset} mime={file?.type||data.mime||""} module={section}/>
          <DraftFields value={fieldsForLanguage(data,section,contentLang)} t={t}/>
        </div>:modal==="info"?<Guide session={session}/>:modal==="notifications"?<div className="notification-panel">
          <div className="notification-head"><div><strong>{num(notifications.count)} · {t("newInquiryStatus")}</strong><p className="note">{t("notificationHint")}</p></div><button className="icon" type="button" title={t("refreshNotifications")} aria-label={t("refreshNotifications")} onClick={()=>refreshNotifications(x=>x+1)}><RefreshCw size={18}/></button></div>
          {notifications.state==="loading"?<p role="status">{t("notificationLoading")}</p>:notifications.state==="error"?<p role="alert" className="api-error">{t("notificationError")}</p>:notifications.results.length===0?<p role="status" className="notification-empty">{t("notificationEmpty")}</p>:<div className="notification-list">{notifications.results.map(item=><button type="button" key={item.id} onClick={()=>choose(item,null)}><span className="recent-icon"><Icon name="Inquiries" size={18}/></span><span><strong dir="auto">{item.en}</strong><small>{item.createdAt?new Intl.DateTimeFormat(lang,{dateStyle:"medium",timeStyle:"short"}).format(new Date(item.createdAt)):""}</small></span><span className="badge new">{t("newInquiryStatus")}</span></button>)}</div>}
          <button className="primary notification-all" type="button" onClick={()=>open("Inquiries",null,false,null,"new")}>{t("seeAll")} · {t("Inquiries")}</button>
        </div>:["delete","publish","unpublish"].includes(modal)?
          <div><p>{t(({delete:"confirm",publish:"confirmPublish",unpublish:"confirmUnpublish"})[modal])}</p>
            {modal==="publish"&&incomplete.length>0&&<p className="translation-warning">{t("incompleteLocales")}: {incomplete.map(t).join(" · ")}. {t("publishMissingNote")}</p>}
            <div className="buttons"><button onClick={()=>show("")}>{t("cancel")}</button>
              <button className={modal==="delete"?"danger":"primary"} disabled={busy} onClick={()=>commit(modal)}>{t(modal==="delete"?"remove":modal)}</button>
            </div>
          </div>:modal==="tools"||modal==="catalogTools"?<div className="options">
            {(modal==="tools"?availableSiteTools:catalogTools.filter(g=>allowed.includes(g))).map(g=><button key={g} onClick={()=>open(g)}><Icon name={g}/>{t(g)}</button>)}
          </div>:<>
            <input autoFocus type="search" placeholder={t("search")} maxLength={200} value={query} onChange={event=>find(event.target.value)}/>
            <div className="results">
              {allowed.includes("Pages")&&navGroups.flatMap(g=>g.items).filter(i=>Object.hasOwn(i,"path")&&normalize(t(i.label)+" "+i.path).includes(normalize(query))).map(i=><button key={"page:"+i.path} onClick={()=>openPage(i.path)}><Icon name={i.icon}/>{t(i.label)}</button>)}
              {visibleSearchModules.filter(g=>normalize(g+" "+t(g)).includes(normalize(query))).map(g=><button key={g} onClick={()=>open(g)}><Icon name={g}/>{t(g)}</button>)}
              {quickRows.filter(x=>visibleSearchModules.includes(x.module)).map(x=><button key={x.id} onClick={()=>choose(x,null)}><Icon name={x.module}/><span dir="auto">{x[field].slice(0,60)}</span><small>{t(x.module)}</small></button>)}
              {query&&!quickRows.length&&!visibleSearchModules.some(g=>normalize(g+" "+t(g)).includes(normalize(query)))&&!navGroups.flatMap(g=>g.items).some(i=>Object.hasOwn(i,"path")&&normalize(t(i.label)+" "+i.path).includes(normalize(query)))&&<p>{t("empty")}</p>}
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
