"use client";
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
} from "./data";
export function Language({ l, paths, footer = false }) {
  const ref = useRef(null),
    other = l === "en" ? "ar" : "en";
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
        {footer
          ? choose(l, "Language · EN", "اللغة · ع")
          : choose(l, "English", "العربية")}
        <i />
      </summary>
      <a
        className="nav-lang"
        href={url(other, paths)}
        hrefLang={other}
        lang={other}
        dir="auto"
      >
        {labels[l].language}
      </a>
    </details>
  );
}
export function Navigation({ l, paths, light }) {
  const L = labels[l],
    ref = useRef(null),
    opener = useRef(null);
  const [section, setSection] = useState(""),
    [group, setGroup] = useState("");
  const sections = ["drinks", "story", "trade", "contact"];
  function close() {
    ref.current.close();
    opener.current.focus();
  }
  function change(s, g = "") {
    setSection(s);
    setGroup(g);
    requestAnimationFrame(() => {
      const panel = ref.current;
      if (!panel?.open) return;
      panel.scrollTop = 0;
      panel
        .querySelector(
          g ? ".group-list a" : s ? ".sub-list a" : ".main-list button",
        )
        ?.focus({ preventScroll: true });
    });
  }
  const [production, quality, gallery, catalogs] = more(l);
  const links =
    section === "story"
      ? [
          ["story", L.story],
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
          ["contact", L.contact],
        ];
  const mark = (dark, cls) => (
    <a className={cls} href={url(l)}>
      <img
        alt={brand[l]}
        src={media(dark ? "mivan-crest.webp" : "mivan-crest-light.webp")}
        width="82"
        height="82"
      />
    </a>
  );
  return (
    <>
      <header id="top" className={"nav " + (light ? "on-light" : "")}>
        <button
          ref={opener}
          className="menu-open"
          onClick={() => {
            setSection("");
            setGroup("");
            ref.current.showModal();
          }}
          aria-haspopup="dialog"
        >
          <i />
          {L.menu}
        </button>
        {mark(light, "nav-mark")}
        <Language l={l} paths={paths} />
      </header>
      <dialog
        className="nav-panel"
        ref={ref}
        aria-label={L.menu}
        onClose={() => opener.current?.focus()}
      >
        <div className="nav-sheet" data-depth={group ? 2 : section ? 1 : 0}>
          <button className="close" onClick={close} aria-label={L.close} />
          {section && (
            <button
              className="previous"
              aria-label={choose(l, "Back", "رجوع")}
              onClick={() => change(group ? section : "")}
            >
              <i />
            </button>
          )}
          {mark(true, "panel-mark")}
          <nav className="menu-levels" aria-label={L.menu}>
            <div className="main-list">
              {sections.map((k) =>
                ["articles", "contact"].includes(k) ? (
                  <a key={k} href={url(l, k)}>
                    {L[k]}
                  </a>
                ) : (
                  <button
                    key={k}
                    onClick={() => change(section === k ? "" : k)}
                    aria-expanded={section === k}
                  >
                    {L[k]}
                    <i />
                  </button>
                ),
              )}
            </div>
            {section && (
              <div className="sub-list" key={section}>
                <strong>{L[section]}</strong>
                {section === "drinks" ? (
                  <>
                    <a href={url(l, "drinks")}>{L.all}</a>
                    {Object.keys(families).map((k) => (
                      <button
                        key={k}
                        onClick={() => change(section, group === k ? "" : k)}
                        aria-expanded={group === k}
                      >
                        {families[k][l]}
                        <i />
                      </button>
                    ))}
                  </>
                ) : (
                  links.map(([k, t]) => (
                    <a key={k} href={url(l, k)}>
                      {t}
                    </a>
                  ))
                )}
              </div>
            )}
            {group && (
              <div className="group-list" key={group}>
                <a href={url(l, "drinks/" + group)}>{families[group][l]}</a>
                {products
                  .filter((p) => p.group === group)
                  .map((p) => (
                    <a key={p.slug} href={productURL(l, p)}>
                      {p.n[l]}
                    </a>
                  ))}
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
    userPause = useRef(false);
  const [playing, setPlaying] = useState(false),
    [available, setAvailable] = useState(false),
    [ready, setReady] = useState(false),
    [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = v.current,
      q = matchMedia("(prefers-reduced-motion: reduce)"),
      mq = matchMedia("(max-width:680px)");
    function sync() {
      const can = !q.matches && !navigator.connection?.saveData;
      setAvailable(can);
      if (!can) {
        el.pause();
        setReady(false);
        return;
      }
      if (visibility.current && !userPause.current && !document.hidden) {
        const actual = mobile && mq.matches ? mobile : src;
        if (el.getAttribute("src") !== actual) {
          setReady(false);
          el.src = actual;
        }
        el.play().catch(() => {});
      } else el.pause();
    }
    const obs = new IntersectionObserver(
      (x) => {
        visibility.current = x[0].intersectionRatio >= 0.28;
        sync();
      },
      { threshold: 0.28 },
    );
    const target = root.current;
    let cancelled = false;
    target
      .querySelector("img")
      .decode()
      .catch(() => {})
      .then(() => {
        if (!cancelled) obs.observe(target);
      });
    document.addEventListener("visibilitychange", sync);
    q.addEventListener("change", sync);
    mq.addEventListener("change", sync);
    return () => {
      cancelled = true;
      obs.disconnect();
      document.removeEventListener("visibilitychange", sync);
      q.removeEventListener("change", sync);
      mq.removeEventListener("change", sync);
    };
  }, [src, mobile]);
  return (
    <div ref={root} className="scene-media">
      <picture>
        {mobilePoster && (
          <source media="(max-width:680px)" srcSet={mobilePoster} />
        )}
        <img
          src={poster}
          className="poster"
          alt=""
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
        />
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
        onError={() => setReady(false)}
        onTimeUpdate={(e) =>
          setProgress(
            e.currentTarget.currentTime / (e.currentTarget.duration || 1),
          )
        }
      />
      <div className="scrim"></div>
      {available && (
        <button
          className="film-toggle"
          aria-label={choose(
            l,
            playing ? "Pause video" : "Play video",
            playing ? "إيقاف الفيديو مؤقتًا" : "تشغيل الفيديو",
          )}
          type="button"
          onClick={() => {
            const el = v.current;
            if (el.paused) {
              userPause.current = false;
              const actual =
                mobile && matchMedia("(max-width:680px)").matches
                  ? mobile
                  : src;
              if (!el.getAttribute("src")) el.src = actual;
              el.play().catch(() => {});
            } else {
              userPause.current = true;
              el.pause();
            }
          }}
        >
          <svg viewBox="0 0 42 42" aria-hidden="true">
            <circle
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
      )}
    </div>
  );
}
export function ProductGallery({ p, l }) {
  const [detail, set] = useState(false);
  const pack = media("cut-" + p.asset + ".webp"),
    macro = media(
      "label-" + (p.asset === "original" ? "can" : p.asset) + ".webp",
    );
  return (
    <button
      className={"gallery " + (detail ? "zoom" : "")}
      aria-pressed={detail}
      aria-label={choose(
        l,
        detail ? "View package" : "View close-up",
        detail ? "عرض العبوة" : "صورة مقرّبة",
      )}
      onClick={() => set(!detail)}
    >
      <img className="pack" src={pack} alt={p.n[l]} />
      <span className="collage">
        <span
          aria-hidden="true"
          className="detail-label"
          style={{ backgroundImage: "url(" + macro + ")" }}
        />
        <span className={"detail-photo photo-" + p.asset}>
          <img
            src={media(
              p.asset === "original"
                ? "film-story-mobile.webp"
                : p.asset === "vitavan"
                  ? "film-trade-mobile.webp"
                  : "mivan-citrus-editorial.webp",
            )}
            alt=""
          />
        </span>
      </span>
    </button>
  );
}

export function FlavourFinder({ l }) {
  const [active, set] = useState(products[0]);
  return (
    <section id="flavours" className="finder">
      <div>
        <h2 className="eyebrow">{copy.experience[l]}</h2>
        {products.map((p) => (
          <button
            key={p.slug}
            aria-pressed={p === active}
            onClick={() => set(p)}
          >
            {taste[p.asset][l]}
          </button>
        ))}
      </div>
      <a
        key={active.slug}
        href={productURL(l, active)}
        style={{ "--tone": active.color }}
      >
        <img src={media("cut-" + active.asset + ".webp")} alt={active.n[l]} />
        <h3>{active.n[l]}</h3>
        <span className="text-link">{copy.discover[l]}</span>
      </a>
    </section>
  );
}
