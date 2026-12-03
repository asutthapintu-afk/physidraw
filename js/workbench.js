/* PhysiDraw — workbench layer (loaded last).
   Header actions (File menu, Copy image, Export), library category selector and jump-to-category,
   grouped tool rail, focus mode ("ขยายพื้นที่วาด"), question/answer views, copy fidelity. */
"use strict";
(function(){
const ICN=(d,w=17,sw=1.9)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

/* ================= copy & export fidelity: embed the diagram font into PNG renders ================= */
const FONT_FILES=[[400,'thai','U+02D7,U+0303,U+0331,U+0E01-0E5B,U+200C-200D,U+25CC'],[400,'latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
  [700,'thai','U+02D7,U+0303,U+0331,U+0E01-0E5B,U+200C-200D,U+25CC'],[700,'latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']];
let fontCSS=null;
function loadFontCSS(){if(fontCSS)return fontCSS;if(location.protocol==='file:')return fontCSS=Promise.resolve('');fontCSS=Promise.all(FONT_FILES.map(([w,sub,ur])=>fetch(`fonts/ibm-plex-sans-thai-${sub}-${w}-normal.woff2`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(buf=>{let b='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
    return `@font-face{font-family:'IBM Plex Sans Thai';font-weight:${w};font-style:normal;src:url(data:font/woff2;base64,${btoa(b)}) format('woff2');unicode-range:${ur}}`;}))).then(a=>a.join('')).catch(()=>'');return fontCSS;}
function embedFonts(svg){if(!/<text/.test(svg))return Promise.resolve(svg);const t=new Promise(r=>setTimeout(()=>r(''),3000));
  return Promise.race([loadFontCSS(),t]).then(css=>css?svg.replace(/(<svg[^>]*>)/,`$1<defs><style>${css}</style></defs>`):svg);}
/* tag PNGs with their resolution (96 dpi × scale) so PowerPoint / Word paste them at the diagram's natural size instead of a giant 72-dpi picture */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc32=u=>{let c=0xffffffff;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xffffffff)>>>0;};
function withDpi(blob,dpi){return blob.arrayBuffer().then(buf=>{const u=new Uint8Array(buf);if(u.length<33||u[12]!==73||u[13]!==72)return blob;/* IHDR first */
  const ppm=Math.round(dpi/0.0254),ch=new Uint8Array(21),dv=new DataView(ch.buffer);dv.setUint32(0,9);ch.set([112,72,89,115],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);ch[16]=1;dv.setUint32(17,crc32(ch.subarray(4,17)));
  const out=new Uint8Array(u.length+21);out.set(u.subarray(0,33),0);out.set(ch,33);out.set(u.subarray(33),54);return new Blob([out],{type:'image/png'});}).catch(()=>blob);}
const rawToPng=svgToPng;svgToPng=(svg,w,h,scale)=>embedFonts(svg).then(s=>rawToPng(s,w,h,scale)).then(r=>withDpi(r.blob,96*scale).then(b=>Object.assign(r,{blob:b})));
setTimeout(loadFontCSS,1200);

function flash(btn,txt){if(!btn)return;const l=btn.querySelector('.lbl');if(!l)return;const o=l.textContent;l.textContent=txt;btn.classList.add('done');setTimeout(()=>{l.textContent=o;btn.classList.remove('done');},1600);}
/* Copy what the board shows (question/answer view, colour/mono) — never selection boxes or tools */
function copyImage(){if(!doc.objects.length){toast('ยังไม่มีอะไรบนแผ่นงานให้คัดลอก');return;}
  const{svg,w,h}=buildSVG(ex.area,ex.bg);const p=svgToPng(svg,w,h,ex.scale).then(r=>r.blob);
  if(navigator.clipboard&&window.ClipboardItem){navigator.clipboard.write([new ClipboardItem({'image/png':p})]).then(()=>{toast(`คัดลอกภาพแล้ว${modeName()} — กด ⌘V / Ctrl+V ใน PowerPoint หรือ Word`);flash($('#btnCopy'),'คัดลอกแล้ว ✓');})
    .catch(()=>p.then(b=>{directDownload(fname('png'),b);toast('เบราว์เซอร์นี้ไม่อนุญาตให้คัดลอกรูป จึงดาวน์โหลดเป็นไฟล์ PNG แทน');}));}
  else p.then(b=>{directDownload(fname('png'),b);toast('เบราว์เซอร์นี้คัดลอกรูปไม่ได้ จึงดาวน์โหลดเป็นไฟล์ PNG แทน');});}
const modeName=()=>{const q=hasQA()?((doc.view||'a')==='q'?'โจทย์':'เฉลย'):'';const m=toneNow()==='mono'?'ขาวดำ':'';return [q,m].filter(Boolean).length?' ('+[q,m].filter(Boolean).join(' · ')+')':'';};
copyPngQuick=copyImage;
$('#btnCopy').onclick=copyImage;

/* ================= File menu ================= */
function saveJson(){const data=JSON.stringify(doc);if(DL){DL.save({filename:fname('json'),data}).then(()=>toast('บันทึกไฟล์แล้ว — เปิดแก้ต่อได้จากเมนูไฟล์ › เปิดไฟล์')).catch(e=>{if(e&&e.code==='declined')return;directDownload(fname('json'),data);});}else directDownload(fname('json'),data);}
const fm=document.createElement('div');fm.className='menu';fm.id='fileMenu';document.body.appendChild(fm);
function openMenu(btn,items){fm.innerHTML=items.map(it=>it==='-'?'<hr>':it[0]==='#'?`<div class="mh">${it.slice(1)}</div>`:`<button class="mi" data-fm="${it[0]}">${ICN(it[2]||'',16)}<span>${it[1]}</span>${it[3]?`<kbd>${it[3]}</kbd>`:''}</button>`).join('');
  fm.classList.add('show');const r=btn.getBoundingClientRect(),m=fm.getBoundingClientRect();let x=r.left;if(x+m.width>innerWidth-8)x=innerWidth-m.width-8;fm.style.left=Math.max(8,x)+'px';fm.style.top=(r.bottom+6)+'px';}
const FILE_ITEMS=()=>[...(doc.tpl&&TPL.some(t=>t[0]===doc.tpl)?[['restart',`เริ่มใหม่จากแม่แบบ “${esc(doc.tpl)}”`,'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'],'-']:[]),['new','แผ่นงานใหม่','<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M12 12v6M9 15h6"/>'],['open','เปิดไฟล์ (.json)…','<path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-8l-2-3H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1z"/>','Ctrl+O'],
  ['save','บันทึกไฟล์ไว้แก้ต่อ (.json)','<path d="M5 3h11l3 3v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M8 3v5h8V3M8 21v-7h8v7"/>','Ctrl+S'],'-',['img','แทรกรูปภาพ…','<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'],['export','ส่งออก PNG / SVG…','<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>']];
$('#btnFile').addEventListener('click',e=>{e.stopPropagation();if(fm.classList.contains('show')){fm.classList.remove('show');return;}openMenu(e.currentTarget,FILE_ITEMS());});
const ACT={new:()=>$('#btnNew').click(),open:()=>$('#fileJson').click(),save:saveJson,img:()=>$('#fileImg').click(),export:()=>openExport(),copy:copyImage,tpl:()=>openTpl(libSubj),focus:()=>toggleFocus(),layers:()=>{if(isMobile())openSheet('layers');else setSideTab('layers');},
    q:()=>setView('q'),a:()=>setView('a'),mono:()=>{doc.style=doc.style==='mono'?undefined:'mono';ex.tone='board';saveEx();syncStyleSw();render();commit();}};
fm.addEventListener('click',e=>{const b=e.target.closest('[data-fm]');if(!b)return;fm.classList.remove('show');const f=ACT[b.dataset.fm];if(f)f();});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#fileMenu')&&!e.target.closest('#btnFile')&&!e.target.closest('#btnMore')&&!e.target.closest('#btnCopyMore'))fm.classList.remove('show');});
/* phone "more" menu: replace the old handler with the full list */
const oldMore=$('#btnMore');const more=oldMore.cloneNode(true);oldMore.replaceWith(more);
more.addEventListener('click',e=>{e.stopPropagation();const items=['#ไฟล์',...FILE_ITEMS(),'-',['tpl','แม่แบบ','<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'],['mono',doc.style==='mono'?'แสดงแบบสี':'แสดงแบบขาวดำ','<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>']];
  if(hasQA())items.push(['q','มุมมองโจทย์','<path d="M9 9a3 3 0 1 1 3 3v2M12 18h0"/>'],['a','มุมมองเฉลย','<path d="m5 12 5 5 9-10"/>']);items.push(['layers','เลเยอร์','<path d="M12 3 2 8l10 5 10-5z"/><path d="m2 13 10 5 10-5"/>']);openMenu(e.currentTarget,items);});
addEventListener('keydown',e=>{const mod=e.ctrlKey||e.metaKey;if(mod&&!e.shiftKey&&(e.key==='s'||e.key==='S')){e.preventDefault();saveJson();}if(mod&&!e.shiftKey&&(e.key==='o'||e.key==='O')&&!inField()){e.preventDefault();$('#fileJson').click();}},true);

/* ================= question / answer views ================= */
const hasQA=()=>doc.objects.some(o=>o.show==='q'||o.show==='a');
function setView(v){doc.view=v;sel=sel.filter(id=>{const o=byId(id);return o&&qaVisible(o);});render();renderPanel();queueSave();toast(v==='q'?'มุมมองโจทย์ — ซ่อนส่วนเฉลย (ภาพที่คัดลอกจะเป็นแบบนี้)':'มุมมองเฉลย — แสดงครบทุกส่วน');}
function updQA(){const w=$('#qaSw');if(!w)return;const on=hasQA();w.hidden=!on;if(on)w.querySelectorAll('[data-qa]').forEach(b=>b.classList.toggle('on',b.dataset.qa===(doc.view||'a')));}
$('#qaSw').addEventListener('click',e=>{const b=e.target.closest('[data-qa]');if(b)setView(b.dataset.qa);});
const baseRender=render;render=function(){baseRender.apply(this,arguments);updQA();};

/* ================= library: full-name category selector, breadcrumb, jump to a template's category ================= */
const countIn=c=>LIB.filter(d=>!d.legacy&&(d.cat===c||(d.also&&d.also.includes(c)))).length;
buildChips=function(){const sel_=$('#catSel');if(!sel_)return;const cats=subjCats();const subjName=(SUBJ.find(s=>s[0]===libSubj)||[])[1]||'';
  sel_.innerHTML=`<option value="all">ทุกหมวดใน${subjName}</option>`+cats.map(([c,n])=>`<option value="${c}">${n} (${countIn(c)})</option>`).join('');
  if(libFilter!=='all'&&!cats.some(c=>c[0]===libFilter))libFilter='all';sel_.value=libFilter;};
$('#catSel').addEventListener('change',e=>{libFilter=e.target.value;rememberCat();buildLib();$('#libbody').scrollTop=0;});
const baseBuildLib=buildLib;buildLib=function(){baseBuildLib.apply(this,arguments);const q=($('#q').value||'').trim();const s=$('#catSel');if(s&&s.value!==libFilter)s.value=libFilter;
  if(!q&&libFilter!=='all'){const subj=(SUBJ.find(s=>s[0]===libSubj)||[])[1]||'';const cat=(CATS.find(c=>c[0]===libFilter)||[])[1]||'';$('#libbody').insertAdjacentHTML('afterbegin',`<div class="crumb"><b>${esc(subj)}</b>›<b>${esc(cat)}</b><button data-allcats>ดูทุกหมวด</button></div>`);}};
$('#libbody').addEventListener('click',e=>{if(e.target.closest('[data-allcats]')){libFilter='all';rememberCat();buildChips();buildLib();}},true);
$('#subj').addEventListener('click',e=>{if(e.target.closest('[data-s]'))setTimeout(rememberCat,0);});
/* the library remembers the last subject + category the user looked at (libStore.subj / libStore.cat) */
function rememberCat(){libStore.subj=libSubj;libStore.cat=libFilter;try{saveLibStore();}catch(e){}}
window.rememberCat=rememberCat;
function jumpLib(subj,cat,keep=true){libSubj=subj;libFilter=cat||'all';if(keep)rememberCat();$('#q').value='';buildSubj();buildChips();buildLib();$('#libbody').scrollTop=0;}
window.jumpLib=jumpLib;
function dominantCat(d){const n={};d.objects.forEach(o=>{if(o.type!=='shape'||!DEF[o.key])return;const c=DEF[o.key].cat;if(!c||catSubj(c)==='shared')return;n[c]=(n[c]||0)+1;});let best=null;for(const c in n)if(!best||n[c]>n[best])best=c;return best;}
let tplPicked=null;$('#tgrid').addEventListener('click',e=>{const b=e.target.closest('[data-t]');tplPicked=b?TPL[+b.dataset.t]:null;},true);
window.afterDocLoad=function(kind){const c=dominantCat(doc);if(kind==='template'&&tplPicked){doc.tpl=tplPicked[0];if(c)doc.tplCat=c;queueSave();}if(c)jumpLib(catSubj(c),c);updQA();if(hasQA())setTimeout(()=>tip('แผนภาพนี้มีมุมมอง “โจทย์ / เฉลย” — สลับได้ที่แถบด้านบน'),400);};
/* a saved project that knows its template's category opens the library there; older files simply open as before */
const validCat=c=>!!c&&CATS.some(x=>x[0]===c);
const baseOpenJson=openJsonFile;openJsonFile=function(f){const n0=doc;baseOpenJson(f);let k=0;const t=setInterval(()=>{if(doc!==n0||++k>40){clearInterval(t);updQA();if(doc!==n0&&validCat(doc.tplCat))jumpLib(catSubj(doc.tplCat),doc.tplCat);}},50);};

/* ================= tool rail: common tools first, specialised tools in named groups ================= */
const GROUPS=[['light','รังสีแสง',[['ray','รังสีแสง'],['dashed','เส้นประ / แกนมุขสำคัญ'],['double','ลูกศรบอกระยะ']]],
  ['wire','สายไฟ',[['wire_s','สายไฟเส้นตรง','W'],['wire','สายไฟหักมุมฉาก','E']]],
  ['lines','เส้นอื่น ๆ',[['curve','ลูกศรโค้ง'],['leader','เส้นชี้ป้ายกำกับ'],['spring','สปริง'],['wave','คลื่น / โฟตอน']]],
  ['meas','วัดและกราฟ',[['measure','วัดระยะ','M'],['angle','วัดมุม','Q'],['@graph','แทรกกราฟจากสูตร']]]];
const lastIn={};GROUPS.forEach(([g,,t])=>lastIn[g]=t[0][0]);
const icoFor=k=>k==='@graph'?ICON.graph:ICON[k];
buildRail=function(){const t=(k,lab,title)=>`<button class="ib tl" data-tool="${k}" title="${title}">${IC(ICON[k],19)}<span>${lab}</span></button>`;
  let h=t('select','เลือก','เลือก / ย้าย (V)')+t('hand','เลื่อน','เลื่อนมุมมอง (H หรือกด Space ค้าง)')+t('text','ข้อความ','ข้อความ (T)')+t('line','เส้น','เส้นตรง (L)')+t('arrow','ลูกศร','ลูกศร / เวกเตอร์แรง (A)')+'<div class="rsep"></div>';
  GROUPS.forEach(([g,name])=>{h+=`<button class="ib tl grp" data-grp="${g}" title="${name} — แตะเพื่อเลือกเครื่องมือ">${IC(icoFor(lastIn[g]),19)}<span>${name}</span><i class="chev"></i></button>`;});
  h+=`<button class="ib tl grp grpall" data-grp="all" title="เครื่องมือเฉพาะบท: รังสีแสง · สายไฟ · เส้นอื่น ๆ · วัดและกราฟ">${IC('<path d="M4 6h16M4 12h16M4 18h10"/>',19)}<span>เฉพาะบท</span><i class="chev"></i></button>`;
  $('#rail').innerHTML=h;railSync(tool);if(window.fitToolrow)fitToolrow();};
const fly=document.createElement('div');fly.className='flyout';fly.id='railFly';$('#wrap').appendChild(fly);
function openFly(btn,g){const GS=g==='all'?GROUPS:GROUPS.filter(x=>x[0]===g);if(!GS.length)return;
  fly.innerHTML=GS.map(G=>`<h6>${G[1]}</h6>`+G[2].map(([k,n,key])=>`<button data-ft="${k}" class="${tool===k?'on':''}">${IC(icoFor(k),18)}<span>${n}</span>${key?`<small>${key}</small>`:''}</button>`).join('')).join('');fly.dataset.g=g;fly.classList.add('show');fly.classList.toggle('multi',g==='all');
  const wr=$('#wrap').getBoundingClientRect(),r=btn.getBoundingClientRect(),horiz=getComputedStyle($('#rail')).flexDirection==='row';
  if(horiz){fly.style.left=Math.min(r.left-wr.left,wr.width-230)+'px';fly.style.top=(r.bottom-wr.top+6)+'px';}else{fly.style.left=(r.right-wr.left+8)+'px';fly.style.top=Math.min(r.top-wr.top,wr.height-fly.offsetHeight-8)+'px';}}
$('#rail').addEventListener('click',e=>{const b=e.target.closest('[data-grp]');if(!b)return;e.stopPropagation();if(fly.classList.contains('show')&&fly.dataset.g===b.dataset.grp){fly.classList.remove('show');return;}openFly(b,b.dataset.grp);},true);
fly.addEventListener('click',e=>{const b=e.target.closest('[data-ft]');if(!b)return;const k=b.dataset.ft;fly.classList.remove('show');if(k==='@graph'){insertGraph(viewCenter());return;}const G=GROUPS.find(x=>x[2].some(t=>t[0]===k));if(G)lastIn[G[0]]=k;setTool(k);buildRail();});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#railFly')&&!e.target.closest('[data-grp]'))fly.classList.remove('show');});
window.railSync=function(t){const all=document.querySelector('#rail [data-grp=all]');if(all)all.classList.toggle('on',GROUPS.some(G=>G[2].some(x=>x[0]===t)));
  document.querySelectorAll('#rail [data-grp]:not([data-grp=all])').forEach(b=>{const G=GROUPS.find(x=>x[0]===b.dataset.grp);const inG=G&&G[2].some(x=>x[0]===t);b.classList.toggle('on',!!inG);
    if(inG&&lastIn[G[0]]!==t){lastIn[G[0]]=t;b.querySelector('svg').outerHTML=IC(icoFor(t),19);}});};

/* ================= focus mode: fold the side panels and fit the sheet; restore on exit ================= */
let prevView=null;
function toggleFocus(){const on=!document.body.classList.contains('focus');const b=$('#btnFocus');
  if(on){prevView={...view};if(typeof openSheet==='function')openSheet(null);document.body.classList.add('focus');b.classList.add('on');b.querySelector('.lbl').textContent='ออกจากโหมดขยาย';requestAnimationFrame(()=>requestAnimationFrame(()=>{fit();renderOverlay();}));tip('โหมดขยายพื้นที่วาด — กดปุ่มเดิมหรือ Esc เพื่อกลับ');}
  else{document.body.classList.remove('focus');b.classList.remove('on');b.querySelector('.lbl').textContent='ขยายพื้นที่วาด';requestAnimationFrame(()=>requestAnimationFrame(()=>{if(prevView){Object.assign(view,prevView);applyView();}renderOverlay();}));}}
window.toggleFocus=toggleFocus;
$('#btnFocus').onclick=toggleFocus;
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus')&&!sel.length&&!inField()&&!drag)toggleFocus();});

/* remember which folded sections are open while the panel re-renders */
$('#props').addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches('details.adv'))ADVOPEN[d.dataset.adv]=d.open;},true);

/* first paint: restore the category the user chose last; if none was saved, use the open work's template category */
let painted=false;
function firstPaint(){if(painted)return;painted=true;
  const sv=libStore.cat;
  if(sv&&(sv==='all'||sv==='_fav'||validCat(sv))){const subj=libStore.subj&&SUBJ.some(s=>s[0]===libStore.subj)?libStore.subj:libSubj;libSubj=validCat(sv)&&catSubj(sv)!=='shared'?catSubj(sv):subj;libFilter=sv;}
  else{const c=validCat(doc&&doc.tplCat)?doc.tplCat:(doc&&doc.tpl?dominantCat(doc):null);if(c){libSubj=catSubj(c);libFilter=c;}}
  buildSubj();buildRail();buildChips();buildLib();updQA();}
document.addEventListener('DOMContentLoaded',()=>setTimeout(firstPaint,0));
if(document.readyState!=='loading')setTimeout(firstPaint,0);


/* ====================================================================================
   Round 1 (spec §5–§7): favourites view, selection name chip, inline label editor,
   copy split-button, export presets (slide / exam), template search
   ==================================================================================== */

/* ---------- export settings: remembered, shared by "คัดลอกภาพ" and the export window ---------- */
Object.assign(ex,{tone:'board',bg:true,white:false});
try{const sv=JSON.parse(localStorage.getItem('physidraw.ex')||'null');if(sv)for(const k of['area','scale','tone','bg','white'])if(k in sv)ex[k]=sv[k];}catch(e){}
function saveEx(){try{localStorage.setItem('physidraw.ex',JSON.stringify({area:ex.area,scale:ex.scale,tone:ex.tone,bg:ex.bg,white:ex.white}));}catch(e){}}
const toneNow=()=>ex.tone==='board'?(doc.style==='mono'?'mono':'color'):ex.tone;
const baseBuild=buildSVG;
buildSVG=function(area,bg){const st=doc.style,b0=doc.bg;doc.style=toneNow()==='mono'?'mono':undefined;if(ex.white&&bg)doc.bg='#ffffff';try{return baseBuild(area,bg);}finally{doc.style=st;doc.bg=b0;}};
const settingsText=()=>`PNG ${toneNow()==='mono'?'ขาวดำ':'สี'} · ${ex.scale}×${ex.white&&ex.bg?' · พื้นขาว':ex.bg?'':' · พื้นโปร่งใส'}${hasQA()?' · '+((doc.view||'a')==='q'?'โจทย์':'เฉลย'):''}`;
/* the board's colour / mono switch is the latest choice → copies follow it again */
$('#styleSw').addEventListener('click',e=>{if(e.target.closest('[data-st]')){ex.tone='board';saveEx();}},true);

/* export window: presets + tone + note about the question/answer view */
const exL=$('#exFmt').closest('.sec');
exL.insertAdjacentHTML('beforebegin',`<div class="presets" id="exPre"><button data-pre="slide"><b>สำหรับสไลด์</b><span>PNG สี · 3×</span></button><button data-pre="exam"><b>สำหรับข้อสอบ</b><span>PNG ขาวดำ · 3× · พื้นขาว</span></button></div><div class="exmode" id="exMode"></div>`);
$('#exArea').closest('.sec').insertAdjacentHTML('beforebegin',`<div class="sec" style="padding:0 0 12px;border:none" id="exToneSec"><h5>สีของภาพ</h5><div class="seg" id="exTone"><button data-v="board">ตามกระดาน</button><button data-v="color">สี</button><button data-v="mono">ขาวดำ</button></div></div>`);
$('#exBg').closest('.sec').insertAdjacentHTML('beforeend',`<label class="chk" style="margin-top:6px"><input type="checkbox" id="exWhite"> ใช้พื้นขาวเสมอ (เหมาะกับข้อสอบ/เอกสารพิมพ์)</label>`);
function syncExUI(){const seg=(id,v)=>$(id).querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v==String(v)));seg('#exFmt',ex.fmt);seg('#exArea',ex.area);seg('#exScale',ex.scale);seg('#exTone',ex.tone);
  $('#exBg').checked=ex.bg;$('#exWhite').checked=ex.white;$('#exWhite').disabled=!ex.bg;$('#exToneSec').style.display=ex.fmt==='json'?'none':'';
  const isSlide=ex.fmt==='png'&&toneNow()==='color'&&ex.scale===3,isExam=ex.fmt==='png'&&toneNow()==='mono'&&ex.scale===3&&ex.bg&&ex.white;
  $('#exPre').querySelector('[data-pre=slide]').classList.toggle('on',isSlide&&!isExam);$('#exPre').querySelector('[data-pre=exam]').classList.toggle('on',isExam);
  $('#exMode').innerHTML=hasQA()?`ภาพจะใช้มุมมองที่แสดงบนกระดานตอนนี้: <b>${(doc.view||'a')==='q'?'โจทย์':'เฉลย'}</b> — สลับได้ที่แถบด้านบน`:'ภาพจะเป็นตามที่เห็นบนกระดาน (ไม่มีกรอบเลือกหรือปุ่มเครื่องมือติดไปด้วย)';}
$('#exPre').addEventListener('click',e=>{const b=e.target.closest('[data-pre]');if(!b)return;ex.fmt='png';ex.scale=3;
  if(b.dataset.pre==='slide'){ex.tone='color';ex.white=false;ex.bg=doc.bg!=='transparent';}else{ex.tone='mono';ex.bg=true;ex.white=true;}saveEx();syncExUI();refreshExport();});
$('#exTone').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ex.tone=b.dataset.v;saveEx();syncExUI();refreshExport();});
for(const id of['#exFmt','#exArea','#exScale'])$(id).addEventListener('click',()=>setTimeout(()=>{saveEx();syncExUI();},0));
$('#exBg').addEventListener('change',()=>{ex.bg=$('#exBg').checked;saveEx();syncExUI();});
$('#exWhite').addEventListener('change',()=>{ex.white=$('#exWhite').checked;saveEx();syncExUI();refreshExport();});
openExport=function(){$('#mExp').classList.add('show');syncExUI();refreshExport();};
$('#btnExport').onclick=()=>openExport();
$('#exCopyImg').onclick=()=>{closeModals();copyImage();};

/* copy split-button: the arrow offers download PNG from the same spot */
const cb=$('#btnCopy'),split=document.createElement('div');split.className='splitbtn';cb.replaceWith(split);split.appendChild(cb);
split.insertAdjacentHTML('beforeend',`<button class="btn pri" id="btnCopyMore" title="ดาวน์โหลด PNG / ตั้งค่าภาพ" aria-label="ตัวเลือกการคัดลอก">${ICN('<path d="m6 9 6 6 6-6"/>',13,2.6)}</button>`);
function downloadPng(){if(!doc.objects.length){toast('ยังไม่มีอะไรบนแผ่นงาน');return;}const{svg,w,h}=buildSVG(ex.area,ex.bg);svgToPng(svg,w,h,ex.scale).then(r=>{directDownload(fname('png'),r.blob);});}
Object.assign(ACT,{dlpng:downloadPng,exset:()=>openExport(),restart:()=>{const t=TPL.find(t=>t[0]===doc.tpl);if(!t)return;const keep=doc.view;doc=t[2]();doc.tpl=t[0];tcache={};sel=[];$('#docname').value=doc.name;syncStyleSw();render();renderPanel();fit();commit();afterDocLoad('restart');toast('เริ่มใหม่จากแม่แบบต้นฉบับแล้ว — กด ย้อนกลับ ได้ถ้าเปลี่ยนใจ');}});
$('#btnCopyMore').addEventListener('click',e=>{e.stopPropagation();if(fm.classList.contains('show')&&fm.dataset.k==='copy'){fm.classList.remove('show');return;}
  openMenu(e.currentTarget,['#ใช้ค่าล่าสุด: '+settingsText(),['copy','คัดลอกภาพ','<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>','Ctrl+Shift+C'],['dlpng','ดาวน์โหลด PNG','<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>'],'-',['exset','ตั้งค่าภาพ / สไลด์ / ข้อสอบ…','<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>']]);
  fm.dataset.k='copy';const r=e.currentTarget.getBoundingClientRect(),m=fm.getBoundingClientRect();fm.style.left=Math.max(8,r.right-m.width)+'px';});
$('#btnFile').addEventListener('click',()=>{fm.dataset.k='file';});

/* ---------- library: favourites view ---------- */
const favCount=()=>libStore.fav.filter(k=>DEF[k]).length;
const chips0=buildChips;
buildChips=function(){chips0();const s=$('#catSel');if(!s)return;s.insertAdjacentHTML('afterbegin',`<option value="_fav">★ รายการโปรด (${favCount()})</option>`);
  s.querySelector('option[value=all]').before(s.querySelector('option[value=_fav]'));if(libFilter==='_fav')s.value='_fav';};
const lib1=buildLib;
buildLib=function(){const q=($('#q').value||'').trim();if(libFilter!=='_fav'||q){lib1();return;}
  const ds=libStore.fav.map(k=>DEF[k]).filter(Boolean);
  $('#libbody').innerHTML=`<div class="crumb"><b>★ รายการโปรด</b><button data-allcats>ดูทุกหมวด</button></div>`+(ds.length?`<div class="grid3">${ds.map(card).join('')}</div>`:'')+
    `<div class="libnote">${ds.length?'แตะดาวที่มุมการ์ดอีกครั้งเพื่อเอาออกจากรายการโปรด':'ยังไม่มีอุปกรณ์โปรด — แตะ ☆ ที่มุมการ์ดอุปกรณ์ที่สอนประจำ แล้วจะมารวมอยู่ที่นี่'}</div>`;};
$('#libbody').addEventListener('click',e=>{if(e.target.closest('[data-fav]'))setTimeout(()=>{const v=libFilter;buildChips();$('#catSel').value=v;},0);});

/* ---------- selection: name chip + "แก้ป้าย" ---------- */
const chip=document.createElement('div');chip.className='selchip';chip.id='selChip';$('#wrap').appendChild(chip);
const ed=document.createElement('div');ed.className='ledit';ed.id='lblEdit';$('#wrap').appendChild(ed);
const editable=o=>o&&!o.lock&&(o.type==='text'||o.type==='shape'||o.type==='line'||o.type==='image');
function elRect(ids){const wr=$('#wrap').getBoundingClientRect();let r=null;for(const id of ids){const g=document.querySelector(`#content g[data-id="${id}"]`);if(!g)continue;const b=g.getBoundingClientRect();if(!b.width&&!b.height)continue;
  r=r?{l:Math.min(r.l,b.left),t:Math.min(r.t,b.top),R:Math.max(r.R,b.right),B:Math.max(r.B,b.bottom)}:{l:b.left,t:b.top,R:b.right,B:b.bottom};}
  return r&&{l:r.l-wr.left,t:r.t-wr.top,r:r.R-wr.left,b:r.B-wr.top,W:wr.width,H:wr.height};}
function placeChip(){const objs=selObjs();if(!objs.length||drag||ed.classList.contains('show')){chip.classList.remove('show');return;}
  const one=objs.length===1,grp=!one&&isOneGroup();if(!one&&!grp){chip.classList.remove('show');return;}
  const o=objs[0],r=elRect(objs.map(o=>o.id));if(!r){chip.classList.remove('show');return;}
  const name=grp?groupName(o.g):objName(o);const canEd=one&&editable(o);
  chip.innerHTML=`<span class="nm">${esc(name)}</span>${canEd?`<button data-led>${ICN('<path d="M4 20h4L19 9l-4-4L4 16z"/>',13,2.2)}${o.type==='text'?'แก้ข้อความ':'แก้ป้าย'}</button>`:''}`;
  chip.classList.add('show');const cw=chip.offsetWidth,ch=chip.offsetHeight;let x=Math.min(Math.max(8,r.l),r.W-cw-8),y=r.b+10+ch;
  if(y>r.H-8)y=Math.max(ch+8,r.t-(COARSE()?44:34));chip.style.left=x+'px';chip.style.top=y+'px';}
chip.addEventListener('pointerdown',e=>e.stopPropagation());
chip.addEventListener('click',e=>{if(e.target.closest('[data-led]'))openLabelEditor(selObjs()[0]);});
const ro=renderOverlay;renderOverlay=function(){ro.apply(this,arguments);placeChip();};
const av=applyView;applyView=function(){av.apply(this,arguments);placeChip();if(ed.classList.contains('show'))placeEditor();};
addEventListener('resize',()=>placeChip());

/* inline editor: Enter = confirm, Escape = cancel this edit, tapping elsewhere = confirm */
let edObj=null,edOrig='';
function placeEditor(){if(!edObj)return;const r=elRect([edObj.id]);if(!r)return;const w=ed.offsetWidth,h=ed.offsetHeight;
  let x=(r.l+r.r)/2,y=edObj.type==='text'?(r.t+r.b)/2:r.t-h/2-6;x=Math.min(Math.max(w/2+8,x),r.W-w/2-8);y=Math.min(Math.max(h/2+8,y),r.H-h/2-8);ed.style.left=x+'px';ed.style.top=y+'px';}
function openLabelEditor(o){if(!editable(o))return;edObj=o;const isT=o.type==='text';edOrig=isT?String(o.text||''):String(o.label||'');
  ed.innerHTML=(isT?`<textarea rows="${Math.min(5,edOrig.split('\n').length)}"></textarea>`:'<input type="text" enterkeyhint="done" autocomplete="off">')+`<small>${isT?'Enter ตกลง · Shift+Enter ขึ้นบรรทัดใหม่':'Enter ตกลง'} · Esc ยกเลิก<br>ตัวห้อยพิมพ์ <code>R_1</code> หรือ <code>v_{0}</code></small>`;
  const f=ed.firstChild;f.value=edOrig;ed.style.width=Math.max(200,Math.min(420,(edOrig.length+6)*10))+'px';ed.classList.add('show');chip.classList.remove('show');placeEditor();
  f.addEventListener('keydown',k=>{k.stopPropagation();if(k.key==='Enter'&&!(isT&&k.shiftKey)&&!k.isComposing){k.preventDefault();closeEditor(true);}else if(k.key==='Escape'){k.preventDefault();closeEditor(false);}});
  f.addEventListener('input',()=>{const v=f.value;if(isT)o.text=v;else o.label=v;tcache={};render();placeEditor();});
  f.addEventListener('blur',()=>{if(ed.classList.contains('show'))closeEditor(true);});
  setTimeout(()=>{f.focus();f.select();},20);}
function closeEditor(ok){const o=edObj;if(!o)return;const f=ed.firstChild;const v=f?f.value:edOrig;edObj=null;ed.classList.remove('show');
  if(o.type==='text'){o.text=ok?v:edOrig;if(!ok)o.text=edOrig;}else o.label=ok?v:edOrig;tcache={};render();renderPanel();
  if(ok&&v!==edOrig){commit();toast(o.type==='text'?'แก้ข้อความแล้ว':'แก้ป้ายแล้ว');}placeChip();}
window.openLabelEditor=openLabelEditor;
/* double-click (or double-tap) opens the inline editor instead of jumping to the side panel */
let dblFlag=false;stage.addEventListener('dblclick',()=>{dblFlag=true;setTimeout(()=>dblFlag=false,80);},true);
const fp=focusPanel;focusPanel=function(which,all){if(dblFlag){const o=selObjs()[0];if(sel.length===1&&editable(o)){dblFlag=false;openLabelEditor(o);return;}}return fp.apply(this,arguments);};
/* Enter or F2 on a selected object starts editing too */
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key==='F2')&&!inField()&&sel.length===1&&!document.querySelector('.modal.show')){const o=selObjs()[0];if(editable(o)){e.preventDefault();e.stopPropagation();openLabelEditor(o);}}},true);
/* touch selection bar gets "แก้ป้าย" first */
const us=updSelbar;updSelbar=function(){us.apply(this,arguments);const b=$('#selbar');const o=selObjs()[0];if(!b||sel.length!==1||!editable(o)||b.querySelector('[data-sb=lbl]'))return;
  b.insertAdjacentHTML('afterbegin',`<button data-sb="lbl">${IC('<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',18)}<span>${o.type==='text'?'แก้ข้อความ':'แก้ป้าย'}</span></button>`);};
$('#selbar').addEventListener('click',e=>{const b=e.target.closest('[data-sb=lbl]');if(!b)return;e.stopPropagation();openLabelEditor(selObjs()[0]);},true);

/* ---------- template window: thumbnails, subject › chapter badge, search with teachers' words ---------- */
const TPL_KW={'การเกิดภาพจากเลนส์นูน':'เลนส์ เลนส์นูน convex lens รังสี รังสีหลัก ภาพจริง แสง ทัศนศาสตร์ optics',
  'แรงบนพื้นเอียง':'พื้นเอียง พื้นลาดเอียง fbd แผนภาพวัตถุอิสระ free body แรง แรงเสียดทาน แรงปฏิกิริยา incline mg n กลศาสตร์',
  'วงจรตัวต้านทานอนุกรม':'วงจรอนุกรม อนุกรม series ตัวต้านทาน resistor วงจรไฟฟ้า r1 r2 กฎของโอห์ม ohm ไฟฟ้า',
  'วงจร RC อนุกรม':'วงจรอนุกรม วงจร rc ตัวเก็บประจุ capacitor ไฟฟ้า'};
const tinfo=new Map();
function tplInfo(i){if(tinfo.has(i))return tinfo.get(i);const t=TPL[i];let d=null,th='';try{d=t[2]();th=docThumb(d);}catch(e){}
  let cat='',subj=(SUBJ.find(s=>s[0]===(t[3]||'phys'))||[])[1]||'';if(d){const c=dominantCat(d);if(c)cat=(CATS.find(x=>x[0]===c)||[])[1]||'';}
  const info={th,cat,subj,qa:!!(d&&d.objects.some(o=>o.show)),hay:(t[0]+' '+t[1]+' '+subj+' '+cat+' '+(TPL_KW[t[0]]||'')).toLowerCase()};tinfo.set(i,info);return info;}
openTpl=function(subj){tplSubj=subj||tplSubj||libSubj;
  $('#tplTabs').innerHTML=`<div class="tsearch"><input id="tq" type="search" placeholder="ค้นแม่แบบ เช่น พื้นเอียง, FBD, วงจรอนุกรม, เลนส์นูน" autocomplete="off"></div><div class="tabs">${SUBJ.map(([k,n])=>`<button data-ts="${k}" class="${tplSubj===k?'on':''}">${n} (${TPL.filter(t=>(t[3]||'phys')===k).length})</button>`).join('')}</div>`;
  $('#mTpl').classList.add('show');renderTplGrid();setTimeout(()=>{if(!COARSE())$('#tq').focus();},40);};
function renderTplGrid(){const q=(($('#tq')||{}).value||'').trim().toLowerCase();const words=q.split(/\s+/).filter(Boolean);
  let list=TPL.map((t,i)=>i).filter(i=>q?true:((TPL[i][3]||'phys')===tplSubj||TPL[i][3]==='shared'));
  if(q){list=list.map(i=>[i,tplInfo(i)]).filter(([i,f])=>words.every(w=>f.hay.includes(w))).sort((a,b)=>(TPL[b[0]][0].toLowerCase().includes(q))-(TPL[a[0]][0].toLowerCase().includes(q))).map(x=>x[0]);}
  document.querySelectorAll('#tplTabs [data-ts]').forEach(b=>b.classList.toggle('on',!q&&b.dataset.ts===tplSubj));
  $('#tgrid').innerHTML=list.map(i=>{const t=TPL[i],f=tplInfo(i);return `<button class="tcard" data-t="${i}"><div class="th">${f.th}</div><div class="tt"><b>${t[0]}</b><span>${t[1]}</span><div>${t[3]==='shared'?'':`<i class="tcat">${esc(f.subj)}${f.cat?' › '+esc(f.cat):''}</i>`}${f.qa?'<i class="qa">โจทย์ / เฉลย</i>':''}</div></div></button>`;}).join('')
    +(!list.length?`<div class="soon"><b>ไม่พบแม่แบบ “${esc(q)}”</b><span>ลองคำอื่น เช่น เลนส์, แรง, วงจร หรือเลือกจากแถบวิชาด้านบน</span></div>`:'');}
$('#tplTabs').addEventListener('input',e=>{if(e.target.id==='tq')renderTplGrid();});
$('#tplTabs').addEventListener('click',e=>{const b=e.target.closest('[data-ts]');if(!b)return;e.stopPropagation();tplSubj=b.dataset.ts;const q=$('#tq');if(q)q.value='';renderTplGrid();},true);

window.__wb={copyImage,saveJson,setView,hasQA,embedFonts,dominantCat,toggleFocus,openLabelEditor,downloadPng,settingsText,toneNow};

/* ====================================================================================
   Layout v3 (reference mock-up): tool row above the sheet with โจทย์ / เฉลย, roomier board,
   header menus แม่แบบ ▾ / ส่งออก ▾, subject + category selectors, panel header card
   ==================================================================================== */
/* ---------- saving files works both on GitHub Pages and inside the Claude artifact ---------- */
function saveFile(name,data){if(DL)return DL.save({filename:name,data}).then(()=>toast('บันทึก '+name+' แล้ว')).catch(e=>{if(e&&e.code==='declined')return;directDownload(name,data);});directDownload(name,data);return Promise.resolve();}
downloadPng=function(){if(!doc.objects.length){toast('ยังไม่มีอะไรบนแผ่นงาน');return;}const{svg,w,h}=buildSVG(ex.area,ex.bg);svgToPng(svg,w,h,ex.scale).then(r=>saveFile(fname('png'),r.blob));};
ACT.dlpng=()=>downloadPng();

/* ---------- tool row above the board ---------- */
const wrap=$('#wrap'),row=document.createElement('div');row.id='toolrow';row.className='toolrow';wrap.insertBefore(row,wrap.firstChild);
row.appendChild($('#rail'));
const qaBox=document.createElement('div');qaBox.className='trgroup';qaBox.append($('#qaSw'));row.appendChild(qaBox);
const sp=document.createElement('div');sp.className='trgrow';row.appendChild(sp);
row.appendChild($('#styleSw'));
/* compact row: the colour/mono switch shows its current state; tapping it flips to the other */
$('#styleSw').addEventListener('click',e=>{if(!row.classList.contains('c2'))return;const b=e.target.closest('[data-st]');if(!b||!b.classList.contains('on'))return;e.stopImmediatePropagation();const o=$('#styleSw').querySelector('[data-st]:not(.on)');if(o)o.click();},true);
$('#styleSw').title='สีหรือขาวดำ — ใช้กับภาพที่คัดลอกและส่งออกด้วย';
$('#qaSw').title='สลับมุมมองโจทย์ / เฉลย — ภาพที่คัดลอกและส่งออกจะเป็นแบบที่เห็น';
/* the switch is always offered on the row; on a sheet without answer layers it explains how to make one */
const qaHint=document.createElement('button');qaHint.className='qahint';qaHint.id='qaHint';qaHint.innerHTML=`<span>โจทย์</span><span>เฉลย</span>`;qaHint.title='แผนภาพนี้ยังไม่มีส่วนเฉลย — เลือกวัตถุ แล้วตั้ง “แสดงในมุมมอง” เป็นเฉพาะเฉลย ที่แผงคุณสมบัติ';
qaBox.append(qaHint);qaHint.onclick=()=>tip('ยังไม่มีส่วนเฉลย — เลือกวัตถุ แล้วตั้ง “แสดงในมุมมอง → เฉพาะเฉลย” ที่แผงคุณสมบัติ (ใต้ “ตำแหน่งละเอียด”)');
const uq=updQA;updQA=function(){uq();qaHint.hidden=hasQA();};
/* priority layout: shrink group buttons into one menu, then tool labels, only when the row is too narrow */
window.fitToolrow=function(){row.classList.remove('c1','c2','c3');for(const c of['c1','c2','c3']){if(row.scrollWidth<=row.clientWidth+1)return;row.classList.add(c);}};
new ResizeObserver(()=>fitToolrow()).observe(row);
const fitOld=fit;fit=function(){fitOld.apply(this,arguments);};

/* ---------- header: brand, editable name, menus ---------- */
const dn=$('#docname'),box=document.createElement('label');box.className='docbox';dn.replaceWith(box);box.append(dn);box.insertAdjacentHTML('beforeend',ICN('<path d="M4 20h4L19 9l-4-4L4 16z"/>',15,1.9));
$('#btnTpl').innerHTML=`<span class="lbl">แม่แบบ</span>${ICN('<path d="m6 9 6 6 6-6"/>',12,2.4)}`;$('#btnTpl').classList.add('ghost');
$('#btnExport').innerHTML=`${ICN('<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 21h14"/>')}<span class="lbl">ส่งออก</span>${ICN('<path d="m6 9 6 6 6-6"/>',12,2.4)}`;$('#btnExport').classList.add('ghost');
$('#btnFocus').classList.add('ghost');
function loadTpl(i){const t=TPL[i];if(!t)return;doc=t[2]();doc.tpl=t[0];tcache={};sel=[];$('#docname').value=doc.name;syncStyleSw();render();renderPanel();fit();commit();afterDocLoad('template');}
window.loadTpl=loadTpl;
const TPL_IC='<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>';
$('#btnTpl').onclick=null;$('#btnTpl').addEventListener('click',e=>{e.stopPropagation();if(fm.classList.contains('show')&&fm.dataset.k==='tpl'){fm.classList.remove('show');return;}
  const subjName=(SUBJ.find(x=>x[0]===libSubj)||[])[1]||'';const list=TPL.map((t,i)=>[t,i]).filter(([t])=>(t[3]||'phys')===libSubj).slice(0,8);
  openMenu(e.currentTarget,[`#แม่แบบ${subjName}`,...list.map(([t,i])=>[`tpl:${i}`,esc(t[0]),TPL_IC]),'-',['tplall','ดูแม่แบบทั้งหมด / ค้นหา…','<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>']]);fm.dataset.k='tpl';},true);
ACT.tplall=()=>openTpl(libSubj);
fm.addEventListener('click',e=>{const b=e.target.closest('[data-fm^="tpl:"]');if(!b)return;e.stopImmediatePropagation();fm.classList.remove('show');loadTpl(+b.dataset.fm.slice(4));},true);
function exportWith(pre){ex.fmt='png';ex.scale=3;if(pre==='slide'){ex.tone='color';ex.white=false;ex.bg=doc.bg!=='transparent';}else{ex.tone='mono';ex.bg=true;ex.white=true;}saveEx();downloadPng();toast(pre==='slide'?'ส่งออกภาพสำหรับสไลด์ (PNG สี 3×)':'ส่งออกภาพสำหรับข้อสอบ (PNG ขาวดำ 3× พื้นขาว)');}
Object.assign(ACT,{ex_slide:()=>exportWith('slide'),ex_exam:()=>exportWith('exam'),ex_svg:()=>{if(!doc.objects.length)return;const{svg}=buildSVG(ex.area,ex.bg);saveFile(fname('svg'),svg);}});
$('#btnExport').onclick=null;$('#btnExport').addEventListener('click',e=>{e.stopPropagation();if(fm.classList.contains('show')&&fm.dataset.k==='exp'){fm.classList.remove('show');return;}
  openMenu(e.currentTarget,['#'+(hasQA()?`ใช้มุมมองที่เห็น: ${(doc.view||'a')==='q'?'โจทย์':'เฉลย'}`:'ใช้ภาพตามที่เห็นบนกระดาน'),['ex_slide','สำหรับสไลด์ — PNG สี 3×','<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'],['ex_exam','สำหรับข้อสอบ — PNG ขาวดำ 3× พื้นขาว','<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>'],
    ['ex_svg','SVG เวกเตอร์ (แก้ต่อได้)','<path d="m8 16-4-4 4-4M16 8l4 4-4 4"/>'],['save','บันทึกไฟล์ไว้แก้ต่อ (.json)','<path d="M5 3h11l3 3v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M8 3v5h8V3"/>'],'-',['exset','ตั้งค่าการส่งออกเพิ่มเติม…','<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>']]);fm.dataset.k='exp';
  const r=e.currentTarget.getBoundingClientRect(),m=fm.getBoundingClientRect();fm.style.left=Math.max(8,Math.min(r.left,innerWidth-m.width-8))+'px';},true);
document.addEventListener('pointerdown',e=>{if(e.target.closest('#btnTpl')||e.target.closest('#btnExport'))e.stopPropagation();},true);

/* ---------- library: subject selector + category selector ---------- */
const subjSel=document.createElement('select');subjSel.id='subjSel';subjSel.setAttribute('aria-label','เลือกวิชา');
$('#subj').before(subjSel);
const bs=buildSubj;buildSubj=function(){bs();subjSel.innerHTML=SUBJ.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');subjSel.value=libSubj;};
subjSel.addEventListener('change',()=>{const b=$(`#subj [data-s="${subjSel.value}"]`);if(b)b.click();});
$('#q').placeholder='ค้นหาอุปกรณ์ (ไทย/อังกฤษ)';

/* ---------- properties: header card with the item's picture ---------- */
const rp=renderPanel;renderPanel=function(){rp.apply(this,arguments);const o=sel.length===1?selObjs()[0]:null;const ph=$('#props .ph');if(!ph)return;
  if(o&&o.type==='shape'&&DEF[o.key]&&!ph.querySelector('.phthumb')){let t='';try{t=thumb(DEF[o.key]);}catch(e){}ph.insertAdjacentHTML('afterbegin',`<div class="phthumb">${t}</div>`);}};

/* ---------- library thumbnails: every item framed the same way (3:2 tile, equal margin, equal line weight) ---------- */
thumb=function(d){const A=1.5,m=Math.max(d.w,d.h)*.09+3;let w=d.w+2*m,h=d.h+2*m,vw=w/h>A?w:h*A;vw=Math.max(vw,54);const vh=vw/A;
  const px=112/vw,sw=1.7/px*((d.sw||2)/2);let b='';try{b=d.draw({s:d.stroke,f:d.fill,sw,lv:d.lv,liq:d.liq,tag:d.tag});}catch(e){}
  return `<svg viewBox="${R2(d.w/2-vw/2)} ${R2(d.h/2-vh/2)} ${R2(vw)} ${R2(vh)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${b}</svg>`;};
buildSubj();buildRail();
window.__wb.loadTpl=loadTpl;window.__wb.fitToolrow=fitToolrow;
})();
