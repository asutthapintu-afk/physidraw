/* PhysiDraw — lab-equipment set drawn in one style (uniform navy outline, rounded corners, indigo housings,
   light control panels, dark screens). Keys are unchanged so saved projects keep opening; one new item: lens_stand.
   Every part is vector, so the objects stay editable and print cleanly in colour or monochrome. */
"use strict";
(function(){
const OUT='#2b2f5e',ACC='#5b5fc7',PANEL='#e3e6f3',SCREEN='#1f2541',METAL='#a7aec0',DARK='#3c4263',GLOW='#4ade80';
/* outline width follows the object's own stroke width (p.sw) so resizing keeps the line weight even */
const R=(x,y,w,h,p,f,r=5,k=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${p.s}" stroke-width="${R2(p.sw*k)}" stroke-linejoin="round"/>`;
const C=(cx,cy,r,p,f,k=1)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${p.s}" stroke-width="${R2(p.sw*k)}"/>`;
const P=(d,p,f,k=1,x='')=>`<path d="${d}" fill="${f}" stroke="${p.s}" stroke-width="${R2(p.sw*k)}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const shine=(x,y,w)=>`<path d="M${x},${y}H${x+w}" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>`;
const knob=(cx,cy,r,p)=>C(cx,cy,r,p,METAL)+`<circle cx="${cx}" cy="${cy}" r="${R2(r*.45)}" fill="#cfd4e2"/>`+`<path d="M${cx},${cy-r*.85}V${cy-r*.45}" stroke="${p.s}" stroke-width="${R2(p.sw*.8)}" stroke-linecap="round"/>`;
const socket=(cx,cy,col,p)=>C(cx,cy,6,p,col)+`<circle cx="${cx}" cy="${cy}" r="2.4" fill="#111827"/>`;
const T=(x,y,t,s,f,b=1)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" dominant-baseline="central" font-family="${SANS}" font-weight="${b?700:400}">${t}</text>`;

/* restyle an existing item in place (same key, same size so saved objects keep their proportions) */
function restyle(key,f,draw,extra={}){const d=DEF[key];if(!d)return;d.stroke=OUT;d.fill=f;d.sw=2;d.draw=draw;Object.assign(d,extra);}

/* 1 · dynamics cart (100×50) */
restyle('cart_lab','#3b74d9',p=>
  R(40,2,20,9,p,DARK,2,.8)+`<circle cx="50" cy="6.5" r="1.8" fill="#cfd4e2"/>`
  +R(6,10,88,22,p,p.f,4)+shine(14,15,72)+`<path d="M10,25H90" stroke="#fff" stroke-opacity=".7" stroke-width="2.4"/>`
  +R(1,8,11,26,p,ACC,4)+R(88,8,11,26,p,ACC,4)
  +C(26,39,8.5,p,DARK)+`<circle cx="26" cy="39" r="3.2" fill="${METAL}"/>`+C(74,39,8.5,p,DARK)+`<circle cx="74" cy="39" r="3.2" fill="${METAL}"/>`);

/* 2 · photogate on a stand (60×170) */
restyle('photogate_stand',ACC,p=>
  P('M4,4Q4,1 7,1H19V30H41V1H53Q56,1 56,4V44Q56,47 53,47H7Q4,47 4,44Z',p,p.f)
  +`<rect x="17" y="9" width="3" height="13" fill="#34d399"/><rect x="40" y="9" width="3" height="13" fill="#34d399"/>`
  +`<path d="M21,15.5H39" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="3 2"/>`
  +R(27,47,6,112,p,METAL,2,.8)
  +R(20,86,20,14,p,DARK,3)+knob(46,93,5.5,p)
  +R(8,157,44,11,p,DARK,3));

/* 3 · photogate timer (130×70) */
restyle('photogate_timer',ACC,p=>
  R(1,1,128,68,p,p.f,8)+R(6,6,118,58,p,PANEL,5,.7)
  +R(13,12,78,26,p,SCREEN,3,.7)+T(52,25.5,'0.1253 s',12,GLOW)
  +socket(108,19,'#dc2626',p)+socket(108,43,'#111827',p)+T(120,19,'A',8,p.s)+T(120,43,'B',8,p.s)
  +R(13,46,20,11,p,'#22c55e',3,.6)+R(38,46,20,11,p,'#ef4444',3,.6)+R(63,46,20,11,p,'#cfd4e2',3,.6));

/* 4 · oscilloscope (150×100) */
restyle('oscilloscope',ACC,p=>{let w='',g='';for(let x=0;x<=84;x+=2)w+=(x?'L':'M')+R2(12+x)+','+R2(44-17*Math.sin(2*Math.PI*x/28));
  for(let i=1;i<6;i++)g+=`M${12+i*14},14V74`;for(let j=1;j<4;j++)g+=`M12,${14+j*15}H96`;
  let b='';for(let i=0;i<4;i++)b+=R(104,14+i*12,12,8,p,'#cfd4e2',2,.55);for(let i=0;i<5;i++)b+=R(14+i*17,82,13,7,p,'#cfd4e2',2,.55);
  return R(1,1,148,98,p,p.f,9)+R(6,6,138,88,p,PANEL,6,.7)+R(10,12,88,64,p,SCREEN,3,.7)
    +`<path d="${g}" stroke="#2f6b54" stroke-width=".6"/><path d="${w}" fill="none" stroke="${GLOW}" stroke-width="1.8"/>`
    +b+knob(132,28,9,p)+knob(124,56,6,p)+knob(140,56,6,p)+R(118,80,18,9,p,'#22c55e',2,.55);});

/* 5 · DC power supply (130×80) */
restyle('power_supply',ACC,p=>
  R(1,1,128,78,p,p.f,8)+R(6,6,118,68,p,PANEL,5,.7)
  +R(12,12,64,26,p,SCREEN,3,.7)+T(44,25.5,'5.00 V',13,GLOW)
  +`<path d="M83,21A11,11 0 0 1 101,21M102,21A11,11 0 0 1 120,21" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round"/>`
  +knob(92,28,7.5,p)+knob(111,28,7.5,p)
  +socket(32,58,'#dc2626',p)+socket(62,58,'#111827',p)+T(32,45.5,'+',11,p.s)+T(62,45.5,'−',11,p.s)
  +`<path d="M88,52H120M88,58H120M88,64H120" stroke="${p.s}" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>`);

/* 6 · lens on a stand — new item (70×130) */
def('optics','lens_stand','เลนส์บนขาตั้ง','lens on stand holder optical bench',70,130,{f:'#cfe3f6',s:OUT,sw:2,al:'เลนส์ ขาตั้งเลนส์ ที่จับเลนส์ lens holder ม้านั่งแสง'},p=>
  P('M9,52V112H61V52',p,'none',2.2)
  +`<ellipse cx="35" cy="52" rx="20" ry="44" fill="${p.f}" stroke="${DARK}" stroke-width="${R2(p.sw*2.4)}"/>`
  +`<ellipse cx="35" cy="52" rx="20" ry="44" fill="none" stroke="${p.s}" stroke-width="${R2(p.sw*.6)}"/>`
  +`<path d="M25,26Q21,52 27,78" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>`
  +knob(9,52,5.5,p)+knob(61,52,5.5,p)
  +R(2,112,66,13,p,DARK,4));
const d=DEF.lens_stand;if(d){d.label='L';d.ls='math';d.lp='top';}

window.PD_DEVICES=['cart_lab','photogate_stand','photogate_timer','oscilloscope','power_supply','lens_stand'];

/* ====================================================================================
   Library-wide harmony for the physics apparatus: one navy outline, one softened palette,
   and redrawn pictures for the most-used pieces. Circuit symbols stay schematic black.
   ==================================================================================== */
const SMAP={'#1f2937':OUT,'#334155':OUT,'#374151':OUT,'#475569':OUT,'#1e293b':OUT,'#0f172a':OUT,'#111827':OUT,'#44403c':OUT,'#1e3a8a':OUT,'#0c4a6e':OUT,'#92400e':OUT,'#78350f':OUT,'#a16207':OUT};
const FMAP={'#e5e7eb':'#e3e6f1','#e2e8f0':'#e3e6f1','#cbd5e1':'#c9cfe0','#94a3b8':'#a7aec0','#9ca3af':'#a7aec0','#d6d3d1':'#d9d6e3','#bfdbfe':'#c7dbfb','#93c5fd':'#8fb6f2',
  '#3b82f6':'#3b74d9','#dbeafe':'#d6e6fb','#cfe6ff':'#cfe3f6','#e0f2fe':'#d9ecfa','#fde68a':'#fbe3a1','#fef3c7':'#fdf0cf','#facc15':'#f6c945','#fde047':'#fbd85a','#334155':DARK,'#475569':'#4a5170','#1f2937':'#2c3150'};
const HARMONY=new Set(['mech','optics','meas','wave','em','modern','lab']);
for(const d of LIB){if(!HARMONY.has(d.cat)||d.legacy)continue;const st=String(d.stroke).toLowerCase(),fi=String(d.fill).toLowerCase();if(SMAP[st])d.stroke=SMAP[st];if(FMAP[fi])d.fill=FMAP[fi];}

const hi=(x,y,w,h,r=3,o=.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff" fill-opacity="${o}"/>`;
const shade=(d,o=.1)=>`<path d="${d}" fill="#000" fill-opacity="${o}"/>`;
const redraw=(k,draw,f)=>{const d=DEF[k];if(!d)return;d.draw=draw;d.stroke=OUT;d.sw=2;if(f!==undefined)d.fill=f;};

/* mechanics */
redraw('block',p=>R(1,1,78,58,p,p.f,6)+hi(7,6,66,5,2.5,.55)+shade('M2,46H78V53Q78,59 72,59H8Q2,59 2,53Z',.08),'#fbe3a1');
redraw('ball',p=>C(25,25,23.5,p,p.f)+shade('M44,30A20,20 0 0 1 12,42A23,23 0 0 0 46,22Z',.1)+`<ellipse cx="17" cy="16" rx="7" ry="5" fill="#fff" fill-opacity=".7" transform="rotate(-30 17 16)"/>`,'#8fb6f2');
redraw('hanging_mass',p=>C(25,6,5,p,'none')+P('M12,14H38L47,70H3Z',p,p.f)+P('M14,18H36',p,'none',.7,'stroke-opacity=".35"')+hi(14,22,4,38,2,.45),'#a7aec0');
redraw('pulley',p=>C(30,30,28,p,p.f)+C(30,30,21,p,'#fff',.6)+C(30,30,13,p,p.f,.6)+C(30,30,4,p,DARK),'#c9cfe0');
redraw('pulley_mount',p=>`<path d="M0,10H60" stroke="${p.s}" stroke-width="${R2(p.sw*1.2)}"/>`+`<path d="${hatchH(0,60,10,-1,10,8)}" stroke="${p.s}" stroke-width="${R2(p.sw*.65)}"/>`+R(27,10,6,56,p,METAL,2,.8)+C(30,70,28,p,p.f)+C(30,70,21,p,'#fff',.6)+C(30,70,13,p,p.f,.6)+C(30,70,4,p,DARK),'#c9cfe0');
redraw('cart',p=>R(1,1,118,45,p,p.f,7)+hi(8,7,104,5,2.5,.55)+R(-2,10,8,26,p,ACC,3)+R(114,10,8,26,p,ACC,3)+C(28,56,12,p,DARK)+`<circle cx="28" cy="56" r="4.5" fill="${METAL}"/>`+C(92,56,12,p,DARK)+`<circle cx="92" cy="56" r="4.5" fill="${METAL}"/>`,'#c7dbfb');
redraw('cart_flag',p=>R(45,0,10,34,p,DARK,2)+R(6,34,88,26,p,p.f,4)+`<path d="M10,48H90" stroke="#fff" stroke-opacity=".7" stroke-width="2.4"/>`+R(1,32,11,30,p,ACC,4)+R(88,32,11,30,p,ACC,4)
  +C(26,70,8.5,p,DARK)+`<circle cx="26" cy="70" r="3.2" fill="${METAL}"/>`+C(74,70,8.5,p,DARK)+`<circle cx="74" cy="70" r="3.2" fill="${METAL}"/>`,'#3b74d9');
redraw('rocket',p=>P('M20,0Q38,22 36,70H4Q2,22 20,0Z',p,p.f)+hi(9,24,4,40,2,.5)+P('M4,52L-4,82L4,76Z',p,'#e5484d')+P('M36,52L44,82L36,76Z',p,'#e5484d')+C(20,34,6,p,'#9fd3f7')+`<path d="M10,72Q20,104 30,72Z" fill="#f59e0b"/><path d="M15,72Q20,92 25,72Z" fill="#fde68a"/>`,'#e3e6f1');
/* measurement */
redraw('stopwatch',p=>{let t='';for(let i=0;i<12;i++){const a=i*30*DEG;t+=`M${R2(30+20*Math.sin(a))},${R2(42-20*Math.cos(a))}L${R2(30+23.5*Math.sin(a))},${R2(42-23.5*Math.cos(a))}`;}
  return R(24,2,12,9,p,ACC,2)+R(42,9,8,6,p,ACC,2,.7)+C(30,42,28,p,ACC)+C(30,42,24.5,p,'#fff',.7)+`<path d="${t}" stroke="${p.s}" stroke-width="${R2(p.sw*.6)}"/>`+`<path d="M30,42L40,28" stroke="#e5484d" stroke-width="${R2(p.sw*1.1)}" stroke-linecap="round"/>`+`<circle cx="30" cy="42" r="2.6" fill="${p.s}"/>`;},'#fff');
redraw('balance',p=>R(10,2,80,8,p,METAL,3)+R(46,10,8,10,p,DARK,1,.7)+R(1,20,98,39,p,p.f,7)+R(6,25,88,29,p,PANEL,5,.6)+R(24,30,40,18,p,SCREEN,3,.6)+T(44,39.5,'0.00 g',9.5,GLOW)+C(78,39,5,p,'#cfd4e2',.6),ACC);
redraw('multimeter',p=>R(1,1,68,108,p,p.f,9)+R(6,6,58,98,p,PANEL,6,.6)+R(11,11,48,22,p,'#cfe9d9',3,.6)+T(35,22.5,'12.0',13,'#14532d')+knob(35,60,14,p)+socket(18,92,'#111827',p)+socket(35,92,'#e5484d',p)+socket(52,92,'#e5484d',p),'#f6c945');
redraw('spring_scale',p=>`<path d="M15,0V10M15,106V124" stroke="${p.s}" stroke-width="${R2(p.sw)}" stroke-linecap="round"/>`+`<path d="M15,124V130A5,5 0 1 1 10,131" fill="none" stroke="${p.s}" stroke-width="${R2(p.sw)}" stroke-linecap="round"/>`
  +R(4,10,22,96,p,p.f,4)+R(8,16,14,84,p,'#fff',2,.5)+`<path d="M9,24H14M9,38H14M9,52H14M9,66H14M9,80H14M9,94H14" stroke="${p.s}" stroke-width="${R2(p.sw*.55)}"/>`+P('M15,58L22,54V62Z',p,'#e5484d',.6),ACC);
redraw('laptop',p=>P('M14,1H126Q128,1 128,3V78H12V3Q12,1 14,1Z',p,DARK)+`<rect x="19" y="7" width="102" height="65" rx="2" fill="#eef4fd"/>`+`<path d="M28,60L44,46L58,52L74,28L90,36L112,16" fill="none" stroke="${ACC}" stroke-width="2.2" stroke-linejoin="round"/>`+P('M0,80H140L132,97Q131,99 129,99H11Q9,99 8,97Z',p,p.f)+`<path d="M58,86H82" stroke="${p.s}" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>`,'#c9cfe0');
redraw('ticker',p=>R(30,0,60,36,p,ACC,5)+R(35,5,50,26,p,PANEL,3,.6)+C(48,18,4,p,'#cfd4e2',.6)+C(72,18,4,p,'#cfd4e2',.6)+`<path d="M60,36V40" stroke="${p.s}" stroke-width="${R2(p.sw)}"/>`+R(0,40,140,12,p,'#fdf6dc',1)+[8,16,26,40,58,80,106,134].map(x=>`<circle cx="${x}" cy="46" r="1.7" fill="${p.s}"/>`).join(''),ACC);
redraw('photogate',p=>P('M3,1H18V56H42V1H57Q59,1 59,3V78Q59,80 57,80H3Q1,80 1,78V3Q1,1 3,1Z',p,p.f)+`<rect x="15" y="14" width="3" height="13" fill="#34d399"/><rect x="42" y="14" width="3" height="13" fill="#34d399"/>`+`<path d="M19,20.5H41" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="3 2"/>`+`<path d="M30,80V90" stroke="${p.s}" stroke-width="${R2(p.sw)}"/>`,ACC);
/* optics */
redraw('laser',p=>R(1,6,80,28,p,p.f,5)+hi(6,10,70,4,2,.25)+R(81,12,13,16,p,DARK,2)+`<rect x="94" y="17" width="5" height="6" fill="#ef4444"/>`+T(40,20,'LASER',10.5,'#fff'),DARK);
redraw('light_source',p=>{let d='';for(let i=0;i<8;i++){const a=i*45*DEG;d+=`M${R2(30+17*Math.cos(a))},${R2(30+17*Math.sin(a))}L${R2(30+27*Math.cos(a))},${R2(30+27*Math.sin(a))}`;}
  return `<path d="${d}" stroke="#f59e0b" stroke-width="${R2(p.sw*1.1)}" stroke-linecap="round"/>`+C(30,30,12.5,p,p.f)+`<circle cx="26" cy="26" r="4" fill="#fff" fill-opacity=".7"/>`;},'#fbd85a');
redraw('candle',p=>R(7,36,16,53,p,p.f,3)+hi(10,40,3,44,1.5,.6)+`<path d="M15,36V30" stroke="${p.s}" stroke-width="${R2(p.sw)}"/>`+`<path d="M15,4Q25,20 15,30Q5,20 15,4Z" fill="#f59e0b"/><path d="M15,14Q20,23 15,28Q10,23 15,14Z" fill="#fde68a"/>`,'#fdf0cf');
redraw('magnifier',p=>`<path d="M51,51L74,74" stroke="${DARK}" stroke-width="${R2(p.sw*4.5)}" stroke-linecap="round"/>`+`<path d="M51,51L74,74" stroke="${p.s}" stroke-width="${R2(p.sw*.6)}" stroke-linecap="round" stroke-opacity=".0"/>`
  +`<circle cx="32" cy="32" r="26" fill="${p.f}" stroke="${DARK}" stroke-width="${R2(p.sw*3)}"/>`+`<path d="M18,24A16,16 0 0 1 30,14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity=".8"/>`,'#d9ecfa');
/* electromagnetism, waves, radiation */
redraw('bar_magnet',p=>R(1,1,79,38,p,'#e5484d',4)+R(80,1,79,38,p,'#3b74d9',4)+hi(6,5,68,4,2,.35)+hi(85,5,68,4,2,.35)+T(40,21,'N',19,'#fff')+T(120,21,'S',19,'#fff'));
redraw('horseshoe',p=>P('M0,110V50A50,50 0 0 1 100,50V110H70V50A20,20 0 0 0 30,50V110Z',p,p.f)+R(0,86,30,24,p,'#e5484d',2)+R(70,86,30,24,p,'#3b74d9',2)+T(15,98,'N',14,'#fff')+T(85,98,'S',14,'#fff'),'#c9cfe0');
redraw('compass',p=>C(25,25,23.5,p,ACC)+C(25,25,19,p,'#fff',.6)+`<path d="M25,8L30,25H20Z" fill="#e5484d"/><path d="M25,42L30,25H20Z" fill="${METAL}"/>`+`<circle cx="25" cy="25" r="2.4" fill="${p.s}"/>`,'#fff');
redraw('speaker',p=>R(2,18,16,24,p,DARK,2)+P('M18,20L36,4V56L18,40Z',p,p.f)+`<path d="M46,20Q53,30 46,40M54,12Q66,30 54,48" fill="none" stroke="${ACC}" stroke-width="${R2(p.sw)}" stroke-linecap="round"/>`,'#c9cfe0');
redraw('tuning_fork',p=>P('M6,0V60Q6,76 20,76Q34,76 34,60V0H28V60Q28,70 20,70Q12,70 12,60V0Z',p,p.f)+R(16,76,8,52,p,DARK,3),'#c9cfe0');
redraw('geiger',p=>R(1,22,58,16,p,METAL,8)+`<path d="M59,30H80" stroke="${p.s}" stroke-width="${R2(p.sw)}"/>`+R(80,5,59,59,p,p.f,7)+R(85,10,49,49,p,PANEL,4,.6)
  +`<path d="M92,38A18,18 0 0 1 128,38" fill="none" stroke="${p.s}" stroke-width="${R2(p.sw*.7)}"/>`+`<path d="M110,41L120,27" stroke="#e5484d" stroke-width="${R2(p.sw)}" stroke-linecap="round"/>`+T(110,52,'CPM',8,p.s),'#f6c945');

/* glass highlight on the convex lens (outline geometry untouched, so ray diagrams stay exact) */
{const d=DEF.lens_convex;if(d){const old=d.draw;d.draw=p=>old(p)+`<path d="M14,34Q9.5,80 14,126" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round"/>`;}}
{const d=DEF.prism;if(d){const old=d.draw;d.draw=p=>old(p)+`<path d="M52,24L28,70" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`;}}
{const d=DEF.glass_slab;if(d){const old=d.draw;d.draw=p=>old(p)+`<rect x="8" y="7" width="104" height="5" rx="2.5" fill="#fff" fill-opacity=".6"/>`;}}
})();
