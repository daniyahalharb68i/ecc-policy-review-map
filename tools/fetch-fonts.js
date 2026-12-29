// Self-host the interface fonts (SIL Open Font License) so visitors' browsers never contact Google.
// Keeps only the Arabic, Latin and Latin-Extended subsets. Output: docs/fonts/*.woff2 + docs/fonts/fonts.css
const fs=require('fs'),path=require('path'),https=require('https'),crypto=require('crypto');
const OUT=path.join(__dirname,'..','docs','fonts');fs.mkdirSync(OUT,{recursive:true});
const CSS_URL="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700&family=Inter+Tight:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap";
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const get=u=>new Promise((ok,no)=>https.get(u,{headers:{"User-Agent":UA}},r=>{if(r.statusCode!==200)return no(new Error(r.statusCode+" "+u));const b=[];r.on("data",d=>b.push(d));r.on("end",()=>ok(Buffer.concat(b)))}).on("error",no));
(async()=>{const css=(await get(CSS_URL)).toString();const keep=["arabic","latin","latin-ext"];let out="/* Self-hosted fonts (SIL OFL): Alexandria, Inter Tight, IBM Plex Sans Arabic, IBM Plex Mono */\n";let n=0,bytes=0;
  for(const m of css.matchAll(/\/\* ([a-z-]+) \*\/\s*(@font-face\s*\{[^}]*\})/g)){if(!keep.includes(m[1]))continue;let blk=m[2];
    const u=blk.match(/url\((https:[^)]+)\)/)[1];const fam=blk.match(/font-family:\s*'([^']+)'/)[1].replace(/\s+/g,"-");const w=blk.match(/font-weight:\s*(\d+)/)[1];
    const buf=await get(u);const name=`${fam}-${m[1]}-${crypto.createHash("sha256").update(buf).digest("hex").slice(0,8)}.woff2`;fs.writeFileSync(path.join(OUT,name),buf);n++;bytes+=buf.length;
    out+=blk.replace(u,name)+"\n"}
  fs.writeFileSync(path.join(OUT,"fonts.css"),out);console.log("fonts",n,"files",Math.round(bytes/1024)+"KB")})();
