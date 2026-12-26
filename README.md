# Golden Wave / MIVAN

Next.js public website in English, Arabic, French and Russian, with an authenticated editorial Studio connected to the [Django API](https://github.com/MErfanPld/Mivan-API). The original URLs and Arabic RTL layout are preserved. No credential, session or private CMS data belongs in a browser-visible environment variable.

## Local integration test

Start a dedicated **local test database** and the Django API at `127.0.0.1:8032`; follow the API repository's migration and content import documentation. Create a synthetic administrator for the test only. Do not copy production data or enable real email.

```sh
npm ci
MIVAN_API_URL=http://127.0.0.1:8032 \
MIVAN_QA_PREVIEW=1 \
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3032 \
npm run dev -- --hostname 127.0.0.1 --port 3032
```

Open `/en/`, `/ar/`, `/fr/`, `/ru/` and `/dashboard/`. Studio uses real Django session and CSRF cookies with server-enforced permissions. The preview disallows indexing. Only published API content is rendered publicly; the original supplied site content is the explicit fallback during CMS setup or temporary API unavailability. Unverified specifications, legal text, certificates and contacts must not be invented.

```sh
npm test
npm run build
```

## Production VPS (Ubuntu / Nginx)

The production website uses the dedicated VPS, not a free QA deployment. Set the following in the **frontend service environment and at build time** (keep the server-only API URL private):

```dotenv
MIVAN_API_URL=https://api.mivan.om
MIVAN_SITE_URL=https://www.mivan.om
NEXT_PUBLIC_SITE_URL=https://www.mivan.om
```

Unset `MIVAN_QA_PREVIEW` in production. Keep the existing Next process on loopback behind the HTTPS Nginx reverse proxy. The Django production environment must use the real API host over TLS, PostgreSQL, Redis and the configured upload scanner. Its trusted frontend CSRF origin must include `https://www.mivan.om`; add the apex origin only if the production site deliberately serves it rather than redirecting to www. Never set wildcard allowed hosts or CORS.

Before switching traffic, verify:

- `https://api.mivan.om/healthz/` returns healthy, and DNS and both HTTPS certificates are correct.
- Run the Django additive migrations and validated content importer; preserve existing editorial records. Review and publish legitimate records via the Studio. Real media must pass the backend's verification/scanning workflow.
- Build the four-language frontend with the correct canonical HTTPS origin, then restart its existing service. Confirm all locales, API content, authenticated Studio, uploads, contact submission, sitemap, hreflang, and unpublished-content isolation.
- Do not point production at the Render/QA database or seed fictitious factory/financial/legal information.

The same-origin proxy forwards only the allowlisted Django v1 endpoints. The API remains authoritative for all actual content mutations and authentication.
