// One-off patch (kept for traceability): every library has a verified fallback chain.
// Each library is ONE pinned file (one SRI hash) served by three sources, tried in order:
//   1. a copy inside the site (docs/vendor, standalone page only)   2. the main CDN   3. a second CDN
// A source that is down OR serves a modified file (hash mismatch) is skipped; a modified file never runs.
const fs=require('fs'),path=require('path'),B=path.join(__dirname,'..','src');
let bad=0;
function P(f,pairs){let s=fs.readFileSync(B+'/'+f,'utf8');for(const [a,b] of pairs){if(!s.includes(a)){console.log('MISSING in',f,':',a.slice(0,100));bad++;continue}s=s.split(a).join(b)}fs.writeFileSync(B+'/'+f,s);console.log('ok',f)}

const OLD_LOADER='const loadScript=(src,mod)=>new Promise((ok,no)=>{if([...document.scripts].some(s=>s.src===src))return ok();const s=document.createElement("script");if(mod)s.type="module";if(SRI[src]){s.integrity=SRI[src];s.crossOrigin="anonymous"}s.src=src;s.onload=ok;s.onerror=()=>no(new Error("load"));document.head.appendChild(s)});';
const NEW_LOADER=`// Fallback sources per library (same file, same SRI hash). "local" is the copy in docs/vendor, used only on the
// standalone page (it declares <meta name="ecc-vendor">); the Claude version starts at the main CDN.
const LIB_ALT={"https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.2/jszip.min.js":{"local":"jszip-3.10.2.min.js","alt":["https://cdn.jsdelivr.net/npm/jszip@3.10.2/dist/jszip.min.js"]},"https://cdn.jsdelivr.net/npm/html2canvas-pro@2.6.5/dist/html2canvas-pro.min.js":{"local":"html2canvas-pro-2.6.5.min.js","alt":["https://unpkg.com/html2canvas-pro@2.6.5/dist/html2canvas-pro.min.js"]},"https://cdnjs.cloudflare.com/ajax/libs/jspdf/4.2.1/jspdf.umd.min.js":{"local":"jspdf-4.2.1.umd.min.js","alt":["https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"]},"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.min.mjs":{"local":"pdf-6.5.438.min.mjs","alt":["https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs"]},"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.worker.min.mjs":{"local":"pdf.worker-6.5.438.min.mjs","alt":["https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs"]}};
const VENDOR=(document.querySelector('meta[name="ecc-vendor"]')||{}).content||"";
const libSources=src=>{const a=LIB_ALT[src];return [...(a&&VENDOR?[VENDOR+a.local]:[]),src,...(a?a.alt:[])]};
U.libFrom=U.libFrom||{};U.libFail=U.libFail||[];const LIB_DONE={};
// loads the first source whose content matches the pinned hash; records which source served it and which failed
const loadScript=(src,mod)=>LIB_DONE[src]||(LIB_DONE[src]=(async()=>{for(const u of libSources(src)){
    const ok=await new Promise(res=>{const s=document.createElement("script");if(mod)s.type="module";s.integrity=SRI[src]||"";s.crossOrigin="anonymous";s.src=u;
      s.onload=()=>res(true);s.onerror=()=>{s.remove();res(false)};document.head.appendChild(s)});
    if(ok){U.libFrom[src]=u;return}U.libFail.push(u)}
  delete LIB_DONE[src];throw new Error("load")})());
// same chain for files fetched as data (the pdf.js worker): fetch with the pinned integrity, next source on failure
async function fetchPinned(src){for(const u of libSources(src)){try{const r=await fetch(u,{integrity:SRI[src],mode:u.startsWith("http")?"cors":"same-origin"});if(r.ok){U.libFrom[src]=u;return r}}catch(e){}U.libFail.push(u)}throw new Error("integrity")}
const JSZ="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.2/jszip.min.js";
async function zipLib(){if(!window.JSZip)await loadScript(JSZ);return window.JSZip}`;

P('pdf.js',[[OLD_LOADER,NEW_LOADER]]);
P('features.js',[['try{const r=await fetch(u,{integrity:SRI[u],mode:"cors"});if(!r.ok)throw 0;pdfWorkerUrl=','try{const r=await fetchPinned(u);pdfWorkerUrl=']]);
// JSZip: loaded on demand through the same chain instead of a fixed <script> tag
P('shell.html',[['<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.2/jszip.min.js" integrity="sha384-DdGlNq+wVXAn83gXqwyeFHB7iyXy6L0rLrNzgDmhKWPjiJLg9vj6qosYmZmkMfQ+" crossorigin="anonymous"></script>','']]);
P('exporters.js',[['async function buildXlsx(sheets){const z=new JSZip();','async function buildXlsx(sheets){const z=new (await zipLib())();'],['  const z=new JSZip();\n','  const z=new (await zipLib())();\n']]);
P('events.js',[['const z=await JSZip.loadAsync(f);','const z=await (await zipLib()).loadAsync(f);']]);
P('redact-export.js',[['async function rdDocx(file){const z=await JSZip.loadAsync(file);','async function rdDocx(file){const z=await (await zipLib()).loadAsync(file);'],['if(ext==="docx"){if(!window.JSZip)throw new Error("zip");r=await rdDocx(f)}','if(ext==="docx"){r=await rdDocx(f)}']]);
P('teamspace.js',[['async function tsPack(meta){const z=new JSZip();','async function tsPack(meta){const z=new (await zipLib())();'],['async function tsUnpack(bytes){const z=await JSZip.loadAsync(bytes);','async function tsUnpack(bytes){const z=await (await zipLib()).loadAsync(bytes);']]);
console.log(bad?bad+' MISSING':'all applied');
