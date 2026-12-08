// I.Fixify AR: product catalogue, materials and procedural 3D models.
// Models are generic shapes at the makers' listed sizes (mm). No brand photos or logos.
import * as T from 'three';
import { RoundedBoxGeometry as RBG } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ---------- catalogue ---------- */
export const CATS = ['All','TV & audio','Fridges & cooking','Small appliances','Laundry','Aircon & air','Sofas & chairs','Tables & desks','Storage & beds','Decor & bath'];
const P = (c,b,m,p,w,h,d,el,o={}) => Object.assign({c,b,m,n:b+' '+m,p,w,h,d,el},o);
// el = usual height above the floor (mm): wall-mounted and countertop items
export const CAT = [
P('TV & audio','Samsung','Neo QLED QN90 55"','tv',1227,706,30,1000),P('TV & audio','Samsung','Neo QLED QN90 65"','tv',1446,830,30,950),P('TV & audio','Samsung','Neo QLED QN90 75"','tv',1673,957,30,900),P('TV & audio','Samsung','Neo QLED QN90 85"','tv',1891,1083,30,850),
P('TV & audio','Samsung','The Frame 55"','frame',1238,708,25,1100),P('TV & audio','Samsung','The Frame 65"','frame',1459,835,25,1050),P('TV & audio','LG','OLED evo C4 65"','tv',1441,827,30,950),P('TV & audio','LG','OLED evo C4 55"','tv',1222,703,30,1000),
P('TV & audio','Samsung','Soundbar HW-Q990','bar',1232,69,138,820),P('TV & audio','Sonos','Arc soundbar','bar',1141,87,116,820),
P('Fridges & cooking','Samsung','Bespoke AI French Door 648L','fridgeFD',912,1853,683,0,{col:'#e9e9e6'}),P('Fridges & cooking','Samsung','Bespoke AI Side-by-Side 655L','fridgeSBS',912,1780,716,0,{col:'#2b2c2f'}),P('Fridges & cooking','Samsung','Bespoke AI Top Mount 410L','fridgeTM',700,1855,672,0,{col:'#d9dbdc'}),P('Fridges & cooking','LG','InstaView Side-by-Side','fridgeSBS',913,1790,735,0,{col:'#9ea2a6'}),
P('Fridges & cooking','Bosch','Series 6 built-in oven','oven',594,595,40,800),P('Fridges & cooking','Bosch','Series 6 built-in microwave','micro',594,382,40,1420),P('Fridges & cooking','Bosch','Series 4 chimney hood 90 cm','hood',900,640,500,1500),
P('Small appliances','Ninja','Foodi Dual Zone air fryer AF300','airfryer',380,315,265,900),P('Small appliances','Ninja','CREAMi ice cream maker','creami',170,410,300,900,{approx:1}),P('Small appliances','Ninja','Professional blender','blender',220,430,200,900,{approx:1}),
P('Small appliances','Nespresso','Vertuo Next','coffee',142,314,429,900,{col:'#2a2a2c'}),P('Small appliances',"De'Longhi",'Magnifica S','coffee',238,351,430,900,{col:'#1e1e20'}),P('Small appliances','Dyson','Purifier Cool TP07','tower',220,1050,220,0),
P('Laundry','Samsung','Bespoke AI washer 12 kg','washer',600,850,600,0),P('Laundry','Samsung','Bespoke AI heat pump dryer 9 kg','dryer',600,850,600,0),P('Laundry','LG','Front-load washer 10 kg','washer',600,850,600,0),
P('Aircon & air','Mitsubishi Electric','Starmex 9,000 BTU','aircon',799,290,232,2050),P('Aircon & air','Daikin','iSmile 9,000 BTU','aircon',770,285,225,2050),
P('Sofas & chairs','Castlery','Dawson 3 seater','sofa',2280,860,950,0,{col:'#b9aa95',approx:1}),P('Sofas & chairs','IKEA','KIVIK 3-seat sofa','sofa',2280,830,950,0,{col:'#8e9188'}),P('Sofas & chairs','IKEA','EKTORP 3-seat sofa','sofa',2180,880,880,0,{col:'#e7e2d6'}),P('Sofas & chairs','IKEA','LANDSKRONA 3-seat sofa','sofaL',2040,890,890,0,{col:'#4a5a4c'}),
P('Sofas & chairs','IKEA','POÄNG armchair','armchair',680,1000,820,0,{col:'#d8cfbf'}),P('Sofas & chairs','IKEA','STRANDMON wing chair','wing',820,1010,960,0,{col:'#7a8a96'}),P('Sofas & chairs','IKEA','ADDE chair','chair',390,770,470,0),
P('Tables & desks','IKEA','LISABO dining table 140','dtable',1400,740,780,0,{fin:'oak'}),P('Tables & desks','IKEA','EKEDALEN extendable table 120','dtable',1200,750,800,0,{fin:'walnut'}),P('Tables & desks','IKEA','LACK coffee table','ctable',900,450,550,0,{fin:'charcoal'}),P('Tables & desks','IKEA','MICKE desk 105','desk',1050,750,500,0),
P('Storage & beds','IKEA','PAX wardrobe 100','pax',1000,2360,580,0),P('Storage & beds','IKEA','PAX wardrobe 150','pax',1500,2360,580,0),P('Storage & beds','IKEA','BILLY bookcase 80','billy',800,2020,280,0),P('Storage & beds','IKEA','HEMNES TV bench 183','tvbench',1830,570,470,0),P('Storage & beds','IKEA','MALM queen bed frame','bed',1760,1000,2090,0),
P('Decor & bath','I.Fixify','Framed art 600×800','art',600,800,30,1200),P('Decor & bath','I.Fixify','Round mirror Ø600','mirrorR',600,600,30,1300),P('Decor & bath','I.Fixify','LED mirror 500×800','mirrorL',500,800,30,1100),P('Decor & bath','I.Fixify','Wall-hung vanity 800','vanity',800,500,460,350),
P('Decor & bath','I.Fixify','Floating shelf 900','shelf',900,40,200,1500),P('Decor & bath','I.Fixify','Wall lamp','lamp',140,300,150,1700),P('Decor & bath','I.Fixify','Rug 1600×2300','rug',1600,10,2300,0)];
CAT.forEach((c,i)=>c.i=i);
// items that hang on a wall rather than stand on the floor or a counter
export const WALL = new Set(['tv','frame','oven','micro','hood','aircon','art','mirrorR','mirrorL','vanity','shelf','lamp']);
export const FAB = [['#8e9188','Grey'],['#e7e2d6','Ivory'],['#b9aa95','Sand'],['#4a5a4c','Forest'],['#2f3a4f','Navy'],['#7a4b3a','Rust'],['#2b2c2f','Charcoal']];
export const FIN = [{id:'white',n:'Matte white',c:'#ecebe7'},{id:'oak',n:'Light oak',c:'#c9a67b',wood:1},{id:'walnut',n:'Walnut',c:'#6b4a33',wood:1},{id:'charcoal',n:'Charcoal',c:'#3a3b3e'}];

/* ---------- tiles ---------- */
export const MATS = [{id:'calacatta',n:'Calacatta marble',c:'#eeebe6',r:.18},{id:'concrete',n:'Grey concrete',c:'#9f9e9a',r:.8},{id:'slate',n:'Charcoal slate',c:'#3c3e42',r:.7},{id:'oak',n:'Oak wood plank',c:'#c49a6c',r:.55},{id:'terrazzo',n:'Terrazzo',c:'#e2dcd2',r:.4},{id:'sage',n:'Sage matte',c:'#9fae98',r:.75},{id:'white',n:'Gloss white',c:'#f6f6f4',r:.1},{id:'beige',n:'Sand beige',c:'#d8c8ad',r:.6}];
export const SIZES = [[300,300],[300,600],[600,600],[600,1200],[800,800],[200,1200],[900,1800]];
export const GC = [['#f1efea','White'],['#b9b7b2','Light grey'],['#6f6d69','Mid grey'],['#2b2b2c','Charcoal']];

export function rng(seed){let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function makeNoise(seed){const r=rng(seed),p=new Float32Array(65536);for(let i=0;i<65536;i++)p[i]=r();
  const g=(x,y)=>p[((y&255)<<8)|(x&255)],sm=t=>t*t*(3-2*t);
  const v=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=sm(x-xi),yf=sm(y-yi),a=g(xi,yi),b=g(xi+1,yi),c=g(xi,yi+1),d=g(xi+1,yi+1);return a+(b-a)*xf+(c-a)*yf+(a-b-c+d)*xf*yf};
  return(x,y,o)=>{let s=0,a=.5,f=1,t=0;for(let i=0;i<o;i++){s+=a*v(x*f,y*f);t+=a;a*=.5;f*=2}return s/t}}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
const sheets={};
export function sheet(id){if(sheets[id])return sheets[id];
  const N=512,c=mk(N),x=c.getContext('2d'),d=x.createImageData(N,N),D=d.data;
  let h=0;for(const ch of id)h=h*31+ch.charCodeAt(0);const nz=makeNoise(h%9973+1),r=rng(h%7919+3);
  for(let y=0;y<N;y++)for(let i=0;i<N;i++){let R=200,G=200,B=200;const u=i/N*6,v=y/N*6;
    if(id==='calacatta'){const n=nz(u*.7,v*.7,5),t=Math.pow(1-Math.min(1,Math.abs(Math.sin((u*.5+v*.35)*1.2+n*5))*7),2)*.75,t2=Math.pow(1-Math.min(1,Math.abs(Math.sin((u*.25-v*.6)*1.7+n*6))*14),2)*.35,k=Math.max(t,t2)*(.55+nz(u*1.5,v*1.5,3)*.6),b=246-nz(u*3,v*3,3)*9;R=b-k*80;G=b-2-k*78;B=b-5-k*70}
    else if(id==='concrete'){const n=nz(u*2,v*2,5),m=nz(u*14,v*14,2),b=135+n*50+m*16;R=b;G=b-1;B=b-4}
    else if(id==='slate'){const b=48+nz(u*1.5,v*4,5)*30;R=b;G=b+2;B=b+6}
    else if(id==='oak'||id==='walnut'){const n=nz(u*.1,v*2.5,4),ring=Math.sin(v*9+n*8)*.5+.5,b=nz(u*.8,v*22,2);
      if(id==='oak'){R=200-ring*30-b*14;G=160-ring*26-b*12;B=112-ring*20-b*8}else{R=118-ring*30-b*12;G=82-ring*22-b*9;B=58-ring*16-b*7}}
    else if(id==='terrazzo'){const b=226+nz(u*6,v*6,2)*10;R=b;G=b-5;B=b-12}
    else if(id==='sage'){const n=nz(u*3,v*3,3);R=150+n*14;G=166+n*14;B=144+n*12}
    else if(id==='white'){const n=nz(u*3,v*3,3);R=G=B=242+n*10}
    else if(id==='beige'){const n=nz(u*2,v*2,4);R=210+n*20;G=194+n*18;B=166+n*16}
    const o=(y*N+i)*4;D[o]=R;D[o+1]=G;D[o+2]=B;D[o+3]=255}
  x.putImageData(d,0,0);
  if(id==='terrazzo'){const cols=['#7d7a74','#b4876a','#3c3d3f','#c9c3b8','#8f9a8c','#ffffff'];for(let k=0;k<1100;k++){x.fillStyle=cols[k%6];x.beginPath();const cx=r()*N,cy=r()*N,s=1.5+r()*6;for(let a=0;a<6;a++){const an=a/6*Math.PI*2+r(),rr=s*(.5+r()*.7);x[a?'lineTo':'moveTo'](cx+Math.cos(an)*rr,cy+Math.sin(an)*rr)}x.fill()}}
  return sheets[id]=c}

// One repeating unit of a tiled floor, drawn in mm, as a canvas texture.
// t = {mat,size:[a,b],grout,gc,layout:'straight'|'half'|'third',rot}
export function tileUnit(t){let[a,b]=t.size;if(t.rot)[a,b]=[b,a];
  const rows=t.layout==='half'?2:t.layout==='third'?3:1,UW=a,UH=b*rows;
  const px=Math.min(2048,Math.max(512,Math.round(Math.max(UW,UH)*1.4)));const sc=px/Math.max(UW,UH);
  const c=mk(Math.round(UW*sc),Math.round(UH*sc)),x=c.getContext('2d');x.scale(sc,sc);
  const g=Math.max(t.grout,1.2/sc),sh=sheet(t.mat),N=512,k=N/1200,r=rng(7),off=t.layout==='half'?.5:t.layout==='third'?1/3:0,rs=t.mat==='oak'&&b>a;
  x.fillStyle=t.gc;x.fillRect(0,0,UW,UH);
  for(let j=0;j<rows;j++){const y=j*b,sx=-((j*off)%1)*a;
    for(let X=sx;X<UW;X+=a){const dw=a-g,dh=b-g,L=rs?b:a,M=rs?a:b,sw=Math.min(N,L*k),shh=Math.min(N,M*k),p1=r()*(N-sw),p2=r()*(N-shh),tone=r();
      for(const ox of [0,X<0?UW:0]){if(ox===0&&X<0&&X+a<=0)continue;const XX=X+ox;
        if(rs){x.save();x.translate(XX+a/2,y+b/2);x.rotate(Math.PI/2);x.drawImage(sh,p1,p2,sw,shh,-dh/2,-dw/2,dh,dw);x.restore()}
        else x.drawImage(sh,p1,p2,sw,shh,XX+g/2,y+g/2,dw,dh);
        x.fillStyle=tone<.5?`rgba(0,0,0,${((.5-tone)*.09).toFixed(3)})`:`rgba(255,255,255,${((tone-.5)*.09).toFixed(3)})`;x.fillRect(XX+g/2,y+g/2,dw,dh)}}}
  return {canvas:c,w:UW,h:UH}}
export function tileMaterial(t){const u=tileUnit(t),tx=new T.CanvasTexture(u.canvas);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=8;
  const M=MATS.find(m=>m.id===t.mat)||MATS[0];return {mat:new T.MeshPhysicalMaterial({map:tx,roughness:M.r,clearcoat:M.r<.3?.6:0,clearcoatRoughness:.15,envMapIntensity:.6}),uw:u.w,uh:u.h}}

/* ---------- materials ---------- */
const MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
const std=o=>new T.MeshStandardMaterial(Object.assign({envMapIntensity:.7},o));
const phys=o=>new T.MeshPhysicalMaterial(Object.assign({envMapIntensity:.8},o));
const fabric=c=>mat('fab'+c,()=>phys({color:c,roughness:.95,sheen:1,sheenRoughness:.7,sheenColor:new T.Color(c).offsetHSL(0,0,.18)}));
const woodM=id=>mat('wood'+id,()=>{const F=FIN.find(f=>f.id===id);if(!F||!F.wood)return phys({color:F?F.c:'#ddd',roughness:.5,clearcoat:.2});const tx=new T.CanvasTexture(sheet(id));tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=8;return phys({map:tx,roughness:.5,clearcoat:.25,clearcoatRoughness:.4})});
const enamel=c=>mat('en'+c,()=>phys({color:c,roughness:.32,clearcoat:.6,clearcoatRoughness:.2}));
const glassBlack=()=>mat('gb',()=>phys({color:0x050608,roughness:.06,metalness:.2,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.3}));
const steel=()=>mat('st',()=>std({color:0xc9cdd0,metalness:1,roughness:.26}));
const darkMetal=()=>mat('dm',()=>std({color:0x2a2b2e,metalness:.85,roughness:.35}));
const plastic=c=>mat('pl'+c,()=>phys({color:c,roughness:.38,clearcoat:.3}));
const clear=()=>mat('cl',()=>phys({color:0xdde8ee,roughness:.05,transparent:true,opacity:.32,clearcoat:1}));
const mirror=()=>mat('mi',()=>phys({color:0xc4cfd6,metalness:.55,roughness:.1,clearcoat:1,envMapIntensity:1.6}));
const glow=c=>mat('gl'+c,()=>std({color:c,emissive:c,emissiveIntensity:1.2}));
const texMat=(c,r=.6)=>{const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return phys({map:tx,roughness:r})};

/* ---------- geometry helpers (mm, origin at bottom centre, front faces +z) ---------- */
function scaleUV(geo,a,b){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*a/1200,uv.getY(i)*b/1200);uv.needsUpdate=true}
function add(g,geo,m,x,y,z,rx=0,ry=0,rz=0){const me=new T.Mesh(geo,m);me.position.set(x,y,z);me.rotation.set(rx,ry,rz);me.castShadow=me.receiveShadow=true;g.add(me);return me}
function bx(g,w,h,d,r,m,x=0,y=0,z=0,rx=0,ry=0){const rr=Math.max(0,Math.min(r,w/2-.5,h/2-.5,d/2-.5));const geo=rr>1?new RBG(w,h,d,3,rr):new T.BoxGeometry(w,h,d);if(m.map)scaleUV(geo,w,Math.max(h,d));return add(g,geo,m,x,y+h/2,z,rx,ry)}
function cyl(g,rt,rb,h,m,x=0,y=0,z=0,seg=32,rx=0){return add(g,new T.CylinderGeometry(rt,rb,h,seg),m,x,y+h/2,z,rx)}
function plane(g,w,h,m,x,yc,z){const me=new T.Mesh(new T.PlaneGeometry(w,h),m);me.position.set(x,yc,z);g.add(me);return me}
function art(w,h,kind){const px=512,c=mk(px,Math.round(px*h/w)),x=c.getContext('2d'),s=px/w;x.scale(s,s);
  if(kind==='rug'){x.fillStyle='#8e8273';x.fillRect(0,0,w,h);x.fillStyle='#ddd5c6';x.fillRect(60,60,w-120,h-120);x.strokeStyle='#8e8273';x.lineWidth=14;for(let i=0;i<4;i++)x.strokeRect(150+i*70,150+i*70,w-300-i*140,h-300-i*140)}
  else{x.fillStyle='#efe9df';x.fillRect(0,0,w,h);x.fillStyle='#FFC72C';x.beginPath();x.arc(w*.62,h*.36,Math.min(w,h)*.17,0,7);x.fill();x.fillStyle='#2f3033';x.beginPath();x.moveTo(w*.18,h*.84);x.lineTo(w*.18,h*.52);x.arc(w*.38,h*.52,w*.2,Math.PI,0);x.lineTo(w*.58,h*.84);x.fill();x.fillStyle='#9fae98';x.fillRect(w*.6,h*.6,w*.22,h*.24)}
  return c}

/* ---------- product builders ---------- */
const B={
  tv(g,{w,h,d}){bx(g,w,h,d,5,glassBlack());bx(g,w*.5,h*.5,18,0,darkMetal(),0,h*.25,-d/2-9)},
  frame(g,{w,h,d}){bx(g,w,h,d,3,enamel('#f1f0ec'));plane(g,w-60,h-60,texMat(art(w,h)),0,h/2,d/2+1)},
  bar(g,{w,h,d}){bx(g,w,h,d,h*.45,fabric('#26272a'))},
  fridge(g,c){const{w,h,d,p}=c,m=enamel(c.col||'#e9e9e6'),s=steel(),dt=30,body=d-dt,fz=d/2-dt/2,hz=d/2+14;bx(g,w,h,body,18,m,0,0,-dt/2);
    const door=(x,y,ww,hh)=>bx(g,ww-6,hh-6,dt,10,m,x,y+3,fz),hd=(x,y,ww,hh)=>bx(g,ww,hh,22,8,s,x,y,hz);
    bx(g,w-20,50,10,0,darkMetal(),0,0,d/2-dt-6);
    if(p==='fridgeFD'){door(-w/4,h*.4,w/2,h*.6);door(w/4,h*.4,w/2,h*.6);door(0,h*.21,w,h*.19);door(0,h*.03,w,h*.18);hd(-32,h*.5,18,h*.3);hd(32,h*.5,18,h*.3);hd(0,h*.36,w*.4,18);hd(0,h*.17,w*.4,18)}
    else if(p==='fridgeSBS'){door(-w/4,h*.03,w/2,h*.97);door(w/4,h*.03,w/2,h*.97);hd(-32,h*.3,18,h*.42);hd(32,h*.3,18,h*.42)}
    else{door(0,h*.7,w,h*.3);door(0,h*.03,w,h*.67);hd(w/2-60,h*.76,18,h*.16);hd(w/2-60,h*.38,18,h*.26)}},
  oven(g,{w,h,d}){bx(g,w,h,d,4,glassBlack());bx(g,w*.84,h*.1,6,3,plastic('#2b2c2f'),0,h*.84,d/2+2);bx(g,w*.8,18,22,8,steel(),0,h*.74,d/2+14);bx(g,w*.8,h*.6,4,8,phys({color:0x1b2026,roughness:.05,clearcoat:1}),0,h*.08,d/2+1)},
  micro(g,{w,h,d}){bx(g,w,h,d,4,glassBlack());bx(g,w*.62,h*.7,4,6,phys({color:0x1b2026,roughness:.05,clearcoat:1}),-w*.12,h*.15,d/2+1);bx(g,16,h*.5,22,6,steel(),w*.26,h*.25,d/2+12)},
  hood(g,{w,h,d}){const s=steel();bx(g,w,50,d,6,s);const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w*.17,230);sh.lineTo(-w*.17,230);sh.closePath();
    const geo=new T.ExtrudeGeometry(sh,{depth:d*.9,bevelEnabled:false});add(g,geo,s,0,50,-d/2);bx(g,w*.3,h-280,d*.5,0,s,0,280,-d*.25);bx(g,w*.16,14,6,3,glassBlack(),0,16,d/2+1)},
  airfryer(g,{w,h,d}){const b=plastic('#1d1e20');bx(g,w,h,d,40,b);bx(g,w*.86,h*.14,8,6,plastic('#2d2f33'),0,h*.8,d/2);for(const X of[-.24,.24]){bx(g,w*.44,h*.6,20,14,plastic('#151618'),w*X,h*.08,d/2);bx(g,w*.22,22,30,10,plastic('#33353a'),w*X,h*.34,d/2+20)};bx(g,40,14,4,4,glow('#7fd3ff'),0,h*.86,d/2+5)},
  creami(g,{w,h,d}){bx(g,w,h,d,26,plastic('#1d1e20'));cyl(g,w*.36,w*.33,h*.3,clear(),0,h*.12,d*.18);bx(g,w*.8,h*.08,d*.6,10,plastic('#2d2f33'),0,0,d*.1)},
  blender(g,{w,h,d}){bx(g,w,h*.32,d,20,plastic('#1d1e20'));cyl(g,w*.48,w*.34,h*.6,clear(),0,h*.32,0,32);cyl(g,w*.49,w*.49,h*.06,plastic('#1d1e20'),0,h*.92,0,32)},
  coffee(g,c){const{w,h,d}=c;bx(g,w,h,d,26,plastic(c.col||'#222'),0,0,-10);bx(g,w*.8,h*.05,d*.35,6,steel(),0,h*.06,d*.3);cyl(g,w*.16,w*.13,h*.2,enamel('#f5f3ee'),0,h*.11,d*.3)},
  tower(g,{w,h,d}){const b=plastic('#d5d7d9');cyl(g,w/2,w/2,h*.38,b,0,0,0,48);const o=new T.Shape(),r=w/2,H=h*.62;o.absarc(0,H-r,r,0,Math.PI,false);o.lineTo(-r,r*.3);o.lineTo(r,r*.3);o.closePath();const hole=new T.Path(),ri=r*.62;hole.absarc(0,H-r,ri,0,Math.PI,false);hole.lineTo(-ri,r*.6);hole.lineTo(ri,r*.6);hole.closePath();o.holes.push(hole);
    add(g,new T.ExtrudeGeometry(o,{depth:d*.5,bevelEnabled:true,bevelThickness:6,bevelSize:6,bevelSegments:3}),plastic('#e3e5e7'),0,h*.38-r*.3,-d*.25);bx(g,w*.4,30,6,4,glassBlack(),0,h*.28,w/2-2)},
  washer(g,c){const{w,h,d,p}=c;bx(g,w,h,d,16,enamel('#f3f3f1'));bx(g,w-14,h*.14,8,4,plastic('#e5e6e5'),0,h*.84,d/2);bx(g,w*.3,h*.06,4,3,glassBlack(),w*.18,h*.88,d/2+6);
    add(g,new T.TorusGeometry(w*.3,22,18,64),steel(),0,h*.48,d/2+16);add(g,new T.CircleGeometry(w*.29,64),p==='washer'?phys({color:0x3a4652,roughness:.05,clearcoat:1,transparent:true,opacity:.92}):plastic('#3a3c40'),0,h*.48,d/2+12);cyl(g,w*.07,w*.07,30,steel(),-w*.36,h*.86,d/2+6,24,Math.PI/2)},
  aircon(g,{w,h,d}){bx(g,w,h,d,50,enamel('#f7f7f5'));bx(g,w*.9,34,12,10,plastic('#2a2b2e'),0,h*.1,d/2-6);bx(g,40,10,4,3,glow('#9fe2ff'),w*.35,h*.72,d/2+1)},
  sofa(g,c){const{w,h,d,p}=c,f=fabric(c.col||'#999'),arm=Math.min(220,w*.1),leg=p==='sofaL'?160:70,lm=p==='sofaL'?darkMetal():woodM('walnut');
    for(const sx of[-1,1])for(const sz of[-1,1])cyl(g,16,12,leg,lm,sx*(w/2-arm*.6),0,sz*(d/2-80),16);
    const baseH=h*.28;bx(g,w,baseH,d,30,f,0,leg,0);for(const sx of[-1,1])bx(g,arm,h*.64-leg,d,60,f,sx*(w/2-arm/2),leg,0);
    bx(g,w-2*arm+40,h-leg-baseH-60,200,40,f,0,leg+baseH-10,-d/2+100);
    const n=w>1900?3:2,cw=(w-2*arm)/n;for(let i=0;i<n;i++){const x=-w/2+arm+cw*(i+.5);bx(g,cw-12,h*.16,d-300,60,f,x,leg+baseH-20,80);bx(g,cw-16,h-leg-baseH-h*.12,190,70,f,x,leg+baseH+h*.08,-d/2+250,-.14)}},
  armchair(g,c){const{w,h,d}=c,f=fabric(c.col||'#d8cfbf'),wd=woodM('oak');
    for(const sx of[-1,1]){const x=sx*(w/2-20);const cv=new T.CatmullRomCurve3([new T.Vector3(x,0,d*.45),new T.Vector3(x,h*.3,d*.38),new T.Vector3(x,h*.4,d*.05),new T.Vector3(x,h*.6,-d*.3),new T.Vector3(x,h*.98,-d*.45)]);add(g,new T.TubeGeometry(cv,40,18,10),wd,0,0,0);
      add(g,new T.TubeGeometry(new T.LineCurve3(new T.Vector3(x,12,d*.45),new T.Vector3(x,12,-d*.35)),4,16,10),wd,0,0,0)}
    bx(g,w-60,80,d*.5,40,f,0,h*.36,d*.08,-.12);bx(g,w-70,h*.58,90,45,f,0,h*.42,-d*.32,-.42)},
  wing(g,c){const{w,h,d}=c,f=fabric(c.col||'#7a8a96'),wd=woodM('walnut');for(const sx of[-1,1])for(const sz of[-1,1])cyl(g,18,14,140,wd,sx*(w/2-70),0,sz*(d/2-90),16);
    bx(g,w,h*.3,d,40,f,0,140,0);bx(g,w*.8,h*.72,190,50,f,0,140,-d/2+95,-.06);for(const sx of[-1,1])bx(g,140,h*.5,d*.55,50,f,sx*(w/2-70),h*.3,-d*.2);for(const sx of[-1,1])bx(g,130,h*.2,d*.8,40,f,sx*(w/2-65),h*.4,d*.08);bx(g,w-280,110,d-260,50,f,0,h*.44,80)},
  chair(g,{w,h,d}){const m=steel(),p=plastic('#f1f0ec');for(const sx of[-1,1])for(const sz of[-1,1])cyl(g,9,9,h*.57,m,sx*(w/2-30),0,sz*(d/2-40),12);bx(g,w,24,d*.9,8,p,0,h*.57,0);bx(g,w*.9,h*.28,18,8,p,0,h*.68,-d/2+25,-.12)},
  table(g,c){const{w,h,d,p}=c,m=p==='desk'?enamel('#f2f1ee'):woodM(c.fin||'oak'),t=p==='ctable'?50:28,l=p==='ctable'?50:40;bx(g,w,t,d,4,m,0,h-t,0);for(const sx of[-1,1])for(const sz of[-1,1])bx(g,l,h-t,l,3,m,sx*(w/2-60),0,sz*(d/2-60));
    if(p==='ctable')bx(g,w-120,24,d-120,3,m,0,140,0);if(p==='desk'){bx(g,w*.34,h*.35,d-40,4,m,w*.3,h*.6-t,0);bx(g,w*.3,6,4,2,steel(),w*.3,h*.78,d/2-18)}},
  pax(g,{w,h,d}){const m=enamel('#f3f2ee');bx(g,w,h,d,4,m);const n=Math.max(2,Math.round(w/500));for(let i=1;i<n;i++)bx(g,4,h-20,4,0,darkMetal(),-w/2+i*w/n,10,d/2+1);for(let i=0;i<n;i++){const hx=-w/2+(i%2?i*w/n+40:(i+1)*w/n-40);cyl(g,12,12,22,steel(),hx,h*.48,d/2+11,16,Math.PI/2)}},
  billy(g,{w,h,d}){const m=enamel('#f3f2ee'),t=18;bx(g,t,h,d,2,m,-w/2+t/2);bx(g,t,h,d,2,m,w/2-t/2);bx(g,w,t,d,2,m,0,h-t);bx(g,w,70,d,2,m,0,0);bx(g,w,h,6,0,enamel('#e9e7e1'),0,0,-d/2+3);
    const cols=['#c0533b','#2e4e6b','#e0b54a','#59704f','#d7d0c3','#6b4a33'],r=rng(4);for(let y=70+t;y<h-300;y+=350){bx(g,w-2*t,t,d-10,1,m,0,y+330,0);let x=-w/2+t+10;while(x<w/2-t-60){const bw=22+r()*38,bh=200+r()*110;bx(g,bw-2,bh,d*.75,2,plastic(cols[(r()*6)|0]),x+bw/2,y,0);x+=bw+2;if(r()<.08)x+=70}}},
  tvbench(g,{w,h,d}){const m=enamel('#f3f2ee');for(const sx of[-1,1])for(const sz of[-1,1])bx(g,40,100,40,3,m,sx*(w/2-50),0,sz*(d/2-50));bx(g,w,h-100,d,6,m,0,100,0);for(const X of[-1,0,1])bx(g,w/3-10,(h-100)*.82,8,4,X===0?phys({color:0x9aa3a8,roughness:.05,transparent:true,opacity:.6}):m,X*w/3,100+(h-100)*.09,d/2);for(const X of[-1,1])bx(g,80,12,16,4,steel(),X*w/3,100+(h-100)*.6,d/2+8)},
  bed(g,{w,h,d}){const m=enamel('#e9e6df');bx(g,w,300,d,20,m,0,0,0);bx(g,w,h,70,20,m,0,0,-d/2+35);bx(g,w-70,220,d-120,60,phys({color:'#fbfaf7',roughness:.9,sheen:1}),0,300,50);bx(g,w-40,70,d*.62,40,fabric('#c9cfd4'),0,500,d*.17);for(const sx of[-1,1])bx(g,w*.38,140,420,70,fabric('#ffffff'),sx*w*.22,510,-d/2+320)},
  art(g,{w,h,d}){bx(g,w,h,d,3,plastic('#1d1d1e'));plane(g,w-80,h-80,texMat(art(w,h),.85),0,h/2,d/2+1)},
  mirrorR(g,{w,d}){const r=w/2;add(g,new T.CylinderGeometry(r,r,d,64),plastic('#2a2a2b'),0,r,0,Math.PI/2);add(g,new T.CylinderGeometry(r-18,r-18,d+2,64),mirror(),0,r,1,Math.PI/2)},
  mirrorL(g,{w,h,d}){bx(g,w,h,d,60,glow('#fff1cc'));bx(g,w-20,h-20,d+4,52,mirror(),0,10,0)},
  vanity(g,{w,h,d}){bx(g,w,h*.86,d,6,woodM('walnut'));bx(g,w+20,h*.14,d+20,6,enamel('#f6f5f2'),0,h*.86,0);bx(g,w-10,4,4,0,darkMetal(),0,h*.45,d/2+1)},
  shelf(g,{w,h,d}){bx(g,w,h,d,3,woodM('oak'))},
  lamp(g,{w,h,d}){cyl(g,w*.35,w*.35,30,darkMetal(),0,h*.85,-d/2+15,24,Math.PI/2);cyl(g,w/2,w*.4,h*.7,glow('#ffe7b0'),0,h*.1,0,32)},
  rug(g,{w,h,d}){const m=texMat(art(w,d,'rug'),.98);const me=bx(g,w,Math.max(h,8),d,2,m);me.castShadow=false}
};
const MAP={fridgeFD:'fridge',fridgeSBS:'fridge',fridgeTM:'fridge',sofaL:'sofa',dtable:'table',ctable:'table',desk:'table',dryer:'washer'};

// Build a product as a Three.js group in metres, front facing +z. Origin: bottom centre (wall items: bottom centre of the back face).
export function buildModel(c,opt={}){const inner=new T.Group();const spec=Object.assign({},c,opt);
  (B[MAP[c.p]||c.p]||B.tv)(inner,spec);
  const box=new T.Box3().setFromObject(inner);const g=new T.Group();
  inner.position.z=WALL.has(c.p)?-box.min.z:-(box.min.z+box.max.z)/2;// wall items: back face at z=0; others: centred
  g.add(inner);g.scale.setScalar(.001);g.userData.c=c;return g}
