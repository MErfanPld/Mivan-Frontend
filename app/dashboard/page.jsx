"use client";
import { useState, useEffect, useRef } from "react";
import {
  Menu,
  Search,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ExternalLink,
  ArrowRight,
  ArrowLeft,
  Check,
  Trash2,
  UploadCloud,
  X,
  Info,
} from "lucide-react";
import { api, groups } from "../api";
import {
  Locale,
  Login,
  Brand,
  Switch,
  Icon,
  Overview,
  Table,
  Modal,
  Preview,
} from "./ui";
import { translator } from "./locale";
import { templates } from "./templates";
import Properties from "./Properties";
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
const matches = (x, q) =>
  normalize(x.en + " " + x.ar + " " + x.fields).includes(normalize(q));
export default function Studio() {
  const [lang, setLang] = useState("fa"),
    [role, login] = useState(""),
    [rows, load] = useState([]),
    [section, select] = useState("Overview"),
    [q, search] = useState(""),
    [status, filter] = useState(""),
    [page, go] = useState(0),
    [sort, order] = useState("recent"),
    [row, edit] = useState(null),
    [error, warn] = useState(""),
    [modal, show] = useState(""),
    [drawer, toggle] = useState(false),
    [expanded, expand] = useState(""),
    [query, find] = useState(""),
    [notice, notify] = useState(""),
    [dirty, mark] = useState(false),
    [busy, wait] = useState(false);
  const t = translator(lang),
    num = (n) => new Intl.NumberFormat(lang).format(n),
    Back = lang === "en" ? ArrowLeft : ArrowRight,
    Prev = lang === "en" ? ChevronLeft : ChevronRight,
    Next = lang === "en" ? ChevronRight : ChevronLeft;
  const allowed = groups.filter(
      (g) =>
        role === "Admin" ||
        !["Users", "Roles", "Settings", "Inquiries"].includes(g),
    ),
    visible = rows.filter((x) => allowed.includes(x.module)),
    write = role !== "Viewer",
    home = section === "Overview",
    side = useRef(null);
  function language(l) {
    setLang(l);
    document.documentElement.dir = l === "en" ? "ltr" : "rtl";
    document.documentElement.lang = l;
    try {
      localStorage.setItem("mivan.admin.language", l);
    } catch {}
  }
  useEffect(() => {
    try {
      const l = localStorage.getItem("mivan.admin.language");
      if (["fa", "ar", "en"].includes(l)) language(l);
    } catch {}
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => notify(""), 3200);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    if (!role) return;
    function keys(e) {
      if (e.key === "Escape") {
        toggle(false);
        show("");
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle(false);
        find("");
        show("search");
      }
    }
    function leaving(e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("beforeunload", leaving);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("beforeunload", leaving);
    };
  }, [role, dirty]);
  useEffect(() => {
    if (drawer) side.current?.querySelector("button")?.focus();
  }, [drawer]);
  async function refresh() {
    load(await api.list());
  }
  async function enter(r) {
    try {
      await refresh();
      login(r);
      warn("");
    } catch {
      warn("storage");
    }
  }
  function open(g, item = null, force = false) {
    if (!force && dirty && !confirm(t("discard"))) return false;
    select(g);
    search("");
    filter("");
    go(0);
    order("recent");
    edit(item);
    mark(false);
    warn("");
    show("");
    toggle(false);
    expand(Object.keys(clusters).find((k) => clusters[k].includes(g)) || "");
    window.scrollTo(0, 0);
    return true;
  }
  function choose(item) {
    open(item.module, item);
  }
  function create(g) {
    open(g, {
      module: g,
      id: "",
      en: "",
      ar: "",
      fields: JSON.stringify(templates[g] || {}, null, 2),
      asset: "",
      status: "draft",
    });
  }
  function update(k, v) {
    mark(true);
    warn("");
    edit((x) => ({ ...x, [k]: v }));
  }
  async function commit(remove = false) {
    if (!write || busy) return;
    if (!remove) {
      try {
        const f = JSON.parse(row.fields);
        if (
          !f ||
          Array.isArray(f) ||
          typeof f !== "object" ||
          !row.en.trim() ||
          !row.ar.trim()
        )
          return warn("invalid");
      } catch {
        return warn("invalid");
      }
      if (
        row.asset &&
        !/^\/(?!\/)|^data:(image|video|application\/pdf)/.test(row.asset)
      )
        return warn("invalidFile");
    }
    wait(true);
    try {
      if (remove) await api.remove(row.id);
      else await api.save(row);
      await refresh();
      open(section, null, true);
      notify(remove ? "deleted" : "saved");
    } catch {
      show("");
      warn("storage");
    } finally {
      wait(false);
    }
  }
  const hits = visible.filter(
    (x) =>
      x.module === section && (!status || x.status === status) && matches(x, q),
  );
  const field = lang === "ar" ? "ar" : "en";
  if (sort !== "recent")
    hits.sort(
      (a, b) =>
        a[field].localeCompare(b[field], lang) *
        (sort === "ascending" ? 1 : -1),
    );
  const pages = Math.max(1, Math.ceil(hits.length / 8));
  function navItem(g, nested = false) {
    const kids = !nested && clusters[g],
      active = kids ? kids.includes(section) : section === g;
    return (
      <div key={g} className={nested ? "child" : ""}>
        <button
          data-section={g}
          className={active ? "active" : ""}
          aria-current={section === g ? "page" : undefined}
          aria-expanded={kids ? expanded === g : undefined}
          onClick={() => {
            if (kids) {
              expand(expanded === g ? "" : g);
            } else open(g);
          }}
        >
          <Icon name={g} />
          {t(g)}
          {kids && <ChevronDown className="caret" size={15} />}{" "}
          {g === "Inquiries" && visible.some((x) => x.module === g) && (
            <b>{num(visible.filter((x) => x.module === g).length)}</b>
          )}
        </button>
        {kids && expanded === g && (
          <div className="sub">{kids.map((k) => navItem(k, true))}</div>
        )}
      </div>
    );
  }
  const langState = { lang, setLang: language, t, num };
  const locked = process.env.NODE_ENV !== "development";
  if (!role || locked)
    return (
      <Locale.Provider value={langState}>
        <Login enter={enter} locked={locked} error={error} />
      </Locale.Provider>
    );
  return (
    <Locale.Provider value={langState}>
      <div className={"shell " + (drawer ? "expanded" : "")}>
        {drawer && (
          <button
            className="veil"
            aria-label={t("close")}
            onClick={() => toggle(false)}
          />
        )}
        <aside ref={side}>
          <div className="mast">
            <Brand />
            <button
              className="icon mobile"
              aria-label={t("close")}
              onClick={() => toggle(false)}
            >
              <X />
            </button>
          </div>
          <nav aria-label={t("menu")}>
            {navItem("Overview")}
            {navigation.map(([heading, items]) => (
              <div key={heading}>
                <h3>{t(heading)}</h3>
                {items
                  .filter((k) => allowed.includes(k) && !subitems.includes(k))
                  .map((k) => navItem(k))}
              </div>
            ))}
          </nav>
          <div className="account">
            <div className="avatar">{role[0]}</div>
            <div>
              <strong>{t(role)}</strong>
              <small>{t("local")}</small>
            </div>
            <button
              className="icon"
              aria-label={t("signout")}
              title={t("signout")}
              onClick={() => {
                if (open("Overview")) {
                  login("");
                  load([]);
                }
              }}
            >
              <LogOut />
            </button>
          </div>
        </aside>
        <div className="workspace">
          <header>
            <button
              className="mobile icon"
              aria-label={t("menu")}
              onClick={() => toggle(true)}
            >
              <Menu />
            </button>
            <button
              className="mobileMark"
              onClick={() => open("Overview")}
              aria-label={t("Overview")}
            >
              <img alt="" src="/media/mivan-crest.webp" />
            </button>
            <button
              className="searchbox"
              aria-label={t("quick")}
              onClick={() => {
                find("");
                show("search");
              }}
            >
              <Search />
              <span>{t("quick")}</span>
              <kbd dir="ltr">Ctrl K</kbd>
            </button>
            <div className="tools">
              <a
                className="website"
                target="_blank"
                rel="noreferrer"
                aria-label={t("site")}
                href={lang === "ar" ? "/ar/" : "/en/"}
              >
                <ExternalLink />
                <span>{t("site")}</span>
              </a>
              <Switch />
              <button
                aria-label={t("local")}
                className="icon help"
                onClick={() => show("info")}
              >
                <Info />
              </button>
            </div>
          </header>
          <main>
            <div className="pageTitle">
              <div>
                {row && (
                  <button className="link" onClick={() => open(section)}>
                    <Back />
                    {t(section)}
                  </button>
                )}
                <h1>
                  {row
                    ? t(row.id ? (write ? "edit" : "view") : "new") +
                      " · " +
                      t(section)
                    : t(home ? "dashboard" : section)}
                </h1>
              </div>
              {write && !row && (
                <button
                  className="primary create"
                  onClick={() => (home ? show("add") : create(section))}
                >
                  <Plus />
                  {t(
                    home
                      ? "create"
                      : section === "Products"
                        ? "addProduct"
                        : "new",
                  )}
                </button>
              )}
            </div>
            {home ? (
              <Overview {...{ rows: visible, open, choose, write }} />
            ) : row ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commit();
                }}
              >
                <fieldset disabled={!write || busy} className="editor">
                  <div>
                    <section className="card block">
                      <h2>{t("translations")}</h2>
                      {["en", "ar"].map((k) => (
                        <label key={k}>
                          {t(section === "Media" ? "alt" : "content")} · {t(k)}
                          <textarea
                            required
                            name={k}
                            lang={k}
                            dir={k === "ar" ? "rtl" : "ltr"}
                            value={row[k]}
                            onChange={(e) => update(k, e.target.value)}
                          />
                        </label>
                      ))}
                    </section>
                    <section className="card block">
                      <Properties
                        text={row.fields}
                        onChange={(text) => update("fields", text)}
                      />
                    </section>
                  </div>
                  <div>
                    <section className="card block">
                      <h2>{t("status")}</h2>
                      <select
                        aria-label={t("status")}
                        value={row.status}
                        onChange={(e) => update("status", e.target.value)}
                      >
                        {["draft", "published"].map((s) => (
                          <option key={s} value={s}>
                            {t(s)}
                          </option>
                        ))}
                      </select>
                      {write && (
                        <>
                          <button className="primary save">
                            <Check />
                            {t("save")}
                          </button>
                          {row.id && (
                            <button
                              className="danger"
                              type="button"
                              onClick={() => show("delete")}
                            >
                              <Trash2 />
                              {t("remove")}
                            </button>
                          )}
                        </>
                      )}
                      <p className="note">{t("demo")}</p>
                      {error && <p role="alert">{t(error)}</p>}
                    </section>
                    <section className="card block media">
                      <h2>{t("Media")}</h2>
                      <Preview src={row.asset} />
                      <label>
                        {t("asset")}
                        <input
                          dir="ltr"
                          value={row.asset.startsWith("data:") ? "" : row.asset}
                          placeholder="/media/"
                          onChange={(e) => update("asset", e.target.value)}
                        />
                      </label>
                      {write && (
                        <>
                          <label className="drop">
                            <UploadCloud />
                            {row.asset.startsWith("data:")
                              ? t("uploaded")
                              : t("upload")}
                            <small>{t("uploadHint")}</small>
                            <input
                              type="file"
                              accept="image/*,video/mp4,application/pdf"
                              onChange={(e) => {
                                const f = e.target.files[0];
                                if (!f) return;
                                if (
                                  f.size > 1500000 ||
                                  !/^image\/|^video\/mp4$|^application\/pdf$/.test(
                                    f.type,
                                  )
                                )
                                  return warn("invalidFile");
                                const reader = new FileReader();
                                reader.onload = () =>
                                  update("asset", reader.result);
                                reader.readAsDataURL(f);
                              }}
                            />
                          </label>
                          {row.asset && (
                            <button
                              className="link"
                              type="button"
                              onClick={() => update("asset", "")}
                            >
                              {t("removeItem")}
                            </button>
                          )}
                        </>
                      )}
                    </section>
                  </div>
                </fieldset>
              </form>
            ) : (
              <section className="card records">
                <div className="filters">
                  <label>
                    <Search />
                    <input
                      type="search"
                      aria-label={t("search")}
                      placeholder={t("search")}
                      value={q}
                      onChange={(e) => {
                        search(e.target.value);
                        go(0);
                      }}
                    />
                  </label>
                  <select
                    aria-label={t("status")}
                    value={status}
                    onChange={(e) => {
                      filter(e.target.value);
                      go(0);
                    }}
                  >
                    {["", "draft", "published"].map((s) => (
                      <option key={s} value={s}>
                        {t(s || "all")}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={t("sort")}
                    value={sort}
                    onChange={(e) => {
                      order(e.target.value);
                      go(0);
                    }}
                  >
                    {["recent", "ascending", "descending"].map((s) => (
                      <option key={s} value={s}>
                        {t(s)}
                      </option>
                    ))}
                  </select>
                </div>
                {hits.length ? (
                  <Table
                    items={hits.slice(page * 8, page * 8 + 8)}
                    {...{ choose, write }}
                  />
                ) : (
                  <div className="empty">
                    <Icon name={section} size={36} />
                    <p>{t(q || status ? "empty" : "nothing")}</p>
                    {(q || status) && (
                      <button className="link" onClick={() => open(section)}>
                        {t("clear")}
                      </button>
                    )}
                  </div>
                )}
                <div className="pagination">
                  <span>
                    {num(hits.length)} {t("count")}
                  </span>
                  <button
                    aria-label={t("prev")}
                    disabled={!page}
                    onClick={() => go(page - 1)}
                    className="icon"
                  >
                    <Prev />
                  </button>
                  <b>
                    {num(page + 1)} / {num(pages)}
                  </b>
                  <button
                    aria-label={t("next")}
                    disabled={page + 1 >= pages}
                    onClick={() => go(page + 1)}
                    className="icon"
                  >
                    <Next />
                  </button>
                </div>
              </section>
            )}
          </main>
        </div>
        {notice && (
          <div className="toast" role="status">
            <Check />
            {t(notice)}
          </div>
        )}
        {modal && (
          <Modal
            close={() => show("")}
            title={t(
              {
                add: "create",
                search: "quick",
                delete: "confirm",
                info: "local",
              }[modal],
            )}
          >
            {modal === "info" ? (
              <p>{t("demo")}</p>
            ) : modal === "delete" ? (
              <div className="buttons">
                <button onClick={() => show("")}>{t("cancel")}</button>
                <button className="danger" onClick={() => commit(true)}>
                  {t("remove")}
                </button>
              </div>
            ) : modal === "add" ? (
              <div className="options">
                {[
                  "Products",
                  "Articles",
                  "Pages",
                  "Media",
                  "Videos",
                  "Catalogs",
                ].map((g) => (
                  <button key={g} onClick={() => create(g)}>
                    <Icon name={g} />
                    {t(g)}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <input
                  autoFocus
                  type="search"
                  placeholder={t("search")}
                  value={query}
                  onChange={(e) => find(e.target.value)}
                />
                <div className="results">
                  {allowed
                    .filter((g) =>
                      normalize(g + " " + t(g)).includes(normalize(query)),
                    )
                    .map((g) => (
                      <button key={g} onClick={() => open(g)}>
                        <Icon name={g} />
                        {t(g)}
                      </button>
                    ))}
                  {query &&
                    visible
                      .filter((x) => matches(x, query))
                      .slice(0, 12)
                      .map((x) => (
                        <button key={x.id} onClick={() => choose(x)}>
                          <Icon name={x.module} />
                          <span dir="auto">{x[field].slice(0, 60)}</span>
                          <small>{t(x.module)}</small>
                        </button>
                      ))}
                  {!allowed.some((g) =>
                    normalize(g + " " + t(g)).includes(normalize(query)),
                  ) &&
                    !visible.some((x) => matches(x, query)) && (
                      <p>{t("empty")}</p>
                    )}
                </div>
              </>
            )}
          </Modal>
        )}
      </div>
    </Locale.Provider>
  );
}
