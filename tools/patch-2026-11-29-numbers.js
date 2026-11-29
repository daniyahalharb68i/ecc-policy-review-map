// One-off patch (kept for traceability): Arabic number agreement (عدد ومعدود).
// Plain counts use nAr(): ضابط واحد، ضابطان، 3 ضوابط، 11 ضابطًا، 100 ضابط.
// Sentences whose adjective or verb would also have to agree move to the label form «…: 3».
// In English mode nAr() returns the form the dictionary is keyed on, so translations keep working.
const fs=require('fs'),path=require('path'),B=path.join(__dirname,'..','src');
let bad=0;
function P(f,pairs){let s=fs.readFileSync(B+'/'+f,'utf8');for(const [a,b] of pairs){if(!s.includes(a)){console.log('MISSING in',f,':',a.slice(0,100));bad++;continue}s=s.split(a).join(b)}fs.writeFileSync(B+'/'+f,s);console.log('ok',f)}

fs.appendFileSync(B+'/i18n.js',`
// Arabic count phrase with number agreement: 1 → «ضابط واحد», 2 → «ضابطان», 3–10 → «3 ضوابط», 11–99 → «11 ضابطًا», 100 → «100 ضابط».
// English mode: returns "# <legacy>", the form the translation dictionary is keyed on (the Arabic is replaced anyway).
// force: always Arabic (report text chosen by the report language, not the interface language).
const AR_NOUN={ctl:["ضابط","ضابطان","ضوابط","ضابطًا",0],gap:["فجوة","فجوتان","فجوات","فجوةً",1],file:["ملف","ملفان","ملفات","ملفًا",0],
  att:["مرفق","مرفقان","مرفقات","مرفقًا",0],doc:["وثيقة","وثيقتان","وثائق","وثيقةً",1],page:["صفحة","صفحتان","صفحات","صفحةً",1],
  sub:["مكوّن","مكوّنان","مكوّنات","مكوّنًا",0],snap:["لقطة","لقطتان","لقطات","لقطةً",1],char:["حرف","حرفان","أحرف","حرفًا",0],
  risk:["خطر","خطران","مخاطر","خطرًا",0],exc:["استثناء","استثناءان","استثناءات","استثناءً",0]};
function nAr(n,k,legacy,force){const f=AR_NOUN[k];n=+n||0;const s=n.toLocaleString("en");if(U.lang==="en"&&!force)return s+" "+(legacy||f[3]);
  const r=n%100;if(n===1)return f[0]+(f[4]?" واحدة":" واحد");if(n===2)return f[1];if(r>=3&&r<=10)return s+" "+f[2];if(r>=11)return s+" "+f[3];return s+" "+f[0]}
`);

P('views.js',[
 ['`${s.paper} ضابطًا موثّقة في السياسات بلا دليل تطبيق.','`ضوابط موثّقة في السياسات بلا دليل تطبيق: ${s.paper}.'],
 ['`${late.length} وثيقة تجاوزت موعد مراجعتها','`وثائق تجاوزت موعد مراجعتها: ${late.length}'],
 ['`${p1n} فجوة في المرحلة الأولى بلا مسؤول.','`فجوات في المرحلة الأولى بلا مسؤول: ${p1n}.'],
 ['`${ne0} ضابطًا «ملتزمًا» دون أي دليل مسجّل أو مرفق.','`ضوابط «ملتزمة» دون أي دليل مسجّل أو مرفق: ${ne0}.'],
 ['`${nm} ضابطًا إلزاميًا لم تُقيَّم بعد.','`ضوابط إلزامية لم تُقيَّم بعد: ${nm}.'],
 ['${noOwn} فجوة بلا مسؤول','فجوات بلا مسؤول: ${noOwn}'],
 ['−${fun[i-1][1]-f[1]} ضابطًا بين «','−${nAr(fun[i-1][1]-f[1],"ctl")} بين «'],
 ['من ${snaps.length} لقطات محفوظة.','من ${nAr(snaps.length,"snap","لقطات")} محفوظة.'],
 ['· ${d.subs.length} مكونات فرعية','· المكونات الفرعية: ${d.subs.length}'],
 ['${subs.reduce((n,x)=>n+x.c.filter(ctlMatch).length,0)} ضابطًا مطابقًا عبر كل المكونات.','ضوابط مطابقة عبر كل المكونات: ${subs.reduce((n,x)=>n+x.c.filter(ctlMatch).length,0)}.'],
 ['${gdHave(id)} من ${g.d.length} مخرجات متوفرة','المخرجات المتوفرة: ${gdHave(id)} من ${g.d.length}'],
 ['${U.anaTxt.length.toLocaleString("en")} حرفًا${','${nAr(U.anaTxt.length,"char","حرفًا")}${'],
 ['حلّل السياسة مقابل ${n} ضابطًا','حلّل السياسة مقابل ${nAr(n,"ctl")}'],
 ['<h2>${gl.length} فجوة <span','<h2>${nAr(gl.length,"gap","فجوة")} <span'],
 ['`${miss} من ${g.d.length} مخرجات يتوقعها الدليل الإرشادي الرسمي غير متوفرة بعد.','`مخرجات يتوقعها الدليل الإرشادي الرسمي ولم تتوفر بعد: ${miss} من ${g.d.length}.'],
 ['<option value="${n}">${n} ضوابط</option>','<option value="${n}">${nAr(n,"ctl","ضوابط")}</option>'],
 ['${pool.length} ضابطًا متاحًا للعيّنة.','الضوابط المتاحة للعيّنة: ${pool.length}.'],
 ['${gapList().length} فجوة.</span>','${nAr(gapList().length,"gap","فجوة")}.</span>'],
]);
P('features.js',[['${L.length} ملف</span>','${nAr(L.length,"file","ملف")}</span>']]);
P('redact.js',[['<b class="num">${on}</b> عنصرًا سيُخفى${','العناصر التي ستُخفى: <b class="num">${on}</b>${']]);
P('events.js',[
 ['اقترح Claude ${U.anaSel.size} مكونًا.','اقترح Claude ${nAr(U.anaSel.size,"sub","مكونًا")}.'],
 ['لـ ${ids.length} ضابطًا من نتيجة التحليل','لـ ${nAr(ids.length,"ctl")} من نتيجة التحليل'],
 ['(${Object.keys(N.ctl).length} ضابطًا).','(${nAr(Object.keys(N.ctl).length,"ctl")}).'],
 ['تنبيه: ${U.anaScanned.length} صفحة بلا نص قابل للقراءة (ممسوحة ضوئيًا). ','تنبيه: صفحات بلا نص قابل للقراءة (ممسوحة ضوئيًا): ${U.anaScanned.length}. '],
 ['نسخة JSON لا تشمل ${n} مرفقًا محفوظًا في هذا المتصفح','نسخة JSON لا تشمل المرفقات المحفوظة في هذا المتصفح (${nAr(n,"att")})'],
]);
const ev=fs.readFileSync(B+'/events.js','utf8');const m=ev.match(/toast\(`حُدّثت طبقة التوثيق لـ \$\{ids\.length\} ضابطًا/);
if(m)P('events.js',[[m[0],'toast(`حُدّثت طبقة التوثيق لـ ${nAr(ids.length,"ctl")}']]);else{console.log('MISSING toast documentation layer');bad++}
P('security.js',[['(${Object.keys(N.ctl).length} ضابطًا مقيّمًا).','(الضوابط المقيّمة: ${Object.keys(N.ctl).length}).']]);
P('aiext.js',[['<b>${nHidden}</b> معلومة حساسة أُخفيت من الطلب برموز،','أُخفيت من الطلب برموز معلومات حساسة عددها <b>${nHidden}</b>،']]);
P('redact-export.js',[['msg:`${sc.length} صفحة لا تحوي نصًا قابلًا للاستخراج (ممسوحة ضوئيًا: ','msg:`صفحات لا تحوي نصًا قابلًا للاستخراج: ${sc.length} (ممسوحة ضوئيًا: ']]);
P('pdf.js',[
 ['`اعتماد معالجة ${crit} خطرًا حرجًا وتخصيص الموارد لها.`','`اعتماد معالجة المخاطر الحرجة (${crit}) وتخصيص الموارد لها.`'],
 ['`تعيين مسؤولين لـ ${p1n} فجوة في المرحلة الأولى (0–30 يومًا).`','`تعيين مسؤولين لفجوات المرحلة الأولى (${p1n}) خلال 0–30 يومًا.`'],
 ['`${s.paper} ضابطًا موثّقة دون دليل تطبيق: توجيه الإدارات بتطبيقها.`','`ضوابط موثّقة دون دليل تطبيق (${s.paper}): توجيه الإدارات بتطبيقها.`'],
 ['`${late} وثيقة تجاوزت موعد مراجعتها: اعتماد تحديثها.`','`وثائق تجاوزت موعد مراجعتها (${late}): اعتماد تحديثها.`'],
 ['`${expd} استثناء منتهٍ: تجديده أو إغلاقه.`','`استثناءات منتهية (${expd}): تجديدها أو إغلاقها.`'],
]);
P('analytics.js',[['(${last.n} فجوة)','(${nAr(last.n,"gap","فجوة")})']]);

// English for the reworded sentences (keys: Arabic with numbers as #)
fs.appendFileSync(B+'/dict-supa.js',`
Object.assign(I18N.d,{
"ضوابط موثّقة في السياسات بلا دليل تطبيق: #. هذا أول ما يلتقطه المدقق.":"Controls documented in policy with no evidence of implementation: #. This is the first thing an auditor catches.",
"وثائق تجاوزت موعد مراجعتها: # (الضابط # يشترط المراجعة على فترات مخطط لها).":"Documents past their review date: # (control # requires review at planned intervals).",
"فجوات في المرحلة الأولى بلا مسؤول: #.":"Phase-1 gaps without an owner: #.",
"ضوابط إلزامية لم تُقيَّم بعد: #.":"Mandatory controls not assessed yet: #.",
"فجوات بلا مسؤول: #":"Gaps without an owner: #",
"# من # مُقيَّم · المكونات الفرعية: #":"# of # assessed · Subdomains: #",
"ضوابط مطابقة عبر كل المكونات: #.":"Matching controls across all domains: #.",
"المخرجات المتوفرة: # من #":"Deliverables available: # of #",
"مخرجات يتوقعها الدليل الإرشادي الرسمي ولم تتوفر بعد: # من #.":"Deliverables expected by the official guide and not available yet: # of #.",
"الضوابط المتاحة للعيّنة: #.":"Controls available for sampling: #.",
"العناصر التي ستُخفى:":"Items to be hidden:",
"الضوابط المقيّمة: #":"assessed controls: #"
});
`);
console.log(bad?bad+' MISSING':'all applied');
