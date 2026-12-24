"use client";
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
export function Navigation({ l, paths, light }) {
  const L = labels[l],
    ref = useRef(null),
    opener = useRef(null);
  const [selection, set] = useState("drinks"),
    other = l === "en" ? "ar" : "en";
  const links = [
    ["drinks", L.drinks],
    ["story", L.story],
    ["articles", L.articles],
    ["trade", L.trade],
    ["contact", L.contact],
  ];
  function close() {
    ref.current?.close();
    opener.current?.focus();
  }
  return (
    <>
      <header className={"nav " + (light ? "on-light" : "")}>
        <button
          ref={opener}
          className="menu-open"
          onClick={() => ref.current.showModal()}
          aria-haspopup="dialog"
        >
          <i aria-hidden="true" />
          {L.menu}
        </button>
        <a className="nav-mark" href={url(l)}>
          <img
            alt={brand[l]}
            src={media(light ? "mivan-crest.webp" : "mivan-crest-light.webp")}
            width="69"
            height="69"
          />
        </a>
        <a
          href={url(other, paths)}
          hrefLang={other}
          lang={other}
          dir="auto"
          className="nav-lang"
        >
          {L.language}
        </a>
      </header>
      <dialog
        ref={ref}
        className="nav-panel"
        aria-label={L.menu}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
      >
        <div className="nav-sheet">
          <button
            className="close"
            type="button"
            onClick={close}
            aria-label={L.close}
          >
            ×
          </button>
          <nav className="main-list" aria-label={L.menu}>
            {links.map(([k, v]) =>
              ["drinks", "story", "trade"].includes(k) ? (
                <button
                  key={k}
                  type="button"
                  className={selection === k ? "active" : ""}
                  onClick={() => set(k)}
                  aria-expanded={selection === k}
                >
                  {v}
                </button>
              ) : (
                <a key={k} href={url(l, k)}>
                  {v}
                </a>
              ),
            )}
          </nav>
          <div className="sub-list" key={selection}>
            {selection === "story" ? (
              <>
                <a href={url(l, "story")}>{L.story}</a>
                {more(l).map(([r, t]) => (
                  <a key={r} href={url(l, r)}>
                    {t}
                  </a>
                ))}
              </>
            ) : selection === "trade" ? (
              <>
                <a href={url(l, "trade")}>{L.trade}</a>
                <a href={url(l, "catalogs")}>{more(l)[3][1]}</a>
                <a href={url(l, "production")}>
                  {choose(l, "Production", "الإنتاج")}
                </a>
                <a href={url(l, "contact")}>{L.contact}</a>
              </>
            ) : (
              <>
                <a href={url(l, "drinks")}>{L.all}</a>
                {Object.keys(families).map((k) => (
                  <div key={k} className="nav-group">
                    <a href={url(l, "drinks/" + k)}>{families[k][l]}</a>
                    {products
                      .filter((p) => p.group === k)
                      .map((p) => (
                        <a key={p.slug} href={productURL(l, p)}>
                          {p.n[l]}
                        </a>
                      ))}
                  </div>
                ))}
              </>
            )}
          </div>
          <img
            className="menu-media"
            loading="lazy"
            src={media(
              selection === "trade"
                ? "mivan-original-editorial.webp"
                : "mivan-citrus-editorial.webp",
            )}
            alt=""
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
  const [active, set] = useState(0);
  const views = [
    media("cut-" + p.asset + ".webp"),
    media(
      p.asset === "original"
        ? "mivan-original-editorial.webp"
        : "cut-" + p.asset + ".webp",
    ),
  ];
  return (
    <div className="gallery" style={{ "--tone": p.color }}>
      <div
        className={
          "gallery-visual " +
          (active
            ? p.asset === "original"
              ? "editorial-visual"
              : "macro-visual"
            : "")
        }
      >
        <img
          className="gallery-img"
          src={views[active]}
          alt={p.n[l]}
          width="490"
          height="630"
        />
      </div>
      <div className="thumbs">
        {views.map((v, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={i === active}
            aria-label={choose(
              l,
              i ? "View close-up" : "View package",
              i ? "صورة مقرّبة" : "صورة العبوة",
            )}
            onClick={() => set(i)}
          >
            <img src={v} width="50" height="50" alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}
