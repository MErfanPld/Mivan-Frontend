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
  ArrowUpRight,
} from "lucide-react";
import { languages } from "./locale";
import { CONTENT_LANGUAGES, translationCoverage } from "./translations";
import { editorialModule } from "../api";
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
        <Switch />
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
  const { t, lang } = useContext(Locale),
    isProduct = items[0]?.module === "Products",
    Action = write ? PenLine : Eye;
  return (
    <div className="table">
      <div className="tableRow headings">
        <span>{t(isProduct ? "product" : "title")}</span>
        <span>{t(isProduct ? "group" : "languages")}</span>
        <span>{t("status")}</span>
        <span>{t("actions")}</span>
      </div>
      {items.map((x) => {
        let data = {};
        try { data = JSON.parse(x.fields); } catch {}
        const label = lang === "ar" ? x.ar : x.en;
        return (
          <button
            key={x.id}
            className="tableRow entry"
            onClick={() => choose(x)}
          >
            <span className="identity">
              <span
                className={"thumb " + (isProduct ? "bottle" : "")}
                style={{
                  backgroundColor: isProduct ? data.color + "40" : undefined,
                }}
              >
                {x.asset ? (
                  <Preview mini src={x.asset} mime={data.mime} module={x.module} />
                ) : (
                  <Icon name={x.module} />
                )}
              </span>
              <span className="truncate">
                <strong dir="auto">{label}</strong>
                {!compact && (
                  <small dir="auto">{lang === "ar" ? x.en : x.ar}</small>
                )}
              </span>
            </span>
            <span className="secondary">
              {isProduct ? t(data.group || "—") : !editorialModule(x.module) ? <bdi>—</bdi> : <span className="language-badges" dir="ltr">
                {CONTENT_LANGUAGES.map(l=>{const c=translationCoverage(x)[l];return <bdi key={l} className={c.filled===c.total?"complete":"incomplete"} title={t(l)+": "+c.filled+"/"+c.total}>{l.toUpperCase()}</bdi>})}
              </span>}
            </span>
            <span>
              <span className={"badge " + x.status}>
                {t(x.module === "Users" ? (data.active ? "active" : "inactive") : x.module === "Roles" ? "active" : x.status)}
              </span>
            </span>
            <span className="action" aria-label={t(write ? "edit" : "view")}>
              <Action size={16} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
export function Overview({rows,counts={},statusCounts={},allowed=[],open,openPage,choose,canWrite,navGroups=[]}) {
  const {lang,num,t}=useContext(Locale);
  const Arrow=lang==="en"?ChevronRight:ChevronLeft;
  const live=statusCounts.published||0,draft=statusCounts.draft||0;
  const metric=["Pages","CatalogProducts","Articles","Inquiries"].filter(k=>allowed.includes(k));
  const groups=navGroups.filter(g=>["home","about","products","manufacturing","news","morePages"].includes(g.id));
  const primaryGroups=groups.map(g=>({...g,items:g.id==="products"?g.items.filter(i=>i.module==="CatalogProducts"):g.items}));
  const latest=[...rows].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).slice(0,5);
  return <div className="studio-overview">
    <div className="metrics">
      {metric.map(k=><button key={k} className="card metric" onClick={()=>open(k)}>
        <span className={"tile "+k}><Icon name={k} size={22}/></span>
        <span>{t(k==="CatalogProducts"?"navProducts":k==="Pages"?"navAllPages":k)}<b>{Number.isInteger(counts[k])?num(counts[k]):"—"}</b></span><Arrow className="edge"/>
      </button>)}
    </div>
    {primaryGroups.length>0&&<section className="card studio-directory">
      <div className="line"><h2>{t("pageDirectory")}</h2><span className="directory-caption">{t("quickAccess")}</span></div>
      <div className="directory-grid">{primaryGroups.map(g=><div key={g.id} className="directory-group">
        <div className="directory-head"><Icon name={g.icon} size={19}/><strong>{t(g.label)}</strong></div>
        <div className="directory-links">{g.items.map(item=><button type="button" key={item.module||item.path||"home"} onClick={()=>Object.hasOwn(item,"path")?openPage(item.path):open(item.module)}>
          <span>{t(item.label)}</span><Arrow size={15}/>
        </button>)}</div>
      </div>)}</div>
    </section>}
    {Number.isInteger(counts.Pages)&&allowed.includes("Pages")&&<div className="card status-strip"><strong>{t("activity")}</strong>
      <div><i className="published-dot"/>{t("published")}<b>{num(live)}</b></div><div><i className="draft-dot"/>{t("draft")}<b>{num(draft)}</b></div>
    </div>}
    {latest.length>0&&<section className="card recent-card">
      <div className="line"><h2>{t("recentContent")}</h2></div>
      <div>{latest.map(item=><button key={item.id} className="recent-row" onClick={()=>choose(item)}>
        <span className="recent-icon"><Icon name={item.module}/></span><span className="recent-label"><strong dir="auto">{item[lang==="ar"?"ar":"en"]}</strong><small>{t(item.module)}</small></span>
        <span className={"badge "+item.status}>{t(item.status)}</span><span aria-label={t(canWrite(item.module)?"edit":"view")}><ArrowUpRight size={17}/></span>
      </button>)}</div>
    </section>}
  </div>;
}
