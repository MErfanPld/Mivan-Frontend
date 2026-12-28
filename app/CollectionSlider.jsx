"use client";
import SiteLink from "./SiteLink";
import { useEffect, useRef, useState } from "react";
import { choose, productImage, productURL } from "./data";

export function CollectionSlider({ l, items }) {
  const shelf = useRef(null);
  const rtl = l === "ar";
  const [edges, setEdges] = useState({ first: true, last: false });

  useEffect(() => {
    const element = shelf.current;
    if (!element) return;
    function sync() {
      const firstOffset = Math.abs(element.scrollLeft);
      const maximum = Math.max(0, element.scrollWidth - element.clientWidth);
      const next = {
        first: firstOffset <= 8,
        last: firstOffset >= maximum - 8,
      };
      setEdges((old) =>
        old.first === next.first && old.last === next.last ? old : next,
      );
    }
    const observer = new ResizeObserver(sync);
    observer.observe(element);
    element.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", sync);
    };
  }, [items.length]);

  function move(direction) {
    const element = shelf.current;
    const card = element?.querySelector(".shelf-card");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    const step = card.getBoundingClientRect().width + gap;
    element.scrollBy({
      left: direction * (rtl ? -1 : 1) * step,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <div className="collection-slider">
      <div className="collection-slider-controls">
        <button
          type="button"
          className="shelf-control shelf-prev"
          aria-label={choose(l, "Previous drinks", "المشروبات السابقة", "Boissons précédentes", "Предыдущие напитки")}
          disabled={edges.first}
          onClick={() => move(-1)}
        >
          <span aria-hidden="true" />
        </button>
        <button
          type="button"
          className="shelf-control shelf-next"
          aria-label={choose(l, "Next drinks", "المشروبات التالية", "Boissons suivantes", "Следующие напитки")}
          disabled={edges.last}
          onClick={() => move(1)}
        >
          <span aria-hidden="true" />
        </button>
      </div>
      <div
        className="collection-shelf"
        ref={shelf}
        role="region"
        aria-label={choose(l, "Mivan drinks collection", "مجموعة مشروبات ميوان", "Collection de boissons Mivan", "Коллекция напитков Mivan")}
        tabIndex={0}
      >
        {items.map((p) => (
          <SiteLink
            className="shelf-card"
            href={productURL(l, p)}
            key={p.slug}
            style={{ "--tone": p.color }}
          >
            <div className="shelf-picture">
              {productImage(p) && <img src={productImage(p)} alt={p.n[l]} loading="lazy" />}
            </div>
            <h3>{p.n[l]}</h3>
            <p>{p.sub[l]}</p>
            <span className="text-link">
              {choose(l, "Discover", "اكتشف", "Découvrir", "Узнать больше")}
            </span>
          </SiteLink>
        ))}
      </div>
    </div>
  );
}
