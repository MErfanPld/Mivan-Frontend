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
    opener = useRef(null),
    pendingFocus = useRef("");
  const [section, setSection] = useState(""),
    [group, setGroup] = useState(""),
    [opened, setOpened] = useState(false);
  const sections = ["drinks", "story", "trade", "contact"];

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
  const navLink = (k, title, key = k) => (
    <a key={key} href={url(l, k)} aria-current={paths === k ? "page" : undefined}>
      {title}
    </a>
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
        <Language l={l} paths={paths} />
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
                aria-label={choose(l, "Back", "رجوع")}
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
          <nav className="menu-levels" aria-label={group ? families[group][l] : section ? L[section] : L.menu}>
            {group ? (
              <div className="group-list active-level" key={group}>
                <strong>{families[group][l]}</strong>
                {navLink("drinks/" + group, choose(l, "View the range", "عرض المجموعة"))}
                {products
                  .filter((p) => p.group === group)
                  .map((p) => (
                    <a
                      key={p.slug}
                      href={productURL(l, p)}
                      aria-current={paths === "drinks/" + p.group + "/" + p.slug ? "page" : undefined}
                    >
                      {p.n[l]}
                    </a>
                  ))}
              </div>
            ) : section ? (
              <div className="sub-list active-level" key={section}>
                <strong>{L[section]}</strong>
                {section === "drinks" ? (
                  <>
                    {navLink("drinks", L.all)}
                    {Object.keys(families).map((k) => (
                      <button key={k} data-level-key={k} onClick={() => change(section, k)}>
                        {families[k][l]}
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
                  k === "contact" ? navLink(k, L[k]) : (
                    <button key={k} data-level-key={k} onClick={() => change(k)}>
                      {L[k]}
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
  );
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
