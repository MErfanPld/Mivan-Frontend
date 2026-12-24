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
} from "lucide-react";
import { languages } from "./locale";
export const Locale = createContext(null);
export const icons = {
  Overview: LayoutDashboard,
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
export function Login({ enter, locked, error }) {
  const { t, lang } = useContext(Locale),
    Arrow = lang === "en" ? ArrowRight : ArrowLeft;
  return (
    <main className="login">
      <div className="loginImage">
        <img src="/media/film-collection-mobile.webp" alt="" />
      </div>
      <section>
        <Switch />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            enter(e.currentTarget.roleName.value);
          }}
        >
          <Brand />
          <h1>{t("welcome")}</h1>
          {locked ? (
            <p>{t("locked")}</p>
          ) : (
            <>
              <label>
                {t("role")}
                <select name="roleName">
                  {["Admin", "Editor", "Viewer"].map((v) => (
                    <option value={v} key={v}>
                      {t(v)}
                    </option>
                  ))}
                </select>
              </label>
              <button className="primary">
                {t("enter")}
                <Arrow />
              </button>
              <p className="note">
                <LockKeyhole />
                {t("demo")}
              </p>
            </>
          )}
          {error && <p role="alert">{t(error)}</p>}
        </form>
      </section>
    </main>
  );
}
export function Preview({ src, mini = false }) {
  if (!src || !/^\/(?!\/)|^data:(image|video|application\/pdf)/.test(src))
    return null;
  if (/\.mp4$|^data:video/.test(src))
    return mini ? <Video /> : <video controls preload="metadata" src={src} />;
  if (/\.pdf$|^data:application/.test(src))
    return mini ? (
      <FileText />
    ) : (
      <a download="document.pdf" href={src}>
        PDF ↓
      </a>
    );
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
        const data = JSON.parse(x.fields),
          label = lang === "ar" ? x.ar : x.en;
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
                  <Preview mini src={x.asset} />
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
              {isProduct ? t(data.group || "—") : <bdi>EN · AR</bdi>}
            </span>
            <span>
              <span className={"badge " + x.status}>
                {t(x.module === "Inquiries" ? "opened" : x.status)}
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
export function Overview({ rows, open, choose, write }) {
  const { lang, num, t } = useContext(Locale),
    Arrow = lang === "en" ? ChevronRight : ChevronLeft;
  const records = (k) => rows.filter((x) => x.module === k),
    published = (xs) => xs.filter((x) => x.status === "published").length;
  const [preview, setPreview] = useState(false);
  const content = rows.filter(
    (x) => !["Inquiries", "Users", "Roles", "Settings"].includes(x.module),
  );
  const live = published(content),
    draft = content.length - live;
  const metric = ["Products", "Pages", "Articles", "Media"];
  return (
    <>
      <div className="metrics">
        {metric.map((k) => (
          <button key={k} className="card metric" onClick={() => open(k)}>
            <span className={"tile " + k}>
              <Icon name={k} size={23} />
            </span>
            <span>
              {t(k)}
              <b>{num(records(k).length)}</b>
            </span>
            <Arrow className="edge" />
          </button>
        ))}
      </div>
      <div className="overview">
        <section className="card products">
          <div className="line">
            <h2>{t("productList")}</h2>
            <button className="link" onClick={() => open("Products")}>
              {t("seeAll")}
              <Arrow />
            </button>
          </div>
          <Table
            items={records("Products").slice(0, 5)}
            choose={choose}
            compact
            write={write}
          />
          {!records("Products").length && (
            <p className="empty">{t("nothing")}</p>
          )}
        </section>
        <div className="rail">
          <section className="filmCard">
            <img src="/media/film-story.webp" alt="" />
            <button
              className="playFilm"
              aria-label={t("preview")}
              onClick={() => setPreview(true)}
            >
              <Play size={16} fill="currentColor" />
            </button>
            <div>
              <h2>{t("films")}</h2>
              <button onClick={() => open("Videos")}>
                {t("manage")}
                <Arrow />
              </button>
            </div>
          </section>
          {preview && (
            <Modal title={t("films")} close={() => setPreview(false)}>
              <video
                controls
                autoPlay
                playsInline
                muted
                src="/media/film-story.mp4"
              />
            </Modal>
          )}
          <section className="card stats">
            <h2>{t("activity")}</h2>
            <div className="chart">
              <div
                className="ring"
                style={{
                  "--value": (live / (content.length || 1)) * 100 + "%",
                }}
              >
                <span>
                  <b>{num(content.length)}</b>
                  {t("total")}
                </span>
              </div>
              <div className="legend">
                {[
                  ["published", live],
                  ["draft", draft],
                ].map(([k, n]) => (
                  <div key={k}>
                    <i className={k} />
                    {t(k)}
                    <b>{num(n)}</b>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
      <section className="card library">
        <div className="line">
          <h2>{t("Media")}</h2>
          <button className="link" onClick={() => open("Media")}>
            {t("seeAll")}
            <Arrow />
          </button>
        </div>
        <div className="filmstrip">
          {records("Media")
            .filter((x) => x.asset)
            .slice(-6)
            .reverse()
            .map((x) => (
              <button
                key={x.id}
                aria-label={x[lang === "ar" ? "ar" : "en"]}
                title={x.en}
                onClick={() => choose(x)}
              >
                {/\.mp4$/.test(x.asset) ? (
                  <>
                    <img src={x.asset.replace(".mp4", ".webp")} alt={x.en} />
                    <Play size={20} fill="white" />
                  </>
                ) : (
                  <Preview mini src={x.asset} />
                )}
              </button>
            ))}
        </div>
      </section>
    </>
  );
}
