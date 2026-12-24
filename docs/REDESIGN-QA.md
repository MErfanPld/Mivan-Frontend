# MIVAN visual refinement (local review only)
Base: MErfanPld/Mivan-Frontend, main, 39da974. No remote commits, pushes, or deploys were made. Source uses only MIVAN's supplied assets and public routes.

## Changes
Single-sheet adaptive navigation and drilldown; accessible focus / Escape / RTL; source-film controls (all six media files are silent).
Overlapping range panels, native scroll-snap collection shelf, category lifestyle section, per-product three-image composition and factual nutrition table (verified pack data only).
Story narratives, MIVAN product videos and editorial panels, restructured Trade/Distribution/Export, local-only inquiry form, improved contact tail and flavour finder, structured sitemap and footer.
All existing 28 EN + 28 AR routes retained; dashboard/API files and existing SEO generation untouched.

## Verification
- npm ci, npm test (4/4), npm run build successful; 61 generated pages, including all 56 locales/routes.
- 168 production-browser route cases (390/768/1440 x 56), HTTP 200, one H1, lang/dir, canonical/hreflang, internal links, loaded images, no document overflow or JS errors.
- EN/AR x 3: menu level, Back/Escape/focus/backdrop; reduced-motion and manual video play/pause; flavour selection, sample local form, product detail toggle, language links, sitemap hierarchy.
- Separate ESLint pass of JS/JSX (syntax, undefined identifiers, duplicate keys/cases, JSX references and keys) done using temporary config; repo has no checked-in lint script. TypeScript declaration app/api.d.ts and Next build check passed.
- Static preview validated in both locales: hydration, menu, product toggles, local sample inquiry. This standalone public preview does not include Studio or a live backend.

## Limitations
No authenticated backend, real contact submission, verified social URLs, legal terms, product nutrition values, certificates, or new factory images were supplied. No invented data. Set NEXT_PUBLIC_SITE_URL to the approved origin prior to a real production build, and approve deployment separately.
