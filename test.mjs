import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { routes, products, homeFilms, information } from "./app/data.js";
import { api, groups } from "./app/api.js";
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
test("local lifecycle across modules", async () => {
  const db = new Map();
  globalThis.localStorage = {
    getItem: (k) => db.get(k) ?? null,
    setItem: (k, v) => db.set(k, v),
  };
  for (const module of groups) {
    const x = await api.save({
      module,
      en: "Test",
      ar: "تجربة",
      status: "draft",
      fields: "{}",
      asset: "",
    });
    await api.save({ ...x, status: "published" });
    assert.equal(
      (await api.list()).find((r) => r.id === x.id).status,
      "published",
    );
    await api.remove(x.id);
    assert.ok(!(await api.list()).some((r) => r.id === x.id));
  }
  assert.equal((await api.inquire({ name: "Example" })).module, "Inquiries");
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
