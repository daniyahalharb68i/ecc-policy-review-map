// Standalone page (GitHub Pages): wraps the app with a document skeleton and a strict Content-Security-Policy.
// Only the tool's own inline scripts run (allowed by hash), so any injected markup cannot execute script.
// External scripts are allowed by exact file (the SRI map in pdf.js and the tagged scripts), never by whole host,
// and fonts are self-hosted (docs/fonts), so the page only talks to the pinned library files and the visit counter.
const fs=require('fs'),crypto=require('crypto'),B=process.argv[2];
// browsers normalise CRLF/CR to LF before hashing inline scripts, so normalise the page itself
let h=fs.readFileSync(B+'/out/index.html','utf8').replace(/\r\n?/g,"\n");
// self-hosted fonts instead of Google Fonts: no visitor IP reaches Google
h=h.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^"]*">/,'<link rel="stylesheet" href="fonts/fonts.css">');
if(/<link[^>]+fonts\.googleapis\.com/.test(h))throw new Error("Google Fonts link still present");
// exact external files: every key of the SRI map, plus the scripts tagged in the page
const sri=h.match(/const SRI=(\{[^}]*\})/);if(!sri)throw new Error("SRI map not found");
// ...and each library's fallback CDN (LIB_ALT). The first source, docs/vendor, is same-origin ('self').
const alt=h.match(/const LIB_ALT=(.*);\n/);if(!alt)throw new Error("LIB_ALT not found");
const files=[...new Set([...Object.keys(JSON.parse(sri[1])),...Object.values(JSON.parse(alt[1])).flatMap(a=>a.alt),...[...h.matchAll(/<script src="(https:[^"]+)"/g)].map(m=>m[1])])];
const scripts=files.filter(u=>!/worker/.test(u)),workers=files.filter(u=>/worker/.test(u));
// clickjacking: GitHub Pages cannot send frame-ancestors, so the page hides itself when framed and tries to open on top
const GUARD='if(window.top!==window.self){document.documentElement.style.display="none";try{window.top.location.href=window.self.location.href}catch(e){}}';
const hashes=[GUARD,...[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])].map(s=>"'sha256-"+crypto.createHash('sha256').update(s,'utf8').digest('base64')+"'");
const csp=["default-src 'self'",
  "script-src 'self' "+hashes.join(" ")+" "+scripts.join(" "),
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://ecc-map.goatcounter.com",
  "connect-src 'self' https://ecc-map.goatcounter.com "+workers.join(" "),
  "worker-src 'self' blob:",
  "manifest-src 'self'","media-src 'self' blob:","frame-src 'none'","object-src 'none'","base-uri 'none'","form-action 'none'"].join("; ");
fs.writeFileSync(B+'/out/test.html','<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer"><meta name="ecc-vendor" content="vendor/"><script>'+GUARD+'</script><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'+h+'</body></html>');
console.log('csp scripts',hashes.length,'external files',files.length);
