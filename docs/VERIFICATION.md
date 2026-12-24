# Local verification

Production build passed. Four Node tests passed for route data, film assets, local storage lifecycle across modules and contract reference resolution. No test suite was supplied.

Chrome loaded all 24 routes per locale at 390, 820 and 1440 pixels wide with a height of 900 pixels. The final matrix recorded 144 successful checks with one H1, correct direction, no document overflow, no detected broken loaded images and no logged console errors. One timeout on a prior run cleared on retry. Tested menu activation, Escape and focus restoration, language switching, product close-up, local inquiry saving, legacy path redirect and unknown-route status. Verified all three videos play while scrolling, mobile and desktop source selection on the opening film and zero video sources on reload with reduced motion.

Studio checks covered the development role selector, banner creation, editing and deletion, viewer restrictions, pagination, sorting, search, product editor width and media thumbnails. The matrix does not cover every interaction on every device, uploaded file format, screen reader or browser engine.

## Lighthouse 13.9.1

Local Chrome production preview, English homepage only. Latest individual runs after closing extra test servers.

| Profile | Performance | SEO | Accessibility |
|---|---:|---:|---:|
| Mobile | 82 | 100 | 100 |
| Desktop | 88 | 100 | 100 |

Previous performance pairs were 79/87 and 73/62. The target was met on the last run but is not consistently reproduced. Local CPU contention, cold startup and video decoding can affect results. No field data or production measurements. Accessibility scores are automated checks only.

## Outstanding

The Studio stores drafts and published states locally. Static pages still read source files. A live publishing path, production authentication, durable media handling, real submission transport and Django permissions remain unconnected. Editing role entries does not change the simulated role permissions. The mock uses generic records across modules. The contract is a proposal and has not been tested against a server. Verify source translations, product claims, policies and company data before launch. No catalog PDF or verified certificate was supplied.
