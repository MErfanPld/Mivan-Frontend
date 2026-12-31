import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { routes, products, homeFilms, information } from "./app/data.js";
import { api, allowedModules, ApiError } from "./app/api.js";
test("unique routes and localized entries", () => {
  assert.equal(new Set(routes).size, routes.length);
  for (const l of ["en", "ar"])
    for (const r of [
      "story",
      "production",
      "contact",
      "quality",
      "trade",
      "gallery",
      "catalogs",
    ])
      assert.ok(information(l, r)[2]);
  for (const p of products) {
    assert.ok(routes.includes("drinks/" + p.group + "/" + p.slug));
    assert.ok(fs.existsSync("public/media/cut-" + p.asset + ".webp"));
  }
});
test("all film and poster variants exist", () => {
  assert.equal(homeFilms.length, 3);
  for (const f of homeFilms)
    for (const variant of ["", "-mobile"])
      for (const ext of ["webp", "mp4"])
        assert.ok(
          fs.existsSync("public/media/film-" + f.art + variant + "." + ext),
        );
});
test("server grant visibility and real API transport", async () => {
  assert.ok(allowedModules(["content.read"]).includes("Products"));
  assert.ok(!allowedModules(["content.read","content.write"]).includes("Users"));
  assert.ok(!allowedModules(["content.read","content.write"]).includes("Inquiries"));
  assert.deepEqual(allowedModules(["accounts.manage"]),["Users","Roles"]);
  const old=globalThis.fetch;
  const calls=[];
  const id="00000000-0000-4000-8000-000000000001";
  const entry={id,module:"Categories",en:"Test",ar:"تجربة",fields:{slug:"test"},asset:"",status:"draft",version:1};
  globalThis.fetch=async (url,options)=>{
    calls.push({url,options});
    if(url.includes("auth/csrf"))return Response.json({token:"csrf-example"});
    if(url.includes("auth/login"))return Response.json({id,email:"test@example.invalid",permissions:["content.read"],roles:["Viewer"]});
    if(url.includes("admin/entries/"+id+"/publish/"))return Response.json({...entry,status:"published",version:2});
    if(url.includes("admin/entries/"+id+"/")&&options.method==="PATCH")return Response.json({...entry,version:2});
    if(url.includes("admin/entries/")&&options.method==="POST")return Response.json(entry,{status:201});
    if(url.includes("admin/entries/"))return Response.json({count:1,results:[entry]});
    if(url.includes("inquiries/"))return Response.json({id},{status:201});
    return Response.json({detail:"Permission denied."},{status:403});
  };
  try {
    const session=await api.login("test@example.invalid","test-only");
    assert.deepEqual(session.roles,["Viewer"]);
    const login=calls.find(c=>c.url.includes("auth/login"));
    assert.equal(login.options.headers["X-CSRFToken"],"csrf-example");
    assert.equal(login.options.credentials,"same-origin");
    const created=await api.save({...entry,id:"",fields:'{"slug":"test"}'});
    assert.equal(created.id,id);
    const saved=await api.save({...created,fields:created.fields});
    const write=calls.find(c=>c.options.method==="PATCH");
    assert.equal(JSON.parse(write.options.body).version,1);
    assert.ok(!("status" in JSON.parse(write.options.body)));
    assert.equal(saved.version,2);
    assert.equal((await api.transition(created,"publish")).status,"published");
    assert.equal((await api.list("Categories",{page:2,pageSize:8,search:"test"})).count,1);
    assert.ok(calls.some(c=>c.url.includes("page=2")));
    assert.equal((await api.inquire({name:"Test",email:"test@example.invalid",message:"test body",topic:"contact",language:"en"})).id,id);
    await assert.rejects(api.session(),error=>error instanceof ApiError&&error.status===403);
  } finally {globalThis.fetch=old;}
});
test("contract references resolve", () => {
  const spec = JSON.parse(fs.readFileSync("docs/openapi.yaml"));
  JSON.stringify(spec, (k, v) => {
    if (k === "$ref")
      assert.ok(
        v
          .slice(2)
          .split("/")
          .reduce((x, y) => x[y], spec),
      );
    return v;
  });
});

import "./public-content.test.mjs";

test("studio CMS pagination and search omit retired pages without deleting stored rows",async()=>{
 const old=globalThis.fetch;
 const rows=Array.from({length:103},(_,i)=>({id:String(i),module:"Pages",en:"Page "+i,ar:"صفحة",fields:{path:i===0?"cookies":i===101?"trade/export":"products/active-"+i}}));
 const calls=[];
 globalThis.fetch=async (url,options)=>{
  calls.push([url,options.method]);
  const q=new URL(url,"http://localhost").searchParams;
  const page=Number(q.get("page")||1),size=Number(q.get("page_size")||8);
  return Response.json({count:rows.length,results:rows.slice((page-1)*size,page*size)});
 };
 try{
  const result=await api.list("Pages",{page:13,pageSize:8});
  assert.equal(result.count,101);
  assert.deepEqual(result.results.map(r=>r.id),["97","98","99","100","102"]);
  assert.ok(calls.every(([,method])=>method==="GET"));
  assert.ok(!allowedModules(["content.read"]).includes("Certificates"));
  assert.ok(!allowedModules(["content.read"]).includes("Catalogs"));
  assert.ok(allowedModules(["content.read"]).includes("CatalogDocuments"));
 }finally{globalThis.fetch=old}
});

test("analytics transports only route and locale, and validates real aggregate response",async()=>{
 const originalFetch=globalThis.fetch;
 const calls=[];
 globalThis.fetch=async (url,options)=>{
   calls.push([url,options]);
   if(url.includes("auth/csrf"))return Response.json({token:"testcsrf"});
   if(url.includes("analytics/pageview/"))return new Response(null,{status:204});
   if(url.includes("analytics/pageviews/"))return Response.json({days:[{date:"2026-12-31",views:2}],today:2,timezone:"Asia/Muscat",since:"2026-12-31"});
   return Response.json({detail:"Unexpected"},{status:404});
 };
 try{
   await api.pageview("story","en");
   const hit=calls.find(([url])=>url.includes("analytics/pageview/"));
   assert.deepEqual(JSON.parse(hit[1].body),{path:"story",language:"en"});
   assert.equal((await api.pageviews()).today,2);
 }finally{globalThis.fetch=originalFetch}
});
