import {isRetiredStudioModule,isRetiredStudioRecord} from "./retired-pages.js";
import {catalogModules} from "./catalog-content.js";
// Browser adapter for the real Django REST API. Only server-issued session
// grants count; no local data, local authentication, or fake persistence.
export const groups = [
  "Pages", "Sections", "Menus", "Settings", "Videos", "Banners", "Sliders",
  ...catalogModules, "Products", "Categories", "Flavors", "Packaging", "Specifications",
  "Factory", "Production", "Certificates", "Articles", "Media", "Catalogs",
  "Inquiries", "SEO", "Users", "Roles",
];
export const GRANTS = [
  "content.read", "content.write", "content.publish",
  "accounts.manage", "inquiries.manage", "media.upload", "catalog.restricted",
];

export const accountModule = (module) => ["Users", "Roles"].includes(module);
export const editorialModule = (module) => !accountModule(module) && module !== "Inquiries";
export function allowedModules(permissions = [],access = null) {
  const has = (grant) => permissions.includes(grant);
  return groups.filter((module) => {
    if(isRetiredStudioModule(module))return false;
    if(access!==null)return Array.isArray(access?.[module])&&access[module].includes("read");
    if (module === "Inquiries") return has("inquiries.manage");
    if (accountModule(module)) return has("accounts.manage");
    if (module === "Settings") return has("accounts.manage") && has("content.read");
    return has("content.read");
  });
}

export class ApiError extends Error {
  constructor(status, detail, fields = null) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}
let csrf = "";
async function decode(response) {
  if (response.status === 204) return null;
  const value = response.headers.get("content-type")?.includes("json")
    ? await response.json().catch(() => null) : null;
  if (!response.ok) {
    const detail=typeof value?.detail==="string"?value.detail:"Request failed.";
    const fields=value?.fields&&typeof value.fields==="object"?value.fields:
      response.status===400&&value&&typeof value==="object"?Object.fromEntries(Object.entries(value).filter(([key])=>key!=="detail")):null;
    throw new ApiError(response.status,detail,fields);
  }
  if (!value) throw new ApiError(response.status || 502, "Unexpected API response.");
  return value;
}
async function request(path, { method = "GET", data, signal } = {}) {
  const headers = { Accept: "application/json" };
  const safe = ["GET", "HEAD"].includes(method);
  if (!safe) {
    if (!csrf) await refreshCSRF(signal);
    headers["X-CSRFToken"] = csrf;
    if (!(data instanceof FormData)) headers["Content-Type"] = "application/json";
  }
  let response;
  try {
    response = await fetch("/api/v1/" + path, {
      method, headers, credentials: "same-origin", cache: "no-store", signal,
      ...(data === undefined ? {} : { body: data instanceof FormData ? data : JSON.stringify(data) }),
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError(503, "Could not reach the API.");
  }
  return decode(response);
}
async function refreshCSRF(signal) {
  const data = await request("auth/csrf/", { signal });
  if (typeof data?.token !== "string" || !data.token) throw new ApiError(502, "Could not obtain CSRF token.");
  csrf = data.token;
}
function query(path, params = {}) {
  const q = new URLSearchParams();
  for (const [k,v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  return path + (q.size ? "?" + q : "");
}
const stringifyFields = (fields) => JSON.stringify(fields, null, 2);
const mapEntry = (row) => ({ ...row, fr:row.fr || "", ru:row.ru || "", fields: stringifyFields(row.fields || {}) });
function mapInquiry(row) {
  const { id, status, createdAt, updatedAt, tradeDetails: _privateSnapshot, ...fields } = row;
  return { id, module:"Inquiries", en:row.name, ar:row.name, fr:"", ru:"", status,
    fields:stringifyFields(fields), asset:"", createdAt, updatedAt };
}
function entryPath(row) {
  return row.module === "Inquiries" ? "admin/inquiries/" : "admin/entries/";
}
function editablePayload(row) {
  const fields = JSON.parse(row.fields);
  if (!fields || Array.isArray(fields) || typeof fields !== "object")
    throw new ApiError(400, "Fields must be a JSON object.");
  if (row.module === "Inquiries") {
    const { name, email, topic, language, message, notes = "", assignee = null } = fields;
    return { name, email, topic, language, message, notes, assignee: assignee || null, status: row.status }; // tradeDetails deliberately excluded (immutable verified snapshot).
  }
  return { module:row.module, en:row.en, ar:row.ar,
    ...(!accountModule(row.module)?{fr:row.fr||"",ru:row.ru||""}:{}),
    fields, asset:row.asset || "",
    ...(row.id && Number.isInteger(row.version) ? { version:row.version } : {}) };
}
async function rawList(module, { page = 1, pageSize = 8, search = "", ordering, status = "", signal } = {}) {
  const inquiries = module === "Inquiries";
  const path = inquiries ? "admin/inquiries/" : "admin/entries/";
  const result = await request(query(path, {
    module: inquiries ? undefined : module,
    page, page_size:pageSize, search: search.trim().slice(0,200),
    ordering: ordering || (inquiries ? "-createdAt" : "-updatedAt"), status,
  }), { signal });
  if (!Number.isInteger(result.count) || !Array.isArray(result.results)) throw new ApiError(502, "Invalid listing response.");
  return { count: result.count, results: result.results.map(inquiries ? mapInquiry : mapEntry) };
}

const filterModules = new Set(["Pages","Sections","SEO","Banners","Sliders"]);
async function list(module,options={}) {
  if(module&&!filterModules.has(module))return rawList(module,options);
  const {page=1,pageSize=8}=options;
  const first=await rawList(module,{...options,page:1,pageSize:100});
  let rows=[...first.results];
  for(let p=2;p<=Math.ceil(first.count/100);p++){
    const result=await rawList(module,{...options,page:p,pageSize:100});
    rows.push(...result.results);
  }
  rows=rows.filter(row=>!isRetiredStudioRecord(row));
  return {count:rows.length,results:rows.slice((page-1)*pageSize,page*pageSize)};
}

export const api = {
  async csrf() { await refreshCSRF(); },
  async pageview(path,language) {
    // No visitor identifier. Only the current public route and locale.
    return request("analytics/pageview/",{method:"POST",data:{path,language}});
  },
  async pageviews(signal) {
    const result=await request("admin/analytics/pageviews/?days=7",{signal});
    if(!Array.isArray(result.days)||!Number.isSafeInteger(result.today)||result.today<0||!result.days.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&Number.isSafeInteger(d.views)&&d.views>=0))throw new ApiError(502,"Invalid analytics response.");
    return result;
  },
  async session(signal) { return request("auth/session/", { signal }); },
  async login(email, password) {
    csrf = ""; await refreshCSRF();
    const data = await request("auth/login/", { method:"POST", data:{ email, password } });
    // Django rotates CSRF on successful sign-in; do not reuse the login token.
    csrf = "";
    await refreshCSRF();
    return data;
  },
  async logout() {
    await refreshCSRF();
    try { await request("auth/logout/", { method:"POST" }); }
    catch (error) { if (error.status !== 401) throw error; }
    csrf = "";
  },
  list,
  async get(id, module, signal) {
    const result = await request(entryPath({module}) + id + "/", { signal });
    if(isRetiredStudioRecord(result))throw new ApiError(404,"This page has been retired.");
    return module === "Inquiries" ? mapInquiry(result) : mapEntry(result);
  },
  async save(row) {
    const path = entryPath(row);
    const data = editablePayload(row);
    if(row.module==="Users"&&!data.fields.password)delete data.fields.password;
    if(isRetiredStudioRecord(data))throw new ApiError(400,"This page has been retired.");
    const result = await request(row.id ? path + row.id + "/" : path, { method:row.id ? "PATCH" : "POST", data });
    return row.module === "Inquiries" ? mapInquiry(result) : mapEntry(result);
  },
  async transition(row, action) {
    if (!row.id || !editorialModule(row.module) || !["publish","unpublish"].includes(action))
      throw new ApiError(400, "Invalid publication operation.");
    return mapEntry(await request(`admin/entries/${row.id}/${action}/`, {
      method:"POST", data:{ version:row.version },
    }));
  },
  async remove(row) {
    return request(entryPath(row) + row.id + "/", { method:"DELETE" });
  },
  async upload(file,en,ar,fr="",ru="") {
    const data = new FormData();
    data.append("file", file);
    data.append("en", en);
    data.append("ar", ar);
    data.append("fr", fr);
    data.append("ru", ru);
    return mapEntry(await request("admin/uploads/", { method:"POST", data }));
  },
  async inquire(data) {
    // The public endpoint requires CSRF even when anonymous.
    await refreshCSRF();
    const result = await request("inquiries/", { method:"POST", data });
    if (!/^[0-9a-f-]{36}$/i.test(result?.id || "")) throw new ApiError(502, "No receipt returned.");
    return result;
  },
  async overview(allowed, signal) {
    const has = (g) => allowed.includes(g);
    const metrics = ["CatalogProducts","Pages","Articles","Media","Videos","Inquiries"].filter(has);
    const sections = await Promise.all(metrics.map(async module => [module,await list(module,{pageSize:6,signal})]));
    const counts = Object.fromEntries(sections.map(([module,result]) => [module,result.count]));
    const rows = sections.flatMap(([,result])=>result.results);
    let statusCounts={draft:0,published:0};
    if (has("Pages")) {
      const [draft,published] = await Promise.all([
        list(undefined,{status:"draft",pageSize:1,signal}),
        list(undefined,{status:"published",pageSize:1,signal}),
      ]);
      statusCounts={draft:draft.count,published:published.count};
    }
    return {counts,rows,statusCounts};
  },
  async search(term, allowed, signal) {
    const modules = ["Users","Inquiries","CatalogProducts","Articles","Media","SEO","Settings"].filter(x=>allowed.includes(x));
    const tasks = modules.map(module=>list(module,{search:term,pageSize:6,signal}));
    return (await Promise.all(tasks)).flatMap(x=>x.results).slice(0,20);
  },
};
