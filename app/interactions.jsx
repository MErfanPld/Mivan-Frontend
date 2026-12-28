"use client";
import SiteLink from "./SiteLink";
import { companyProfile, aboutPaths } from "./company-profile.js";
import { copy, taste } from "./editorial";
import { useEffect, useRef, useState } from "react";
import {
  more,
  brand,
  labels,
  choose,
  url,
  media,
  products,
  families,
  productURL,
  productImage,
} from "./data";
export function Language({ l, paths, footer = false, localLabels = labels }) {
  const ref = useRef(null);
  const languages = {en:"English",ar:"العربية",fr:"Français",ru:"Русский"};
  const languageLabel = choose(l,"Language","اللغة","Langue","Язык");
  useEffect(() => {
    const outside = (e) => {
      if (ref.current && !ref.current.contains(e.target))
        ref.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <details
      className="language"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          ref.current.open = false;
          ref.current.querySelector("summary").focus();
        }
      }}
    >
      <summary>
        {footer ? languageLabel + " · " + l.toUpperCase() : languages[l]}
        <i />
      </summary>
      <div className="language-options">
        {Object.entries(languages).filter(([lang])=>lang!==l).map(([lang,name])=>
          <SiteLink key={lang} className="nav-lang" href={url(lang,paths)} hrefLang={lang} lang={lang} dir="auto">{name}</SiteLink>)}
      </div>
    </details>
  );
}
export function Navigation({ l, paths, light, siteNav }) {
  const localLabels = siteNav?.labels || labels, localFamilies=siteNav?.families || families, localProducts=siteNav?.products || products;
  const L = localLabels[l],
    ref = useRef(null),
    opener = useRef(null),
    pendingFocus = useRef("");
  const [section, setSection] = useState(""),
    [group, setGroup] = useState(""),
    [opened, setOpened] = useState(false);
  const menu = siteNav?.menu;
  const sectionFor = (path) => path === "drinks" || path.startsWith("drinks/") ? "drinks" : aboutPaths.includes(path) ? "story" : ["production","quality","experience","articles","gallery"].includes(path) ? "discover" : path === "trade" || path.startsWith("trade/") || path === "catalogs" ? "trade" : path;
  const sections = menu ? [...new Set([...menu.map(link => sectionFor(link.path)), "story"])] : ["drinks", "story", "discover", "trade"];
  const allowed = (path) => !menu || menu.some(link => link.path === path);
  const titleOf=(path,fallback)=>menu?.find(link=>link.path===path)?.title?.[l] || fallback;
  const sectionTitle=(key)=>key==="story"?companyProfile.about[l]:key==="discover"?companyProfile.discover[l]:titleOf(key,L[key]);

  function close() {
    if (ref.current?.open) ref.current.close();
  }
  function change(s, g = "", restore = "") {
    pendingFocus.current = restore;
    setSection(s);
    setGroup(g);
  }
  useEffect(() => {
    if (!opened || !ref.current?.open) return;
    const panel = ref.current;
    panel.scrollTop = 0;
    const links = [...panel.querySelectorAll(".menu-levels a, .menu-levels button")];
    const target = links.find((el) => el.dataset.levelKey === pendingFocus.current);
    (target || links[0] || panel.querySelector(".close"))?.focus({ preventScroll: true });
    pendingFocus.current = "";
  }, [opened, section, group]);

  const [production, quality, gallery, catalogs] = more(l);
  const defaultLinks =
    section === "discover"
      ? [
          production,
          quality,
          ["experience", copy.experience[l]],
          ["articles", L.articles],
          gallery,
        ]
      : [
          ["trade", copy.overview[l]],
          ["trade/distribution", copy.distribution[l]],
          ["trade/export", copy.export[l]],
          quality,
          catalogs,
        ];
  const links = section === "story" ? aboutPaths.map(path=>[path,companyProfile.pages[path].title[l]]) : menu ? menu.filter(link=>sectionFor(link.path)===section).map(link=>[link.path,link.title[l]]) : defaultLinks;
  const mark = (dark, cls) => (
    <SiteLink className={cls} href={url(l)}>
      <img
        alt={siteNav?.brand?.[l] || brand[l]}
        src={siteNav?.logo || media(dark ? "mivan-crest.webp" : "mivan-crest-light.webp")}
        width="82"
        height="82"
      />
    </SiteLink>
  );
  const navLink = (k, title, key = k) => (
    <SiteLink key={key} href={url(l, k)} aria-current={paths === k ? "page" : undefined}>
      {title}
    </SiteLink>
  );
  return (
    <>
      <header id="top" className={"nav " + (light ? "on-light" : "")}>
        <button
          ref={opener}
          className="menu-open"
          onClick={() => {
            change("");
            ref.current.showModal();
            setOpened(true);
          }}
          aria-haspopup="dialog"
          aria-controls="public-navigation"
          aria-expanded={opened}
        >
          <i aria-hidden="true" />
          {L.menu}
        </button>
        {mark(light, "nav-mark")}
        <Language l={l} paths={paths} localLabels={localLabels} />
      </header>
      <dialog
        id="public-navigation"
        className="nav-panel refined-panel"
        ref={ref}
        aria-label={L.menu}
        onClose={() => {
          setOpened(false);
          opener.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          // A modal dialog receives clicks on its backdrop. Close only when the
          // click really lands outside the white panel, not on its whitespace.
          if (event.target !== ref.current) return;
          const bounds = ref.current.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          ) close();
        }}
      >
        <div className="nav-sheet" data-depth={group ? 2 : section ? 1 : 0}>
          <div className="panel-top">
            {section ? (
              <button
                className="previous"
                aria-label={choose(l, "Back", "رجوع", "Retour", "Назад")}
                onClick={() => group
                  ? change(section, "", group)
                  : change("", "", section)}
              >
                <i aria-hidden="true" />
              </button>
            ) : <span aria-hidden="true" />}
            {mark(true, "panel-mark")}
            <button className="close" onClick={close} aria-label={L.close} />
          </div>
          <nav className="menu-levels" aria-label={group ? localFamilies[group][l] : section ? sectionTitle(section) : L.menu}>
            {group ? (
              <div className="group-list active-level" key={group}>
                <strong>{localFamilies[group][l]}</strong>
                {allowed("drinks/" + group) && navLink("drinks/" + group, titleOf("drinks/" + group,choose(l, "View the range", "عرض المجموعة", "Voir la gamme", "Посмотреть ассортимент")))}
                {localProducts
                  .filter((p) => p.group === group && allowed("drinks/"+p.group+"/"+p.slug))
                  .map((p) => (
                    <SiteLink
                      key={p.slug}
                      href={productURL(l, p)}
                      aria-current={paths === "drinks/" + p.group + "/" + p.slug ? "page" : undefined}
                    >
                      {titleOf("drinks/"+p.group+"/"+p.slug,p.n[l])}
                    </SiteLink>
                  ))}
              </div>
            ) : section ? (
              <div className="sub-list active-level" key={section}>
                <strong>{sectionTitle(section)}</strong>
                {section === "drinks" ? (
                  <>
                    {allowed("drinks") && navLink("drinks",titleOf("drinks",L.all))}
                    {Object.keys(localFamilies).filter(k=>allowed("drinks/"+k) || localProducts.some(p=>p.group===k && allowed("drinks/"+k+"/"+p.slug))).map((k) => (
                      <button key={k} data-level-key={k} onClick={() => change(section, k)}>
                        {titleOf("drinks/"+k,localFamilies[k][l])}
                        <i aria-hidden="true" />
                      </button>
                    ))}
                  </>
                ) : (
                  links.map(([k, t]) => navLink(k, t))
                )}
              </div>
            ) : (
              <div className="main-list active-level" key="main">
                {sections.map((k) =>
                  !["drinks","story","discover","trade"].includes(k) ? navLink(k,titleOf(k,L[k] || k)) : (
                    <button key={k} data-level-key={k} onClick={() => change(k)}>
                      {sectionTitle(k)}
                      <i aria-hidden="true" />
                    </button>
                  ),
                )}
              </div>
            )}
          </nav>
          <img
            className="menu-media"
            src={media(
              section === "drinks"
                ? "mivan-citrus-editorial.webp"
                : section === "trade"
                  ? "film-trade.webp"
                  : "film-story.webp",
            )}
            alt=""
            loading="lazy"
          />
        </div>
      </dialog>
    </>
  );
}

export function Film({ l, src, poster, mobile, mobilePoster, eager = false }) {
  const v = useRef(null),
    root = useRef(null),
    visibility = useRef(false),
    userPause = useRef(false),
    manualPlay = useRef(false);
  const [playing, setPlaying] = useState(false),
    [ready, setReady] = useState(false),
    [progress, setProgress] = useState(0);

  function play(el, actual) {
    if (el.getAttribute("src") !== actual) {
      setReady(false);
      setProgress(0);
      el.src = actual;
    }
    el.play().catch(() => {
      setPlaying(false);
    });
  }

  useEffect(() => {
    const el = v.current,
      q = matchMedia("(prefers-reduced-motion: reduce)"),
      mq = matchMedia("(max-width:680px)");
    function sync() {
      const auto = !q.matches && !navigator.connection?.saveData;
      if (
        visibility.current &&
        !userPause.current &&
        !document.hidden &&
        (auto || manualPlay.current)
      ) {
        play(el, mobile && mq.matches ? mobile : src);
      } else {
        el.pause();
      }
    }
    const obs = new IntersectionObserver(
      (entries) => {
        visibility.current = entries[0].intersectionRatio >= 0.28;
        sync();
      },
      { threshold: 0.28 },
    );
    // Observe the section immediately; no need to wait for a lazy poster to
    // decode before determining whether the scene is visible.
    obs.observe(root.current);
    document.addEventListener("visibilitychange", sync);
    q.addEventListener("change", sync);
    mq.addEventListener("change", sync);
    navigator.connection?.addEventListener?.("change", sync);
    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", sync);
      q.removeEventListener("change", sync);
      mq.removeEventListener("change", sync);
      navigator.connection?.removeEventListener?.("change", sync);
    };
  }, [src, mobile]);

  const controlLabel = choose(
    l,
    playing ? "Pause video" : "Play video",
    playing ? "إيقاف الفيديو مؤقتًا" : "تشغيل الفيديو",
    playing ? "Mettre la vidéo en pause" : "Lire la vidéo",
    playing ? "Приостановить видео" : "Воспроизвести видео",
  );
  return (
    <div ref={root} className="scene-media">
      <picture>
        {mobilePoster && (
          <source media="(max-width:680px)" srcSet={mobilePoster} />
        )}
        {poster && <img
          src={poster}
          className="poster"
          alt=""
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
        />}
      </picture>
      <video
        className={ready ? "visible" : ""}
        ref={v}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setReady(true);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onError={() => {
          setReady(false);
          setPlaying(false);
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setProgress(Number.isFinite(el.duration) && el.duration
            ? Math.min(1, el.currentTime / el.duration)
            : 0);
        }}
      />
      <div className="scrim"></div>
      <button
        className="film-toggle"
        aria-label={controlLabel}
        title={controlLabel}
        type="button"
        onClick={() => {
          const el = v.current;
          if (el.paused) {
            userPause.current = false;
            manualPlay.current = true;
            play(el, mobile && matchMedia("(max-width:680px)").matches ? mobile : src);
          } else {
            userPause.current = true;
            manualPlay.current = false;
            el.pause();
          }
        }}
      >
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <circle className="film-track" cx="21" cy="21" r="18" />
          <circle
            className="film-progress"
            cx="21"
            cy="21"
            r="18"
            strokeDasharray="114"
            strokeDashoffset={114 * (1 - progress)}
          />
          {playing ? (
            <path d="M17 15v12M24 15v12" />
          ) : (
            <path className="play-fill" d="m18 14 10 7-10 7z" />
          )}
        </svg>
      </button>
    </div>
  );
}

export function ProductGallery({ p, l }) {
  const [detail, set] = useState(false);
  const pack = productImage(p),
    macro = p.details?.[1] || p.details?.[0] || (p.asset ? media("label-" + (p.asset === "original" ? "can" : p.asset) + ".webp") : pack);
  if(!pack)return null;
  if(!p.asset && !p.details?.length) return <div className="still-life"><img src={pack} alt={p.n[l]} /></div>;
  return (
    <button
      className={"gallery " + (detail ? "zoom" : "")}
      aria-pressed={detail}
      aria-label={choose(
        l,
        detail ? "View package" : "View close-up",
        detail ? "عرض العبوة" : "صورة مقرّبة",
        detail ? "Voir l’emballage" : "Voir de près",
        detail ? "Посмотреть упаковку" : "Посмотреть крупным планом",
      )}
      onClick={() => set(!detail)}
    >
      <img className="pack" src={pack} alt={p.n[l]} />
      <span className="collage">
        <span
          aria-hidden="true"
          className="detail-label"
          style={{ backgroundImage: "url(" + (p.details?.[1] || macro) + ")" }}
        />
        <span className={"detail-photo photo-" + p.asset}>
          <img
            src={p.details?.[2] || p.details?.[0] || (p.asset ? media(
              p.asset === "original"
                ? "film-story-mobile.webp"
                : p.asset === "vitavan"
                  ? "film-trade-mobile.webp"
                  : "mivan-citrus-editorial.webp",
            ) : pack)}
            alt=""
          />
        </span>
      </span>
    </button>
  );
}

export function FlavourFinder({ l, items = products }) {
  const [activeSlug, set] = useState(items[0]?.slug);
  const active=items.find(p=>p.slug===activeSlug) || items[0];
  if(!active) return null;
  return (
    <section id="flavours" className="finder">
      <div>
        <h2 className="eyebrow">{copy.experience[l]}</h2>
        {items.map((p) => (
          <button
            key={p.slug}
            aria-pressed={p === active}
            onClick={() => set(p.slug)}
          >
            {(p.taste || taste[p.asset] || p.sub)[l]}
          </button>
        ))}
      </div>
      <SiteLink
        key={active.slug}
        href={productURL(l, active)}
        style={{ "--tone": active.color }}
      >
        {productImage(active) && <img src={productImage(active)} alt={active.n[l]} />}
        <h3>{active.n[l]}</h3>
        <span className="text-link">{copy.discover[l]}</span>
      </SiteLink>
    </section>
  );
}
