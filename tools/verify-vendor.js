// Checks that every vendored file matches the pinned SRI hash in src/pdf.js (exit 1 on any mismatch).
const fs=require('fs'),path=require('path'),crypto=require('crypto');const R=path.join(__dirname,'..');
const src=fs.readFileSync(R+'/src/pdf.js','utf8');const SRI=JSON.parse(src.match(/const SRI=(\{[^}]*\})/)[1]);const ALT=JSON.parse(src.match(/const LIB_ALT=(.*);\r?\n/)[1]);
let bad=0;for(const [u,a] of Object.entries(ALT)){const f=R+'/docs/vendor/'+a.local;const h="sha384-"+crypto.createHash('sha384').update(fs.readFileSync(f)).digest('base64');const ok=h===SRI[u];if(!ok)bad++;console.log(ok?"OK  ":"BAD ",a.local)}
process.exit(bad?1:0);
