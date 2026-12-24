"use client";
import Properties from "./Properties";
import { useState } from "react";
import { api, groups } from "../api";
function Preview({ src }) {
  if (!src || !/^\/(?!\/)|^data:(image|video|application\/pdf)/.test(src))
    return null;
  return /\.mp4$|^data:video/.test(src) ? (
    <video controls preload="none" src={src} />
  ) : /\.pdf$|^data:application/.test(src) ? (
    <a download="document.pdf" href={src}>
      PDF ↓
    </a>
  ) : (
    <img src={src} alt="" />
  );
}
const templates = {
  Pages: { path: "", sections: [] },
  Settings: { logo: "", links: [] },
  Categories: { slug: "" },
  Factory: { path: "production", stages: [] },
  Production: { position: 1, stages: [] },
  Flavors: { product: "" },
  Packaging: { product: "", unit: "", size: "" },
  Banners: { path: "", position: 1, link: "" },
  Sliders: { path: "", position: 1, link: "" },
  Certificates: { issuer: "", validUntil: "", product: "" },
  Catalogs: { language: "en", products: [] },
  Inquiries: {
    name: "",
    email: "",
    topic: "contact",
    message: "",
    language: "en",
  },
  Media: { credit: "", source: "" },
  Users: { email: "", role: "Viewer" },
  Roles: { write: false, manageUsers: false },
  SEO: { path: "", description: { en: "", ar: "" } },
  Products: {
    slug: "",
    group: "",
    pack: { en: "", ar: "" },
    desc: { en: "", ar: "" },
  },
  Menus: { links: [] },
  Sections: { path: "" },
  Specifications: { product: "", nutrition: null },
  Articles: { slug: "", en: { sections: [] }, ar: { sections: [] } },
  Videos: { mobile: "", poster: "", mobilePoster: "", position: 1 },
};
export default function Studio() {
  const [role, login] = useState(""),
    [rows, load] = useState([]),
    [module, select] = useState("Overview"),
    [q, search] = useState(""),
    [state, filter] = useState(""),
    [page, go] = useState(0),
    [sort, order] = useState("Newest"),
    [row, edit] = useState(null),
    [error, warn] = useState("");
  const allowed = groups.filter(
      (g) =>
        role === "Admin" ||
        !["Users", "Roles", "Settings", "Inquiries"].includes(g),
    ),
    write = role !== "Viewer";
  function open(g) {
    select(g);
    search("");
    filter("");
    go(0);
    edit(null);
    warn("");
  }
  async function refresh() {
    load(await api.list());
  }
  if (process.env.NODE_ENV !== "development")
    return (
      <main>
        Studio unavailable. Connect the authentication service to enable access.
      </main>
    );
  if (!role)
    return (
      <form
        className="login"
        onSubmit={async (e) => {
          e.preventDefault();
          const role = e.currentTarget.roleName.value;
          await refresh();
          login(role);
        }}
      >
        <img src="/media/mivan-crest.webp" alt="Mivan" />
        <h1>Content studio</h1>
        <p>Local demo · No identity verification</p>
        <label>
          Preview permissions
          <select name="roleName">
            <option>Admin</option>
            <option>Editor</option>
            <option>Viewer</option>
          </select>
        </label>
        <button>Enter studio</button>
      </form>
    );
  const hits = rows.filter(
    (x) =>
      x.module === module &&
      (!state || x.status === state) &&
      (x.en + " " + x.ar + " " + x.fields)
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  if (sort !== "Newest")
    hits.sort((a, b) => a.en.localeCompare(b.en) * (sort === "A–Z" ? 1 : -1));
  async function commit(remove = false) {
    try {
      if (remove) {
        if (!confirm("Delete this local entry?")) return;
        await api.remove(row.id);
      } else {
        const data = JSON.parse(row.fields);
        if (
          !data ||
          Array.isArray(data) ||
          typeof data !== "object" ||
          !row.en.trim() ||
          !row.ar.trim()
        )
          throw Error("Both translations and a JSON object are required.");
        if (
          row.asset &&
          !/^\/(?!\/)|^data:(image|video|application\/pdf)/.test(row.asset)
        )
          throw Error("Use a local path or upload.");
        await api.save(row);
      }
      await refresh();
      open(module);
    } catch (e) {
      warn(e.message);
    }
  }
  function change(k, v) {
    edit((x) => ({ ...x, [k]: v }));
  }
  return (
    <div className="shell">
      <aside>
        <strong>MIVAN / Studio</strong>
        {["Overview", ...allowed].map((g) => (
          <button key={g} aria-pressed={g === module} onClick={() => open(g)}>
            {g}
          </button>
        ))}
      </aside>
      <main>
        <header>
          <span>
            Local preview · {role} · Changes stay in this browser and do not
            update the public build.
          </span>
          <button
            onClick={() => {
              open("Overview");
              login("");
            }}
          >
            Sign out
          </button>
        </header>
        <h1>{module}</h1>
        {module === "Overview" ? (
          <div className="overview">
            {allowed.map((g) => (
              <button key={g} onClick={() => open(g)}>
                {g}
                <b>{rows.filter((x) => x.module === g).length}</b>
              </button>
            ))}
          </div>
        ) : row ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commit();
            }}
          >
            <fieldset disabled={!write}>
              {["en", "ar"].map((k) => (
                <label key={k}>
                  {module === "Media" ? "Alt text" : "Content"} ·{" "}
                  {k.toUpperCase()}
                  <textarea
                    required
                    dir={k === "ar" ? "rtl" : "ltr"}
                    lang={k}
                    value={row[k]}
                    onChange={(e) => change(k, e.target.value)}
                  />
                </label>
              ))}
              <Properties
                text={row.fields}
                onChange={(text) => change("fields", text)}
              />
              <label>
                Local asset
                <input
                  value={
                    row.asset.startsWith("data:") ? "Uploaded file" : row.asset
                  }
                  onChange={(e) => change("asset", e.target.value)}
                />
              </label>
              <input
                aria-label="Upload"
                type="file"
                accept="image/*,video/mp4,application/pdf"
                onChange={(e) => {
                  const f = e.target.files[0];
                  if (!f) return;
                  if (f.size > 1500000)
                    return warn("Local file limit is 1.5 MB.");
                  const reader = new FileReader();
                  reader.onload = () => change("asset", reader.result);
                  reader.readAsDataURL(f);
                }}
              />
              <Preview src={row.asset} />
              <label>
                Status
                <select
                  value={row.status}
                  onChange={(e) => change("status", e.target.value)}
                >
                  <option>draft</option>
                  <option>published</option>
                </select>
              </label>
              {write && (
                <>
                  <button>Save</button>
                  {row.id && (
                    <button
                      type="button"
                      className="danger"
                      onClick={() => commit(true)}
                    >
                      Delete
                    </button>
                  )}
                </>
              )}
            </fieldset>
            <p role="alert">{error}</p>
            <button type="button" onClick={() => open(module)}>
              Back to list
            </button>
          </form>
        ) : (
          <>
            <div className="tools">
              <input
                type="search"
                aria-label="Search"
                placeholder="Search either language"
                value={q}
                onChange={(e) => {
                  search(e.target.value);
                  go(0);
                }}
              />
              <select
                aria-label="Status"
                value={state}
                onChange={(e) => {
                  filter(e.target.value);
                  go(0);
                }}
              >
                <option value="">All states</option>
                <option>draft</option>
                <option>published</option>
              </select>
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                <option>Newest</option>
                <option>A–Z</option>
                <option>Z–A</option>
              </select>
              {write && (
                <button
                  onClick={() =>
                    edit({
                      module,
                      id: "",
                      en: "",
                      ar: "",
                      fields: JSON.stringify(templates[module] || {}, null, 2),
                      asset: "",
                      status: "draft",
                    })
                  }
                >
                  New entry
                </button>
              )}
            </div>
            {hits.slice(page * 8, page * 8 + 8).map((x) => (
              <section key={x.id}>
                <Preview src={x.asset} />
                <div>
                  {x.en.slice(0, 80)}
                  <small dir="rtl">{x.ar.slice(0, 80)}</small>
                </div>
                <span>{x.status}</span>
                <button onClick={() => edit(x)}>
                  {write ? "Edit" : "View"}
                </button>
              </section>
            ))}
            <p>{hits.length} entries</p>
            <button disabled={!page} onClick={() => go(page - 1)}>
              Previous
            </button>{" "}
            <button
              disabled={(page + 1) * 8 >= hits.length}
              onClick={() => go(page + 1)}
            >
              Next
            </button>
          </>
        )}
      </main>
    </div>
  );
}
