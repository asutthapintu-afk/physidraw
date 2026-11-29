/* PhysiDraw — additional physics templates. All numbers are computed (not drawn by eye):
   projectile, pendulum, Atwood machine, circular motion, vectors, SHM graphs, refraction,
   double-slit interference, standing waves, photoelectric effect and a series–parallel circuit. */
"use strict";
(function(){
if(typeof TPL==='undefined')return;
const D2R=Math.PI/180;
const txt=(t,x,y,o={})=>mkText(t,x,y,Object.assign({size:15,color:'#1f2937'},o));
const math=(t,x,y,o={})=>mkText(t,x,y,Object.assign({size:19,font:'serif',italic:true,color:'#1f2937'},o));
const note=(t,x,y,o={})=>mkText(t,x,y,Object.assign({size:13,color:'#64748b'},o));
const title=(t,x,y)=>mkText(t,x,y,{size:25,bold:true});
const arw=(x1,y1,x2,y2,c,lab='',o={})=>mkLine('arrow',x1,y1,x2,y2,Object.assign({stroke:c,sw:2.6,label:lab,lc:c,ls:'math',lsz:18},o));
const dash=(x1,y1,x2,y2,c='#94a3b8',o={})=>mkLine('dashed',x1,y1,x2,y2,Object.assign({stroke:c},o));
const ang=(vx,vy,a1,a2,r,lab,c='#0f766e')=>{const a=mkAngle(vx,vy);Object.assign(a,{x1:vx+Math.cos(a1)*r*2.4,y1:vy+Math.sin(a1)*r*2.4,x2:vx+Math.cos(a2)*r*2.4,y2:vy+Math.sin(a2)*r*2.4,r,label:lab,arms:false,stroke:c,lc:c});return a;};
const gmap=g=>({X:v=>g.x+46+(v-g.xmin)/(g.xmax-g.xmin)*(g.w-60),Y:v=>g.y+14+(g.ymax-v)/(g.ymax-g.ymin)*(g.h-44)});
const graph=(x,y,w,h,o)=>Object.assign(mkGraph(0,0),{x,y,w,h,grid:true,legend:false,sw:2.4},o);
function D(name,w,h,O){const d=newDoc();d.name=name;d.w=w;d.h=h;d.objects=O;const s=doc;doc=d;resolveAnchors();doc=s;return d;}

/* 1 Projectile: v0 = 20 m/s, θ = 45°, g = 9.8 m/s² — equal x/y scale so vectors are true to the curve */
function T_projectile(){const O=[];const v0=20,th=45*D2R,g=9.8,vx=v0*Math.cos(th),vy0=v0*Math.sin(th),R=v0*v0*Math.sin(2*th)/g,H=v0*v0*Math.sin(th)**2/(2*g);
  const G=graph(90,120,760,0,{fns:[{e:`x*${Math.tan(th).toFixed(6)} - ${(g/(2*vx*vx)).toFixed(6)}*x^2`,c:'#334155'}],xmin:0,xmax:45,ymin:0,ymax:14,xl:'x (m)',yl:'y (m)'});G.h=44+(G.w-60)*14/45;O.push(G);const M=gmap(G),k=4.2;
  const vec=(xm,lab)=>{const t=xm/vx,vy=vy0-g*t,px=M.X(xm),py=M.Y(xm*Math.tan(th)-g*xm*xm/(2*vx*vx));
    O.push(arw(px,py,px+vx*k,py,'#2563eb','',{sw:2,dash:'dash'}));if(Math.abs(vy)>.3)O.push(arw(px,py,px,py-vy*k,'#16a34a','',{sw:2,dash:'dash'}));
    O.push(arw(px,py,px+vx*k,py-vy*k,'#dc2626',lab));return [px,py];};
  vec(0,'v₀');const top=vec(R/2,'');vec(35,'v');O.push(arw(top[0],top[1]+6,top[0],top[1]+62,'#7c3aed','g',{sw:2.2}));
  O.push(mkLine('double',M.X(0),M.Y(0)+40,M.X(R),M.Y(0)+40,{label:`R ≈ ${R.toFixed(1)} m`,ls:'text',lsz:14}),dash(M.X(R/2),M.Y(0),M.X(R/2),M.Y(H)),txt(`H ≈ ${H.toFixed(1)} m`,M.X(R/2)+46,M.Y(H/2),{size:14,color:'#475569'}));
  O.push(ang(M.X(0),M.Y(0),0,-th,30,'θ'),txt('v_x (คงที่)',M.X(35)+64,M.Y(35*Math.tan(th)-g*35*35/(2*vx*vx))-8,{size:13,color:'#2563eb',align:'left'}),txt('v_y',M.X(35)-24,M.Y(35*Math.tan(th)-g*35*35/(2*vx*vx))+28,{size:13,color:'#16a34a'}));
  O.push(title('การเคลื่อนที่แบบโพรเจกไทล์',500,52),txt(`v₀ = ${v0} m/s · θ = 45° · g = 9.8 m/s² (ไม่คิดแรงต้านอากาศ)`,500,88,{size:14,color:'#475569'}),
    math('R = v₀² sin 2θ / g',330,G.y+G.h+92),math('H = v₀² sin²θ / 2g',670,G.y+G.h+92),note('แกน x และ y ใช้มาตราส่วนเท่ากัน จึงเห็นทิศของความเร็วสัมผัสเส้นทางจริง · ที่จุดสูงสุด v_y = 0 เหลือเพียง v_x',500,G.y+G.h+124));
  return D('การเคลื่อนที่แบบโพรเจกไทล์',1000,G.y+G.h+150,O);}

/* 2 Simple pendulum: forces resolved along/perpendicular to the string */
function T_pendulum(){const O=[];const px=430,py=120,L=320,th=25*D2R,bx=px+L*Math.sin(th),by=py+L*Math.cos(th),W=120;
  O.push(mkShape('ceiling',px,py-9,{w:220,h:20}),mkLine('line',px,py,bx,by,{stroke:'#475569',sw:2}),dash(px,py,px,py+L+30),
    mkLine('curve',px+L*Math.sin(-th),py+L*Math.cos(th),bx,by,{he:false,stroke:'#94a3b8',sw:1.4,dash:'dash',cx:px,cy:py+L/Math.cos(th)}),mkShape('ball',bx,by,{w:40,h:40,fill:'#93c5fd'}),ang(px,py,Math.PI/2,Math.PI/2-th,46,'θ'));
  const ux=Math.sin(th),uy=Math.cos(th);/* unit along string, pivot → bob */
  O.push(arw(bx,by,bx,by+W,'#dc2626','mg'),arw(bx,by,bx-ux*W*1.05,by-uy*W*1.05,'#2563eb','T'),
    arw(bx,by,bx+ux*W*Math.cos(th),by+uy*W*Math.cos(th),'#d97706','',{dash:'dash',sw:2}),arw(bx,by,bx-Math.cos(th)*W*Math.sin(th),by+Math.sin(th)*W*Math.sin(th),'#16a34a','',{dash:'dash',sw:2}));
  O.push(txt('mg cos θ',bx+ux*W*Math.cos(th)+44,by+uy*W*Math.cos(th)+6,{size:14,color:'#b45309'}),txt('mg sin θ (แรงดึงกลับ)',bx-Math.cos(th)*W*Math.sin(th)-12,by+Math.sin(th)*W*Math.sin(th)+26,{size:14,color:'#15803d',align:'right'}),txt('L',px+L*Math.sin(th)/2+14,py+L*Math.cos(th)/2,{size:19,font:'serif',italic:true}));
  O.push(title('ลูกตุ้มอย่างง่าย',450,52),math('F = −mg sin θ ≈ −(mg/L) s',720,250,{align:'left'}),math('T = 2π √(L/g)',720,300,{align:'left'}),note('สูตรคาบใช้ได้เมื่อมุมแกว่งเล็ก (θ ≲ 15°) · มุมในภาพขยายให้เห็นแรงชัด',720,340,{align:'left'}),note('แรงตึงเชือกต้องมากกว่า mg cos θ เพื่อให้เกิดแรงสู่ศูนย์กลางขณะเคลื่อนที่',720,364,{align:'left'}));
  return D('ลูกตุ้มอย่างง่าย',1260,560,O);}

/* 3 Atwood machine */
function T_atwood(){const O=[];const cx=420,cy=170,r=50;O.push(mkShape('ceiling',cx,92,{w:220,h:20}),mkLine('line',cx,101,cx,cy,{stroke:'#1f2937',sw:3}),mkShape('pulley',cx,cy,{w:2*r*60/56,h:2*r*60/56}));
  const x1=cx-r,x2=cx+r,y1=380,y2=470;O.push(mkLine('line',x1,cy,x1,y1,{stroke:'#475569',sw:2}),mkLine('line',x2,cy,x2,y2,{stroke:'#475569',sw:2}),
    mkShape('block',x1,y1+30,{w:64,h:60,label:'m₁',lsz:20}),mkShape('block',x2,y2+36,{w:76,h:72,label:'m₂',lsz:20,fill:'#fca5a5',stroke:'#991b1b'}));
  O.push(arw(x1,y1,x1,y1-80,'#2563eb','T'),arw(x2,y2,x2,y2-80,'#2563eb','T',{lo:-1}),arw(x1,y1+60,x1,y1+60+70,'#dc2626','m₁g'),arw(x2,y2+72,x2,y2+72+100,'#dc2626','m₂g',{lo:-1}),
    arw(x1-80,y1+60,x1-80,y1-10,'#7c3aed','a',{sw:2}),arw(x2+90,y2,x2+90,y2+70,'#7c3aed','a',{sw:2,lo:-1}));
  O.push(title('เครื่องแอทวูด (m₂ > m₁)',450,46),math('a = (m₂ − m₁) g / (m₁ + m₂)',700,240,{align:'left'}),math('T = 2m₁m₂ g / (m₁ + m₂)',700,290,{align:'left'}),
    txt('ตัวอย่าง: m₁ = 2 kg, m₂ = 3 kg, g = 9.8 m/s²',700,350,{size:14,align:'left'}),txt('a = 1.96 m/s² ,  T = 23.5 N',700,376,{size:14,align:'left',color:'#475569'}),note('ถือว่าเชือกเบา ยืดไม่ได้ และรอกไม่มีมวล ไม่มีแรงเสียดทาน',700,410,{align:'left'}));
  return D('เครื่องแอทวูด',1080,700,O);}

/* 4 Uniform circular motion */
function T_circular(){const O=[];const cx=400,cy=340,r=210,ph=40*D2R,bx=cx+r*Math.cos(ph),by=cy-r*Math.sin(ph);
  O.push(mkShape('circle',cx,cy,{w:2*r,h:2*r,fill:'none',stroke:'#94a3b8',sw:1.6,dash:'dash'}),mkShape('point',cx,cy,{w:8,h:8}),mkLine('line',cx,cy,bx,by,{stroke:'#475569',sw:1.6,label:'r',ls:'math',lsz:19,lo:-1}),mkShape('ball',bx,by,{w:34,h:34,fill:'#fcd34d'}));
  const tx=-Math.sin(ph),ty=-Math.cos(ph);O.push(arw(bx,by,bx+tx*130,by+ty*130,'#2563eb','v'),arw(bx,by,bx+(cx-bx)/r*110,by+(cy-by)/r*110,'#dc2626','a_c'),mkLine('curve',cx+60,cy+10,cx+10,cy-60,{he:true,stroke:'#16a34a',sw:2,cx:cx+62,cy:cy-62,label:'ω',ls:'math',lsz:18,lc:'#16a34a'}));
  O.push(title('การเคลื่อนที่แบบวงกลมด้วยอัตราเร็วคงที่',500,44),math('a_c = v²/r = ω²r',740,250,{align:'left'}),math('F_c = m v²/r',740,300,{align:'left'}),math('v = ωr ,  T = 2πr / v',740,350,{align:'left'}),
    note('ความเร็วมีทิศสัมผัสวงกลม',740,400,{align:'left'}),note('ความเร่งสู่ศูนย์กลางชี้เข้าหาจุดศูนย์กลางเสมอ (ตั้งฉากกับความเร็ว)',740,424,{align:'left'}));
  return D('การเคลื่อนที่แบบวงกลม',1180,620,O);}

/* 5 Vectors: resolving and adding forces */
function T_vectors(){const O=[];const ox=140,oy=440,F=260,th=35*D2R,fx=F*Math.cos(th),fy=F*Math.sin(th);
  O.push(arw(ox-20,oy,ox+330,oy,'#94a3b8','',{sw:1.4}),arw(ox,oy+20,ox,oy-250,'#94a3b8','',{sw:1.4}),txt('x',ox+340,oy+14,{size:16,font:'serif',italic:true}),txt('y',ox-14,oy-250,{size:16,font:'serif',italic:true}),
    arw(ox,oy,ox+fx,oy-fy,'#dc2626','F'),arw(ox,oy,ox+fx,oy,'#2563eb','F_x',{dash:'dash',lo:-1}),arw(ox,oy,ox,oy-fy,'#16a34a','F_y',{dash:'dash'}),dash(ox+fx,oy-fy,ox+fx,oy),dash(ox+fx,oy-fy,ox,oy-fy),ang(ox,oy,0,-th,42,'θ'),
    math('F_x = F cos θ',ox+40,oy+60,{align:'left'}),math('F_y = F sin θ',ox+40,oy+92,{align:'left'}),math('F = √(F_x² + F_y²)',ox+40,oy+124,{align:'left'}),txt('การแตกเวกเตอร์',ox+150,140,{bold:true,size:17}));
  const ax=620,ay=470,A=[200,-40],B=[70,-190],Rv=[A[0]+B[0],A[1]+B[1]];
  O.push(arw(ax,ay,ax+A[0],ay+A[1],'#2563eb','A'),arw(ax+A[0],ay+A[1],ax+Rv[0],ay+Rv[1],'#16a34a','B',{lo:-1}),arw(ax,ay,ax+B[0],ay+B[1],'#16a34a','',{dash:'dash',sw:1.8}),dash(ax+B[0],ay+B[1],ax+Rv[0],ay+Rv[1],'#93c5fd'),
    arw(ax,ay,ax+Rv[0],ay+Rv[1],'#dc2626','R = A + B'),txt('การรวมเวกเตอร์ (หางต่อหัว / สี่เหลี่ยมด้านขนาน)',ax+140,140,{bold:true,size:17}),note('เส้นประ = วาด B จากจุดเริ่มต้นเดียวกัน ได้สี่เหลี่ยมด้านขนาน',ax+140,ay+60));
  O.push(title('เวกเตอร์ของแรง',520,52));return D('เวกเตอร์ของแรง',1060,620,O);}

/* 6 SHM: x, v, a against time (A = 5 cm, T = 2 s) */
function T_shm(){const O=[];const A=.05,w=Math.PI;const mk=(y,e,c,lab,yl,ym)=>{const g=graph(250,y,720,180,{fns:[{e,c}],xmin:0,xmax:4,ymin:-ym,ymax:ym,xl:'t (s)',yl});O.push(g,txt(lab,232,y+90,{size:15,bold:true,color:c,align:'right'}));return g;};
  mk(100,`${A}*cos(pi*x)`,'#2563eb','การกระจัด','x (m)',.06);mk(300,`-${(A*w).toFixed(4)}*sin(pi*x)`,'#16a34a','ความเร็ว','v (m/s)',.2);mk(500,`-${(A*w*w).toFixed(4)}*cos(pi*x)`,'#dc2626','ความเร่ง','a (m/s²)',.6);
  O.push(mkShape('spring_hang',90,330,{w:50,h:240}),title('การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย',560,44),
    math('x = A cos ωt',330,712),math('v = −Aω sin ωt',560,712),math('a = −Aω² cos ωt = −ω²x',820,712),note(`A = 5 cm · T = 2 s (ω = π rad/s) · v สูงสุด = Aω ≈ ${(A*w).toFixed(3)} m/s · a สูงสุด = Aω² ≈ ${(A*w*w).toFixed(3)} m/s²`,560,744));
  return D('การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย',1000,770,O);}

/* 7 Refraction: n1 = 1.00, n2 = 1.50, θ1 = 45° */
function T_snell(){const O=[];const X=450,Y=320,n1=1,n2=1.5,t1=45*D2R,t2=Math.asin(n1*Math.sin(t1)/n2),L=230;
  O.push(mkShape('rect',X,Y+150,{w:760,h:300,fill:'#dbeafe',stroke:'none',sw:0,op:.8}),mkLine('line',70,Y,830,Y,{stroke:'#1e3a8a',sw:1.6}),dash(X,Y-250,X,Y+260));
  const ix=X-L*Math.sin(t1),iy=Y-L*Math.cos(t1),rx=X+L*Math.sin(t2),ry=Y+L*Math.cos(t2),fx=X+L*Math.sin(t1),fy=Y-L*Math.cos(t1);
  O.push(mkLine('ray',ix,iy,X,Y,{stroke:'#dc2626',sw:2.4}),mkLine('ray',X,Y,rx,ry,{stroke:'#dc2626',sw:2.4}),mkLine('ray',X,Y,fx,fy,{stroke:'#fca5a5',sw:1.6,dash:'dash'}),
    ang(X,Y,-Math.PI/2,-Math.PI/2-t1,54,'θ₁'),ang(X,Y,Math.PI/2,Math.PI/2-t2,64,'θ₂'),txt('อากาศ  n₁ = 1.00',150,Y-30,{size:15,align:'left'}),txt('แก้ว  n₂ = 1.50',150,Y+36,{size:15,align:'left',color:'#1e3a8a'}),
    txt('เส้นแนวฉาก',X+10,Y-238,{size:13,color:'#64748b',align:'left'}),txt('รังสีตกกระทบ',ix-6,iy-14,{size:14,color:'#b91c1c'}),txt('รังสีหักเห',rx+6,ry+16,{size:14,color:'#b91c1c'}),txt('รังสีสะท้อน (บางส่วน)',fx+4,fy-14,{size:13,color:'#f87171'}));
  O.push(title('การหักเหของแสง (กฎของสเนลล์)',450,44),math('n₁ sin θ₁ = n₂ sin θ₂',880,230,{align:'left'}),txt(`θ₁ = 45°  →  θ₂ = ${(t2/D2R).toFixed(1)}°`,880,280,{size:16,align:'left'}),
    txt(`มุมวิกฤตแก้ว→อากาศ  θc = ${(Math.asin(1/1.5)/D2R).toFixed(1)}°`,880,322,{size:15,align:'left',color:'#475569'}),note('แสงเข้าสู่ตัวกลางที่ดัชนีหักเหมากกว่า จะเบนเข้าหาเส้นแนวฉาก',880,360,{align:'left'}));
  return D('การหักเหของแสง',1240,620,O);}

/* 8 Double-slit interference */
function T_dslit(){const O=[];const yc=300,xs=360,xS=920,dpx=40,Dy=78;O.push(mkShape('laser',150,yc,{w:120,h:48}),mkShape('double_slit',xs,yc,{w:16,h:200}),mkShape('screen',xS,yc,{w:16,h:440}),dash(170,yc,xS,yc));
  for(let m=-3;m<=3;m++){const I=Math.pow(Math.cos(m*Math.PI/7),2);O.push(mkShape('rect',xS+36,yc+m*Dy,{w:26,h:22,fill:'#dc2626',stroke:'none',sw:0,op:+(0.25+0.75*I).toFixed(2)}),note(m===0?'m = 0':`m = ${m<0?'+':'−'}${Math.abs(m)}`,xS+62,yc+m*Dy,{size:12,align:'left'}));}
  const P=[xS,yc-Dy],s1=[xs,yc-dpx/2],s2=[xs,yc+dpx/2];O.push(mkLine('ray',260,yc-6,xs,yc-6,{stroke:'#ef4444',sw:1.4}),mkLine('line',s1[0],s1[1],P[0],P[1],{stroke:'#2563eb',sw:1.8}),mkLine('line',s2[0],s2[1],P[0],P[1],{stroke:'#16a34a',sw:1.8}),
    mkLine('double',xs-30,s1[1],xs-30,s2[1],{label:'d',ls:'math',lsz:18,lo:-1}),mkLine('double',xs,yc+170,xS,yc+170,{label:'L',ls:'math',lsz:18}),txt('P (แถบสว่าง m = 1)',P[0]-10,P[1]-20,{size:13,align:'right',color:'#1d4ed8'}),mkLine('double',xS-26,yc,xS-26,yc-Dy,{label:'y',ls:'math',lsz:17,lo:-1}));
  O.push(title('การแทรกสอดของแสงผ่านสลิตคู่ (ยังก์)',540,44),math('d sin θ = mλ  (แถบสว่าง)',1110,180,{align:'left'}),math('d sin θ = (m + ½)λ  (แถบมืด)',1110,224,{align:'left'}),math('Δy = λL / d  (มุมเล็ก)',1110,268,{align:'left'}),
    note('ผลต่างระยะทางจากสลิตทั้งสองถึงจุด P เท่ากับจำนวนเต็มเท่าของความยาวคลื่น → เสริมกัน',1110,312,{align:'left'}),note('ระยะ L ในภาพย่อลงมาก (ในการทดลองจริง L ≫ d)',1110,336,{align:'left'}));
  return D('การแทรกสอดสลิตคู่',1720,600,O);}

/* 9 Standing waves on a string fixed at both ends */
function T_standing(){const O=[];[1,2,3].forEach((n,i)=>{const y=100+i*190;const g=graph(160,y,620,160,{fns:[{e:`sin(${n}*pi*x)`,c:'#2563eb'},{e:`-sin(${n}*pi*x)`,c:'#2563eb'},{e:`0.5*sin(${n}*pi*x)`,c:'#93c5fd'},{e:`-0.5*sin(${n}*pi*x)`,c:'#93c5fd'}],xmin:0,xmax:1,ymin:-1.3,ymax:1.3,xl:'x/L',yl:'y',ticks:false,grid:false,sw:2});
    const M=gmap(g);O.push(g,txt(`n = ${n}`,120,y+80,{size:17,bold:true,align:'right'}),txt(n===1?'ฮาร์มอนิกที่ 1 (มูลฐาน)':`ฮาร์มอนิกที่ ${n}`,820,y+60,{size:15,align:'left',bold:true}),math(`λ = 2L/${n}`.replace('/1',''),820,y+92,{align:'left',size:17}),math(`f = ${n===1?'':n}v/2L`,820,y+122,{align:'left',size:17}));
    for(let k=0;k<=n;k++)O.push(mkShape('point',M.X(k/n),M.Y(0),{w:9,h:9,fill:'#dc2626',stroke:'#dc2626'}));for(let k=0;k<n;k++)O.push(note('A',M.X((k+.5)/n),M.Y(1.15),{color:'#16a34a',size:13}));});
  O.push(title('คลื่นนิ่งในเส้นเชือกที่ตรึงปลายทั้งสอง',500,44),note('จุดสีแดง = บัพ (N, ไม่สั่น) · A = ปฏิบัพ (สั่นมากที่สุด) · เส้นจาง = รูปคลื่นที่เวลาอื่น',500,690),note('ความยาวเชือกเท่ากับจำนวนเต็มเท่าของครึ่งความยาวคลื่น: L = nλ/2',500,714));
  return D('คลื่นนิ่ง',1000,740,O);}

/* 10 Photoelectric effect: K_max against frequency (h = 4.136×10⁻¹⁵ eV·s) */
function T_photo(){const O=[];const h=.4136,W1=2.28,W2=4.31,f1=W1/h,f2=W2/h;/* f in units of 10¹⁴ Hz */
  const g=graph(420,110,560,380,{fns:[{e:`${h}*(x-${f1.toFixed(3)})`,c:'#2563eb'},{e:`${h}*(x-${f2.toFixed(3)})`,c:'#dc2626'}],xmin:0,xmax:16,ymin:0,ymax:4,xl:'f (×10¹⁴ Hz)',yl:'K_max (eV)'});const M=gmap(g);O.push(g);
  O.push(mkShape('photoelectric',220,260,{w:300,h:195}),txt(`โซเดียม W = ${W1} eV`,M.X(12)+4,M.Y(h*(12-f1))-18,{size:13,color:'#2563eb',bold:true,align:'left'}),txt(`สังกะสี W = ${W2} eV`,M.X(15)-6,M.Y(h*(15-f2))+22,{size:13,color:'#dc2626',bold:true,align:'right'}),
    txt(`f₀ = ${f1.toFixed(2)}`,M.X(f1),M.Y(0)-14,{size:12,color:'#2563eb'}),txt(`f₀ = ${f2.toFixed(2)}`,M.X(f2),M.Y(0)-14,{size:12,color:'#dc2626'}));
  O.push(title('ปรากฏการณ์โฟโตอิเล็กทริก',540,46),math('K_{max} = hf − W',220,430),txt('ความชัน = h ≈ 4.14 × 10⁻¹⁵ eV·s (เท่ากันทุกโลหะ)',700,540,{size:14}),note('ความถี่ขีดเริ่ม f₀ = W/h — แสงที่ความถี่ต่ำกว่านี้ไม่ทำให้อิเล็กตรอนหลุด ไม่ว่าแสงจะเข้มเพียงใด',700,566));
  return D('ปรากฏการณ์โฟโตอิเล็กทริก',1080,600,O);}

/* 11 Series–parallel circuit with worked values */
function T_spc(){const O=[];const W=(a,b,elbow)=>{const l=mkLine('wire',0,0,0,0,{elbow});l.a1={id:a[0].id,a:a[1]};l.a2={id:b[0].id,a:b[1]};return l;};
  const bat=mkShape('cell',150,330,{rot:90,label:'ε = 12 V',lp:'left',lsz:16}),R1=mkShape('resistor',360,180,{label:'R₁ = 4 Ω',lp:'bottom',lsz:15}),J1=mkShape('junction',520,180),J2=mkShape('junction',820,180),
    R2=mkShape('resistor',670,180,{label:'R₂ = 6 Ω',lp:'top',lsz:15}),R3=mkShape('resistor',670,300,{label:'R₃ = 3 Ω',lp:'bottom',lsz:15}),A=mkShape('ammeter',480,480,{}),V=mkShape('voltmeter',360,70,{});
  O.push(bat,R1,J1,J2,R2,R3,A,V,W([bat,'l'],[R1,'l'],'vh'),W([R1,'r'],[J1,'c'],'hv'),W([J1,'c'],[R2,'l'],'hv'),W([R2,'r'],[J2,'c'],'hv'),W([J1,'c'],[R3,'l'],'vh'),W([R3,'r'],[J2,'c'],'hv'),W([J2,'c'],[A,'r'],'vh'),W([A,'l'],[bat,'r'],'hv'),W([V,'l'],[R1,'l'],'hv'),W([V,'r'],[R1,'r'],'hv'));
  O.push(arw(230,160,290,160,'#dc2626','I = 2 A',{sw:2,lsz:15}),title('วงจรผสม: อนุกรม–ขนาน',520,40),
    math('R_{รวม} = R₁ + R₂R₃/(R₂+R₃) = 4 + 2 = 6 Ω',900,420,{align:'left',size:17}),math('I = ε / R_{รวม} = 12/6 = 2 A',900,456,{align:'left',size:17}),math('V₁ = IR₁ = 8 V ,  V_{ขนาน} = 4 V',900,492,{align:'left',size:17}),math('I₂ = 4/6 ≈ 0.67 A ,  I₃ = 4/3 ≈ 1.33 A',900,528,{align:'left',size:17}),
    note('โวลต์มิเตอร์ต่อขนานกับ R₁ อ่านได้ 8 V · แอมมิเตอร์ต่ออนุกรม อ่านได้ 2 A (ถือว่าแบตเตอรี่ไม่มีความต้านทานภายใน)',640,600));
  return D('วงจรผสมอนุกรม–ขนาน',1300,640,O);}

const idx=TPL.findIndex(t=>t[3]==='shared');
TPL.splice(idx<0?TPL.length:idx,0,['โพรเจกไทล์','กลศาสตร์ · เวกเตอร์ความเร็ว',T_projectile],['ลูกตุ้มอย่างง่าย','กลศาสตร์ · แตกแรง',T_pendulum],['เครื่องแอทวูด','กลศาสตร์ · กฎข้อ 2 ของนิวตัน',T_atwood],
  ['การเคลื่อนที่แบบวงกลม','กลศาสตร์ · ความเร่งสู่ศูนย์กลาง',T_circular],['เวกเตอร์ของแรง','แตกและรวมเวกเตอร์',T_vectors],['ฮาร์มอนิกอย่างง่าย','กราฟ x, v, a – t',T_shm],
  ['การหักเหของแสง','กฎของสเนลล์',T_snell],['การแทรกสอดสลิตคู่','การทดลองของยังก์',T_dslit],['คลื่นนิ่ง','บัพและปฏิบัพ n = 1–3',T_standing],['โฟโตอิเล็กทริก','K_max – f และฟังก์ชันงาน',T_photo],['วงจรผสม','อนุกรม–ขนาน พร้อมตัวเลข',T_spc]);
window.__physTpl={T_projectile,T_pendulum,T_atwood,T_circular,T_vectors,T_shm,T_snell,T_dslit,T_standing,T_photo,T_spc};
})();
