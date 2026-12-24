# Golden Wave / MIVAN

Bilingual Next.js frontend and editorial Studio. The Django API lives in [MErfanPld/Mivan-API](https://github.com/MErfanPld/Mivan-API). This branch is an isolated integration preview, not production.

## Local development

Use Node.js 24 LTS or later. Start the isolated Django QA API according to its `docs/QA-RENDER.md` before running:

```sh
npm ci
MIVAN_API_URL=http://127.0.0.1:8032 MIVAN_QA_PREVIEW=1 npm run dev -- --hostname 127.0.0.1 --port 3032
```

Open [English](http://127.0.0.1:3032/en/), [Arabic](http://127.0.0.1:3032/ar/) and [Studio](http://127.0.0.1:3032/dashboard/). Studio uses authenticated Django session/CSRF cookies and server-side authorization; there is no mock user or browser storage CMS. Use synthetic QA data only in the preview. The hosted free QA backend disables uploads and genuine inquiries/emails by design; the full backend supports validated uploads and contact workflows under approved production configuration.

Run `npm test` and `node --test public-content.test.mjs` then `npm run build`. Vercel Preview deployments must set server-only `MIVAN_API_URL` to the actual HTTPS Render QA origin and `MIVAN_QA_PREVIEW=1`. Vercel's `VERCEL_ENV=preview` also disables indexing. Set `NEXT_PUBLIC_SITE_URL` to the approved HTTPS canonical origin; do not put credentials in any NEXT_PUBLIC value. The backend must trust the exact frontend preview HTTPS origin for CSRF. Do not configure production to use the QA backend.

## Integration behavior

- 28 existing routes per language, RTL, public content and metadata preserved. Existing bundled approved site content is available if public API data is missing or temporarily unavailable. Studio and inquiry submission do not falsely report success when the API fails.
- `app/public-content.js` reads the published-only API and SEO manifest with validated localized field projections. Draft/private records are never read from public endpoints. Published noindex and canonical directives are honored; preview robots/sitemap stay non-indexable even during backend downtime.
- `app/api/v1/[...path]/route.js` is an allowlisted server-only same-origin proxy. `app/api.js` is the REST transport; authentication and grants come from Django, not frontend mocks.
- `docs/API-CONTRACT.md` and `docs/openapi.yaml` match the Django contract. Production needs approved content, persistent storage, shared caching, malware screening, complete translations, legal text and legitimate factory/product data.
