# Vendored libraries

Byte-identical copies of the pinned third-party files, served from the site itself as the first source.
If this copy is missing or altered, the app falls back to the main CDN, then a second CDN; every source is
checked against the same SRI hash (`SRI` and `LIB_ALT` in `src/pdf.js`), so an altered file never runs.

| File | Package | Licence |
|---|---|---|
| jszip-3.10.2.min.js | jszip 3.10.2 | MIT or GPLv3 |
| html2canvas-pro-2.6.5.min.js | html2canvas-pro 2.6.5 | MIT |
| jspdf-4.2.1.umd.min.js | jspdf 4.2.1 | MIT |
| pdf-6.5.438.min.mjs, pdf.worker-6.5.438.min.mjs | pdfjs-dist 6.5.438 | Apache-2.0 |

Verify: `node tools/verify-vendor.js`
