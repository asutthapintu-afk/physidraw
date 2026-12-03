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
})();
