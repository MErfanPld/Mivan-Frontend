"use client";
import { createContext, useContext, useRef, useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Package,
  Boxes,
  BookOpen,
  Image as ImageIcon,
  Film,
  Inbox,
  Users,
  Settings,
  Search,
  Globe,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PenLine,
  Trash2,
  X,
  Check,
  Layers,
  Files,
  SlidersHorizontal,
  Factory,
  ShieldCheck,
  Newspaper,
  Video,
  SwatchBook,
  GalleryHorizontalEnd,
  FileBadge,
  FlaskConical,
  ArrowRight,
  ArrowLeft,
  Eye,
  FolderTree,
  Box,
  Monitor,
  Play,
  LockKeyhole,
  Home,
  ArrowUpRight, Sun, Moon, ChartNoAxesColumn,
} from "lucide-react";
import { languages } from "./locale";
import { CONTENT_LANGUAGES, translationCoverage } from "./translations";
import { editorialModule,api } from "../api";
export const Locale = createContext(null);
export const icons = {
  Overview: LayoutDashboard,
  CatalogProducts: Package,
  CatalogGroups: Boxes,
  CatalogSubgroups: FolderTree,
  CatalogBrands: FileBadge,
  CatalogSKUs: Box,
  CatalogFields: SlidersHorizontal,
  CatalogDocuments: BookOpen,
  RestrictedCatalog: LockKeyhole,
  Pages: Files,
  Sections: Layers,
  Menus: FolderTree,
  Settings,
  Videos: Film,
  Banners: Monitor,
  Sliders: GalleryHorizontalEnd,
  Products: Package,
  Categories: Boxes,
  Flavors: SwatchBook,
  Packaging: Box,
  Specifications: FlaskConical,
  Factory,
  Production: SlidersHorizontal,
  Certificates: FileBadge,
  Articles: Newspaper,
  Media: ImageIcon,
  Catalogs: BookOpen,
  Inquiries: Inbox,
  SEO: Search,
  Users,
  Roles: ShieldCheck,
};
export function Icon({ name, ...p }) {
  const Component = icons[name] || FileText;
  return <Component {...p} />;
}
export function Brand() {
  const { t } = useContext(Locale);
  return (
    <div className="brand">
      <img src="/media/mivan-crest.webp" alt="" width="43" height="43" />
      <div>
        <b>MIVAN</b>
        <small>{t("studio")}</small>
      </div>
    </div>
  );
}
export function Switch() {
  const { lang, setLang, t } = useContext(Locale);
  return (
    <label className="language">
      <Globe />
      <select
        aria-label={t("language")}
        value={lang}
        onChange={(e) => setLang(e.target.value)}
      >
        {Object.entries(languages).map(([v, n]) => (
          <option key={v} value={v}>
            {n}
          </option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  );
}
export function ThemeControl({compact=false}){
  const {t,theme,setTheme}=useContext(Locale);
  const options=[["light",Sun,"themeLight"],["dark",Moon,"themeDark"],["system",Monitor,"themeSystem"]];
  return <div className={"theme-control"+(compact?" compact-theme":"")} role="group" aria-label={t("appearance")}>
    {!compact&&<span className="theme-caption">{t("appearance")}</span>}
    <div className="theme-options">{options.map(([value,Glyph,label])=><button type="button" key={value} title={t(label)} aria-label={t(label)} aria-pressed={theme===value} data-theme-choice={value} onClick={()=>setTheme(value)}><Glyph size={16}/>{!compact&&<span>{t(label)}</span>}</button>)}</div>
  </div>;
}
export function Modal({ title, children, close }) {
  const ref = useRef(null),
    { t } = useContext(Locale);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    el.querySelector("input[type=search]")?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogBody">
        <div className="line">
          <h2>{title}</h2>
          <button className="icon" aria-label={t("close")} onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Login({ enter, loading, busy, error }) {
  const { t, lang } = useContext(Locale), Arrow = lang === "en" ? ArrowRight : ArrowLeft;
  return (
    <main className="login">
      <div className="loginImage"><img src="/media/film-collection-mobile.webp" alt="" /></div>
      <section>
        <div className="login-controls"><Switch/><ThemeControl compact/></div>
        <form onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          enter(String(fields.get("email") || ""),String(fields.get("password") || ""));
        }}>
          <Brand />
          <h1>{t("welcome")}</h1>
          {loading ? <p role="status">{t("checkingSession")}</p> : <>
            <label>{t("email")}<input autoComplete="username" type="email" name="email" required maxLength={254} dir="ltr" disabled={busy} /></label>
            <label>{t("password")}<input autoComplete="current-password" type="password" name="password" required maxLength={1024} disabled={busy} /></label>
            <button type="submit" className="primary" disabled={busy}>{t(busy?"signingIn":"enter")}<Arrow /></button>
            <p className="note"><LockKeyhole />{t("secureSignIn")}</p>
          </>}
          {error && <p role="alert" className="api-error" dir="auto">{error}</p>}
        </form>
      </section>
    </main>
  );
}

export function Preview({ src, mini = false, mime = "", module = "" }) {
  if (!src || !/^\/(?!\/)|^blob:/.test(src)) return null;
  if (mime === "video/mp4" || /\.mp4(?:$|\?)/.test(src) || module === "Videos")
    return mini ? <Video /> : <video controls preload="metadata" src={src} />;
  if (mime === "application/pdf" || /\.pdf(?:$|\?)/.test(src) || ["Catalogs","Certificates"].includes(module))
    return mini ? <FileText /> : <a href={src} download="document.pdf">PDF ↓</a>;
  return <img src={src} alt="" />;
}

export function Table({ items, choose, write, compact = false }) {
  const {t,lang}=useContext(Locale), Action=write?PenLine:Eye;
  return <div className="table"><table className="studio-table">
    <colgroup><col className="col-title"/><col className="col-language"/><col className="col-status"/><col className="col-action"/></colgroup>
    <thead><tr className="headings tableRow"><th scope="col">{t("title")}</th><th scope="col">{t("languages")}</th><th scope="col">{t("status")}</th><th scope="col">{t("actions")}</th></tr></thead>
    <tbody>{items.map(x=>{
      let data={};try{data=JSON.parse(x.fields)}catch{}
      const label=(lang==="ar"?x.ar:x.en)||x.en||x.ar||"—";
      const alternate=lang==="ar"?x.en:x.ar;
      const status=x.module==="Users"?(data.active!==false?"active":"inactive"):x.module==="Roles"?"active":x.status;
      const coverage=editorialModule(x.module)?translationCoverage(x):null;
      return <tr key={x.id} className="tableRow entry" onClick={()=>choose(x)}>
        <td><div className="identity"><span className="thumb">{x.asset?<Preview mini src={x.asset} mime={data.mime} module={x.module}/>:<Icon name={x.module}/>}</span>
          <span className="truncate"><strong dir="auto" title={label}>{label}</strong>{!compact&&alternate&&alternate!==label&&<small dir="auto" title={alternate}>{alternate}</small>}</span></div></td>
        <td className="secondary">{coverage?<div className="language-badges" dir="ltr">{CONTENT_LANGUAGES.map(l=><bdi key={l} className={coverage[l].filled===coverage[l].total?"complete":"incomplete"} title={t(l)+": "+coverage[l].filled+"/"+coverage[l].total}>{l.toUpperCase()}</bdi>)}</div>:<bdi>—</bdi>}</td>
        <td><span className={"badge "+status}>{t(x.module==="Inquiries"&&status==="new"?"newInquiryStatus":status)}</span></td>
        <td><button className="action" type="button" aria-label={t(write?"edit":"view")+": "+label} title={t(write?"edit":"view")} onClick={e=>{e.stopPropagation();choose(x)}}><Action size={17}/></button></td>
      </tr>;
    })}</tbody>
  </table></div>;
}
function PageviewCard(){
 const {t,lang,num}=useContext(Locale);
 const [state,setState]=useState({loading:true,data:null});
 useEffect(()=>{const c=new AbortController();api.pageviews(c.signal).then(data=>!c.signal.aborted&&setState({loading:false,data})).catch(()=>!c.signal.aborted&&setState({loading:false,data:null}));return()=>c.abort()},[]);
 const data=state.data, days=data?.days||[], max=Math.max(1,...days.filter(d=>!data?.since||d.date>=data.since).map(d=>d.views));
 const date=d=>new Intl.DateTimeFormat(lang,{month:"short",day:"numeric",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
 return <section className="card visit-card"><div className="line visit-head"><div><h2>{t("pageviews")}</h2><small>{t("lastSevenDays")}</small></div><span className="dash-icon"><ChartNoAxesColumn size={21}/></span></div>
 {state.loading?<p className="visit-empty" role="status">{t("visitsLoading")}</p>:!data?<p className="visit-empty" role="status">{t("visitsUnavailable")}</p>:<>
 <div className="visit-total"><strong>{num(data.today)}</strong><span>{t("viewsToday")}</span></div>
 <div className="visit-chart" role="list" aria-label={t("lastSevenDays")}>{days.map(d=>{
   const observed=!data.since||d.date>=data.since;
   return <div role="listitem" className="visit-day" key={d.date} title={d.date+": "+(observed?num(d.views):"—")}><b>{observed?num(d.views):"—"}</b><div className="visit-track"><i style={{height:observed?Math.max(3,100*d.views/max)+"%":"0%"}}/></div><span>{date(d.date)}</span></div>;
 })}</div>
 <p className="note visit-note">{t("visitsNote")}{data.since&&<> · {t("trackingSince")}: <bdi>{data.since}</bdi></>}</p></>}
 </section>;
}
export function Overview({allowed=[],open,openPage,navGroups=[],session}) {
  const {lang,t}=useContext(Locale), Arrow=lang==="en"?ChevronRight:ChevronLeft;
  const shortcuts=[
    allowed.includes("Pages")&&{label:"pageHome",icon:"Overview",action:()=>openPage("")},
    allowed.includes("CatalogProducts")&&{label:"navProducts",icon:"CatalogProducts",action:()=>open("CatalogProducts")},
    allowed.includes("Articles")&&{label:"navNews",icon:"Articles",action:()=>open("Articles")},
    allowed.includes("SEO")&&{label:"SEO",icon:"SEO",action:()=>open("SEO")},
    allowed.includes("Inquiries")&&{label:"Inquiries",icon:"Inquiries",action:()=>open("Inquiries")},
  ].filter(Boolean);
  return <div className="studio-overview">
    <section className="dash-welcome card"><div><p className="dash-eyebrow">MIVAN · STUDIO</p><h2>{t("welcomePanel")}</h2><p>{t("overviewSubtitle")}</p></div><img src="/media/mivan-crest.webp" width="76" height="76" alt=""/></section>
    {shortcuts.length>0&&<div className="dash-shortcuts">{shortcuts.map(x=><button type="button" className="card dash-shortcut" key={x.label} onClick={x.action}><span className="dash-icon"><Icon name={x.icon} size={21}/></span><strong>{t(x.label)}</strong><Arrow size={17}/></button>)}</div>}
    <div className="dash-layout">
    {navGroups.length>0&&<section className="card studio-directory">
      <div className="line"><h2>{t("pageDirectory")}</h2><span className="directory-caption">{t("quickAccess")}</span></div>
      <div className="directory-grid">{navGroups.map(g=><div key={g.id} className="directory-group">
        <div className="directory-head"><Icon name={g.icon} size={19}/><strong>{t(g.label)}</strong></div>
        <div className="directory-links">{g.items.map(item=><button type="button" key={item.module||item.path||"home"} onClick={()=>Object.hasOwn(item,"path")?openPage(item.path):open(item.module)}><span>{t(item.label)}</span><Arrow size={15}/></button>)}</div>
      </div>)}</div>
    </section>}
    {session?.access?.Analytics?.includes("read")&&<PageviewCard/>}
    </div>
  </div>;
}
