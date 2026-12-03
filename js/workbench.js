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
const rawToPng=svgToPng;svgToPng=(svg,w,h,scale)=>embedFonts(svg).then(s=>rawToPng(s,w,h,scale));
setTimeout(loadFontCSS,1200);

function flash(btn,txt){if(!btn)return;const l=btn.querySelector('.lbl');if(!l)return;const o=l.textContent;l.textContent=txt;btn.classList.add('done');setTimeout(()=>{l.textContent=o;btn.classList.remove('done');},1600);}
/* Copy what the board shows (question/answer view, colour/mono) — never selection boxes or tools */
function copyImage(){if(!doc.objects.length){toast('ยังไม่มีอะไรบนแผ่นงานให้คัดลอก');return;}
  const{svg,w,h}=buildSVG('content',doc.bg!=='transparent');const p=svgToPng(svg,w,h,3).then(r=>r.blob);
  if(navigator.clipboard&&window.ClipboardItem){navigator.clipboard.write([new ClipboardItem({'image/png':p})]).then(()=>{toast(`คัดลอกภาพ${modeName()}แล้ว — กด ⌘V / Ctrl+V ใน PowerPoint หรือ Word`);flash($('#btnCopy'),'คัดลอกแล้ว ✓');})
    .catch(()=>p.then(b=>{directDownload(fname('png'),b);toast('เบราว์เซอร์นี้ไม่อนุญาตให้คัดลอกรูป จึงดาวน์โหลดเป็นไฟล์ PNG แทน');}));}
  else p.then(b=>{directDownload(fname('png'),b);toast('เบราว์เซอร์นี้คัดลอกรูปไม่ได้ จึงดาวน์โหลดเป็นไฟล์ PNG แทน');});}
const modeName=()=>{const q=hasQA()?((doc.view||'a')==='q'?'โจทย์':'เฉลย'):'';const m=doc.style==='mono'?'ขาวดำ':'';return [q,m].filter(Boolean).length?' ('+[q,m].filter(Boolean).join(' · ')+')':'';};
copyPngQuick=copyImage;
$('#btnCopy').onclick=copyImage;

/* ================= File menu ================= */
function saveJson(){const data=JSON.stringify(doc);if(DL){DL.save({filename:fname('json'),data}).then(()=>toast('บันทึกไฟล์แล้ว — เปิดแก้ต่อได้จากเมนูไฟล์ › เปิดไฟล์')).catch(e=>{if(e&&e.code==='declined')return;directDownload(fname('json'),data);});}else directDownload(fname('json'),data);}
const fm=document.createElement('div');fm.className='menu';fm.id='fileMenu';document.body.appendChild(fm);
function openMenu(btn,items){fm.innerHTML=items.map(it=>it==='-'?'<hr>':it[0]==='#'?`<div class="mh">${it.slice(1)}</div>`:`<button class="mi" data-fm="${it[0]}">${ICN(it[2]||'',16)}<span>${it[1]}</span>${it[3]?`<kbd>${it[3]}</kbd>`:''}</button>`).join('');
  fm.classList.add('show');const r=btn.getBoundingClientRect(),m=fm.getBoundingClientRect();let x=r.left;if(x+m.width>innerWidth-8)x=innerWidth-m.width-8;fm.style.left=Math.max(8,x)+'px';fm.style.top=(r.bottom+6)+'px';}
const FILE_ITEMS=()=>[['new','แผ่นงานใหม่','<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M12 12v6M9 15h6"/>'],['open','เปิดไฟล์ (.json)…','<path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-8l-2-3H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1z"/>','Ctrl+O'],
  ['save','บันทึกไฟล์ไว้แก้ต่อ (.json)','<path d="M5 3h11l3 3v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M8 3v5h8V3M8 21v-7h8v7"/>','Ctrl+S'],'-',['img','แทรกรูปภาพ…','<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'],['export','ส่งออก PNG / SVG…','<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>']];
$('#btnFile').addEventListener('click',e=>{e.stopPropagation();if(fm.classList.contains('show')){fm.classList.remove('show');return;}openMenu(e.currentTarget,FILE_ITEMS());});
fm.addEventListener('click',e=>{const b=e.target.closest('[data-fm]');if(!b)return;fm.classList.remove('show');const k=b.dataset.fm;
  ({new:()=>$('#btnNew').click(),open:()=>$('#fileJson').click(),save:saveJson,img:()=>$('#fileImg').click(),export:openExport,copy:copyImage,tpl:()=>openTpl(libSubj),focus:toggleFocus,layers:()=>{if(isMobile())openSheet('layers');else setSideTab('layers');},
    q:()=>setView('q'),a:()=>setView('a'),mono:()=>{doc.style=doc.style==='mono'?undefined:'mono';syncStyleSw();render();commit();}})[k]();});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#fileMenu')&&!e.target.closest('#btnFile')&&!e.target.closest('#btnMore'))fm.classList.remove('show');});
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
$('#catSel').addEventListener('change',e=>{libFilter=e.target.value;buildLib();$('#libbody').scrollTop=0;});
const baseBuildLib=buildLib;buildLib=function(){baseBuildLib.apply(this,arguments);const q=($('#q').value||'').trim();const s=$('#catSel');if(s&&s.value!==libFilter)s.value=libFilter;
  if(!q&&libFilter!=='all'){const subj=(SUBJ.find(s=>s[0]===libSubj)||[])[1]||'';const cat=(CATS.find(c=>c[0]===libFilter)||[])[1]||'';$('#libbody').insertAdjacentHTML('afterbegin',`<div class="crumb"><b>${esc(subj)}</b>›<b>${esc(cat)}</b><button data-allcats>ดูทุกหมวด</button></div>`);}};
$('#libbody').addEventListener('click',e=>{if(e.target.closest('[data-allcats]')){libFilter='all';buildChips();buildLib();}},true);
function jumpLib(subj,cat){libSubj=subj;try{libStore.subj=subj;saveLibStore();}catch(e){}libFilter=cat||'all';$('#q').value='';buildSubj();buildChips();buildLib();$('#libbody').scrollTop=0;}
window.jumpLib=jumpLib;
function dominantCat(d){const n={};d.objects.forEach(o=>{if(o.type!=='shape'||!DEF[o.key])return;const c=DEF[o.key].cat;if(!c||catSubj(c)==='shared')return;n[c]=(n[c]||0)+1;});let best=null;for(const c in n)if(!best||n[c]>n[best])best=c;return best;}
window.afterDocLoad=function(kind){const c=dominantCat(doc);if(c)jumpLib(catSubj(c),c);updQA();if(hasQA())setTimeout(()=>tip('แผนภาพนี้มีมุมมอง “โจทย์ / เฉลย” — สลับได้ที่แถบด้านบน'),400);};
const baseOpenJson=openJsonFile;openJsonFile=function(f){baseOpenJson(f);setTimeout(()=>{updQA();},300);};

/* ================= tool rail: common tools first, specialised tools in named groups ================= */
const GROUPS=[['light','รังสีแสง',[['ray','รังสีแสง'],['dashed','เส้นประ / แกนมุขสำคัญ'],['double','ลูกศรบอกระยะ']]],
  ['wire','สายไฟ',[['wire_s','สายไฟเส้นตรง','W'],['wire','สายไฟหักมุมฉาก','E']]],
  ['lines','เส้นอื่น ๆ',[['curve','ลูกศรโค้ง'],['leader','เส้นชี้ป้ายกำกับ'],['spring','สปริง'],['wave','คลื่น / โฟตอน']]],
  ['meas','วัดและกราฟ',[['measure','วัดระยะ','M'],['angle','วัดมุม','Q'],['@graph','แทรกกราฟจากสูตร']]]];
const lastIn={};GROUPS.forEach(([g,,t])=>lastIn[g]=t[0][0]);
const icoFor=k=>k==='@graph'?ICON.graph:ICON[k];
buildRail=function(){const t=(k,lab,title)=>`<button class="ib tl" data-tool="${k}" title="${title}">${IC(ICON[k],19)}<span>${lab}</span></button>`;
  let h=t('select','เลือก','เลือก / ย้าย (V)')+t('hand','เลื่อน','เลื่อนมุมมอง (H หรือกด Space ค้าง)')+t('text','ข้อความ','ข้อความ (T)')+t('line','เส้นตรง','เส้นตรง (L)')+t('arrow','ลูกศร','ลูกศร / เวกเตอร์แรง (A)')+'<div class="rsep"></div>';
  GROUPS.forEach(([g,name])=>{h+=`<button class="ib tl grp" data-grp="${g}" title="${name} — แตะเพื่อเลือกเครื่องมือ">${IC(icoFor(lastIn[g]),19)}<span>${name}</span><i class="chev"></i></button>`;});
  $('#rail').innerHTML=h;railSync(tool);};
const fly=document.createElement('div');fly.className='flyout';fly.id='railFly';$('#wrap').appendChild(fly);
function openFly(btn,g){const G=GROUPS.find(x=>x[0]===g);if(!G)return;fly.innerHTML=`<h6>${G[1]}</h6>`+G[2].map(([k,n,key])=>`<button data-ft="${k}" class="${tool===k?'on':''}">${IC(icoFor(k),18)}<span>${n}</span>${key?`<small>${key}</small>`:''}</button>`).join('');fly.dataset.g=g;fly.classList.add('show');
  const wr=$('#wrap').getBoundingClientRect(),r=btn.getBoundingClientRect(),horiz=getComputedStyle($('#rail')).flexDirection==='row';
  if(horiz){fly.style.left=Math.min(r.left-wr.left,wr.width-230)+'px';fly.style.top=(r.bottom-wr.top+6)+'px';}else{fly.style.left=(r.right-wr.left+8)+'px';fly.style.top=Math.min(r.top-wr.top,wr.height-fly.offsetHeight-8)+'px';}}
$('#rail').addEventListener('click',e=>{const b=e.target.closest('[data-grp]');if(!b)return;e.stopPropagation();if(fly.classList.contains('show')&&fly.dataset.g===b.dataset.grp){fly.classList.remove('show');return;}openFly(b,b.dataset.grp);},true);
fly.addEventListener('click',e=>{const b=e.target.closest('[data-ft]');if(!b)return;const k=b.dataset.ft,g=fly.dataset.g;fly.classList.remove('show');if(k==='@graph'){insertGraph(viewCenter());return;}lastIn[g]=k;setTool(k);buildRail();});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#railFly')&&!e.target.closest('[data-grp]'))fly.classList.remove('show');});
window.railSync=function(t){document.querySelectorAll('#rail [data-grp]').forEach(b=>{const G=GROUPS.find(x=>x[0]===b.dataset.grp);const inG=G&&G[2].some(x=>x[0]===t);b.classList.toggle('on',!!inG);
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

/* first paint */
document.addEventListener('DOMContentLoaded',()=>{setTimeout(()=>{buildRail();buildChips();buildLib();updQA();},0);});
if(document.readyState!=='loading')setTimeout(()=>{buildRail();buildChips();buildLib();updQA();},0);
window.__wb={copyImage,saveJson,setView,hasQA,embedFonts,dominantCat,toggleFocus};
})();
