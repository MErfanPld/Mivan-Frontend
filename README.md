# Golden Wave / MIVAN

The supplied source ZIP was restored into the empty MErfanPld/Mivan-Frontend clone. It identified source revision d7398945e33e116a7f9e6cb3dbea3fb5c55db8da. The ZIP did not include Git history.

## Local development

Use Node.js 24 LTS or later and run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [English](http://localhost:3000/en/), [Arabic](http://localhost:3000/ar/) or [Studio](http://localhost:3000/dashboard/). Choose a role in Studio. Use sample data only. Clear browser storage to reset. Do not enter real inquiries. The local adapter stores data on this device. Uploads are limited to 1.5 MB per file and the browser storage quota applies.

Run `npm test` and `npm run build`. Run `npm start` for the production preview. Set NEXT_PUBLIC_SITE_URL to the approved HTTPS origin without a trailing slash before building canonical URLs, hreflang, social metadata, robots and sitemap. It defaults to http://localhost:3000.

## Routes and hosting

The previous package targeted a static subdirectory. This revision uses Next.js serving pre-rendered pages at /en/ and /ar/ with /dashboard/ as a separate root layout. The root redirects temporarily to /en/. Legacy /next-preview/* paths redirect permanently to the matching root paths. A static-only host would need export configuration and equivalent host redirects. Do not replace an existing Cloudflare deployment with this source archive.

## Editing and integration

- app/data.js, app/articles.js and public/media contain the localized source records and supplied assets. Public content is generated at build time. Some display strings remain in JSX.
- app/interactions.jsx manages dialog navigation, video visibility and product views.
- app/api.js and app/api.d.ts define the local mock and client interface. Dashboard edits do not publish to the pre-rendered website. The development role picker only simulates access. Production disables the dashboard.
- docs/API-CONTRACT.md and docs/openapi.yaml describe the future DRF implementation. No Django code, real login, mail transport or production uploads are included.
- Confirm translations, claims, specifications, certificates, PDF catalogs, official contacts and approved policies before launch. The legal pages only describe preview behavior.
