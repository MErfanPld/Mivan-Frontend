import {
  products,
  routes,
  homeFilms,
  families,
  information,
  labels,
  notices,
} from "./data.js";
import { articles } from "./articles.js";
export const groups = [
  "Pages",
  "Sections",
  "Menus",
  "Settings",
  "Videos",
  "Banners",
  "Sliders",
  "Products",
  "Categories",
  "Flavors",
  "Packaging",
  "Specifications",
  "Factory",
  "Production",
  "Certificates",
  "Articles",
  "Media",
  "Catalogs",
  "Inquiries",
  "SEO",
  "Users",
  "Roles",
];
const seed = [];
function add(
  module,
  id,
  en,
  ar,
  fields = {},
  asset = "",
  status = "published",
) {
  seed.push({
    module,
    id: module + "-" + id,
    en,
    ar,
    fields: JSON.stringify(fields, null, 2),
    asset,
    status,
  });
}
for (const r of routes) {
  const title = (l) => information(l, r)?.[1] || labels[l][r] || r || "Mivan";
  add("Pages", r, title("en"), title("ar"), { path: r });
  add(
    "SEO",
    r,
    title("en"),
    title("ar"),
    { path: r, description: { en: "", ar: "" } },
    "",
    "draft",
  );
  if (information("en", r) || notices[r])
    add(
      "Sections",
      r,
      information("en", r)?.[2] || notices[r][0],
      information("ar", r)?.[2] || notices[r][1],
      { path: r },
    );
}
for (const p of products) {
  add("Products", p.slug, p.n.en, p.n.ar, p, "/media/cut-" + p.asset + ".webp");
  add("Flavors", p.slug, p.sub.en, p.sub.ar, { product: p.slug });
  add("Packaging", p.slug, p.pack.en, p.pack.ar, { product: p.slug });
  add(
    "Specifications",
    p.slug,
    p.n.en,
    p.n.ar,
    { product: p.slug, nutrition: null, ingredients: null },
    "",
    "draft",
  );
}
for (const [k, v] of Object.entries(families))
  add("Categories", k, v.en, v.ar, { slug: k });
for (const a of articles)
  add("Articles", a.slug, a.en.title, a.ar.title, a, "/media/" + a.image);
for (const f of homeFilms)
  add(
    "Videos",
    f.art,
    f.en[1],
    f.ar[1],
    {
      ...f,
      mobile: "/media/film-" + f.art + "-mobile.mp4",
      poster: "/media/film-" + f.art + ".webp",
    },
    "/media/film-" + f.art + ".mp4",
  );
for (const k of ["header", "footer"])
  add("Menus", k, k, k === "header" ? "الرأس" : "التذييل", {
    links: ["story", "drinks", "articles", "trade", "contact"],
  });
add("Settings", "site", "Mivan", "ميفان", { labels });
for (const m of ["Factory", "Production"])
  add(
    m,
    "production",
    information("en", "production")[2],
    information("ar", "production")[2],
    { path: "production" },
  );
for (const role of ["Admin", "Editor", "Viewer"])
  add(
    "Roles",
    role,
    role,
    { Admin: "مدير", Editor: "محرر", Viewer: "قارئ" }[role],
    { write: role !== "Viewer", manageUsers: role === "Admin" },
  );
for (const item of [...seed])
  if (item.asset)
    add("Media", item.id, item.en, item.ar, { source: item.id }, item.asset);
const key = "mivan.v1";
function read() {
  return JSON.parse(localStorage.getItem(key)) || seed;
}
function save(row) {
  const rows = read();
  localStorage.setItem(
    key,
    JSON.stringify([row, ...rows.filter((x) => x.id !== row.id)]),
  );
  return row;
}
export const api = {
  async list() {
    return read();
  },
  async save(row) {
    return save({ ...row, id: row.id || crypto.randomUUID() });
  },
  async remove(id) {
    localStorage.setItem(
      key,
      JSON.stringify(read().filter((x) => x.id !== id)),
    );
  },
  async inquire(d) {
    return save({
      module: "Inquiries",
      id: crypto.randomUUID(),
      en: d.name,
      ar: d.name,
      fields: JSON.stringify(d, null, 2),
      status: "draft",
      asset: "",
    });
  },
};
