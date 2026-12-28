/* Spiele. #spiel lädt das 3D-Laufspiel (flitzer.js), #kugelflug ist das 2D-Spiel hier.
   Kugelflug: Der Affe fliegt in seiner Kugel zwischen Stiften durch und sammelt Bananen.
   Alles wird auf ein Feld von 400 x 600 gezeichnet und in festen Schritten (1/120 s) gerechnet,
   damit es auf jedem Gerät gleich schnell läuft. */
(function(){
"use strict";
const box=document.getElementById("app"), nav=document.getElementById("mainnav");
const link=document.createElement("a");
link.href="#spiel"; link.dataset.nav="spiel"; link.textContent="Spiel";
nav.appendChild(link);

const W=400, H=600, BREIT=62, SPITZE=44, R=17, RB=25, PX=112, ABSTAND=275, BODEN=26, ZONE=12;
const DUNKEL="#1B2A4A", GELB="#FFC145";
const ruhig=matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Spielstand ---------- */
const FIGUREN=[
  {id:"normal",name:"Affe",preis:0,ring:"#2F5BD7"},
  {id:"party",name:"Party",preis:40,ring:"#AF2F9B"},
  {id:"brille",name:"Cool",preis:100,ring:"#1B2A4A"},
  {id:"krone",name:"König",preis:200,ring:"#D99A00"},
  {id:"astro",name:"Astro",preis:350,ring:"#8FA3C7"},
  {id:"regenbogen",name:"Bunt",preis:600,ring:"#D3143F"}
];
const AUFGABEN=[
  {t:"Flieg in einer Runde durch 5 Lücken",k:"tore",n:5,b:10},
  {t:"Sammle 15 Bananen in einer Runde",k:"bananen",n:15,b:15},
  {t:"Flieg 3-mal genau durch die Mitte",k:"perfekt",n:3,b:20},
  {t:"Flieg bis in den Abend",k:"zone",n:1,b:20},
  {t:"Sammle 30 Bananen in einer Runde",k:"bananen",n:30,b:25},
  {t:"Lass dich vom Schild retten",k:"gerettet",n:1,b:25},
  {t:"Flieg bis in die Nacht",k:"zone",n:2,b:40},
  {t:"Flieg 4-mal nacheinander genau durch die Mitte",k:"serie",n:4,b:50},
  {t:"Flieg bis ins Weltall",k:"zone",n:3,b:60},
  {t:"Sammle 60 Bananen in einer Runde",k:"bananen",n:60,b:80}
];
const MEDAILLEN=[[10,"Bronze","#B8743A"],[25,"Silber","#8D99AE"],[50,"Gold","#D99A00"],[100,"Platin","#4BA3B5"]];
const stand=Object.assign({bananen:0,figuren:["normal"],figur:"normal",aufgabe:0,ton:true},lesen());
function lesen(){ try{ const x=JSON.parse(localStorage.getItem("w4a_spiel")); return x&&typeof x==="object"&&Array.isArray(x.figuren)?x:{}; }catch(e){ return {}; } }
function merken(){ try{ localStorage.setItem("w4a_spiel",JSON.stringify(stand)); }catch(e){} }
let rekordHier=0;
function rekord(n){
  if(n!==undefined){ rekordHier=n; try{ localStorage.setItem("w4a_kugel",n); }catch(e){} return n; }
  try{ return Math.max(rekordHier,Number(localStorage.getItem("w4a_kugel"))||0); }catch(e){ return rekordHier; }
}
function figur(){ return FIGUREN.find(f=>f.id===stand.figur)||FIGUREN[0]; }

/* ---------- Töne (im Browser erzeugt, keine Dateien) ---------- */
let ac=null;
function tonAn(){ if(!stand.ton) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.state!=="running") ac.resume(); }catch(e){ ac=null; } }
function ton(f1,f2,dauer,art,laut,spaeter){
  if(!ac||!stand.ton||ac.state!=="running") return;
  const t=ac.currentTime+(spaeter||0), o=ac.createOscillator(), g=ac.createGain();
  o.type=art||"triangle"; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+dauer);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(laut||0.08,t+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t+dauer);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+dauer+0.02);
}
const klang={
  flug:()=>ton(300,520,.09,"triangle",.05),
  tor:()=>ton(660,680,.09,"triangle",.07),
  perfekt:n=>[0,4,7].forEach((h,i)=>ton(660*Math.pow(2,(h+Math.min(n,6))/12),662*Math.pow(2,(h+Math.min(n,6))/12),.12,"triangle",.07,i*.06)),
  banane:n=>ton(880*Math.pow(2,(n%8)/12),1100*Math.pow(2,(n%8)/12),.07,"sine",.06),
  extra:()=>[523,659,784,1047].forEach((f,i)=>ton(f,f,.11,"triangle",.07,i*.055)),
  schild:()=>ton(700,180,.25,"sawtooth",.05),
  aus:()=>{ ton(320,70,.4,"sawtooth",.07); ton(160,45,.5,"triangle",.1,.03); }
};
function ruettel(ms){ if(stand.ton&&navigator.vibrate) try{ navigator.vibrate(ms); }catch(e){} }

/* ---------- Bilder ---------- */
const kopf=new Image(); let kopfDa=false; kopf.onload=()=>{ kopfDa=true; };
const BANANE_D="M5 3.500C4.200 12 9.500 20.500 19.500 20c1.500-.100 1.800-1.600.500-2.200C13.500 15 9.300 10.300 7.600 3.200 7.200 2 5.100 2.200 5 3.500z";
const BANANE=new Path2D(BANANE_D);
const bananeSVG='<svg class="sp-ban" viewBox="0 0 24 24" aria-hidden="true"><path d="'+BANANE_D+'"/></svg>';
const FARBEN=[["#4A78F0","#2F5BD7","#2448AD"],["#2BA873","#108354","#0B6440"],["#EC6D24","#C54A05","#963703"],["#8A3BB5","#6A1B93","#4C0D6E"],["#CF3345","#A81526","#7D0B18"],["#CF55BB","#AF2F9B","#872277"]];
let stifte=null;
function stiftBild(f){ /* Spitze oben */
  const c=document.createElement("canvas"), h=560, k=2; c.width=(BREIT+6)*k; c.height=h*k;
  const x=c.getContext("2d"); x.scale(k,k); x.translate(3,0);
  const m=BREIT/2;
  x.fillStyle="#F3D3A6"; x.beginPath(); x.moveTo(m,2); x.lineTo(BREIT,SPITZE+8); x.lineTo(0,SPITZE+8); x.closePath(); x.fill();
  [f[0],f[1],f[2]].forEach((farbe,i)=>{ const l=i*BREIT/3, r=(i+1)*BREIT/3; x.fillStyle=farbe; x.beginPath(); x.moveTo(l,h); x.lineTo(l,SPITZE); x.quadraticCurveTo((l+r)/2,SPITZE+13,r,SPITZE); x.lineTo(r,h); x.closePath(); x.fill(); });
  x.fillStyle=f[1]; x.beginPath(); x.moveTo(m,2); x.lineTo(m+m*.34,2+SPITZE*.34); x.lineTo(m-m*.34,2+SPITZE*.34); x.closePath(); x.fill();
  x.strokeStyle=DUNKEL; x.lineWidth=2.5; x.lineJoin="round"; x.beginPath(); x.moveTo(0,h+5); x.lineTo(0,SPITZE); x.lineTo(m,2); x.lineTo(BREIT,SPITZE); x.lineTo(BREIT,h+5); x.stroke();
  return c;
}

/* ---------- Hintergrund: Morgen, Abend, Nacht, Weltall ---------- */
const ZONEN=[
  {name:"Morgen", o:"#9FD0FF",u:"#EAF6FF",fern:"#A9CDE8",nah:"#7DB98B",boden:"#4E8F63",sterne:0,ball:"#FFE08A"},
  {name:"Abend",  o:"#5747B0",u:"#FFB36E",fern:"#8F5AA0",nah:"#5A3B7E",boden:"#3A2659",sterne:.15,ball:"#FF8A4A"},
  {name:"Nacht",  o:"#0B1436",u:"#31489A",fern:"#22336E",nah:"#17224F",boden:"#0D1534",sterne:1,ball:"#F2F0DC"},
  {name:"Weltall",o:"#07030F",u:"#371560",fern:"#3E3A5C",nah:"#2B2842",boden:"#1B192E",sterne:1,ball:"#E08A5A"}
];
function rgb(h){ return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); }
ZONEN.forEach(z=>["o","u","fern","nah","boden","ball"].forEach(k=>{ z[k]=rgb(z[k]); }));
function misch(a,b,t){ return "rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(",")+")"; }
const STERNE=Array.from({length:46},(_,i)=>{ const z=n=>{ const v=Math.sin(i*n)*43758.5; return v-Math.floor(v); }; return [z(12.9898)*W,z(78.233)*H*.72,i%5===0?1.8:1]; });
function huegel(x,schub,hoehe,welle,hub){
  x.beginPath(); x.moveTo(0,H);
  for(let i=0;i<=W+8;i+=8){ const p=(i+schub)/welle; x.lineTo(i,H-hoehe-Math.sin(p)*hub-Math.sin(p*2.3+1)*hub*.45); }
  x.lineTo(W,H); x.closePath(); x.fill();
}
function hintergrund(x,r){
  const a=ZONEN[r.zoneAlt%4], b=ZONEN[r.zone%4], t=r.wechsel, weg=ruhig.matches?0:r.weg;
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,misch(a.o,b.o,t)); g.addColorStop(1,misch(a.u,b.u,t));
  x.fillStyle=g; x.fillRect(-10,-10,W+20,H+20);
  const s=a.sterne+(b.sterne-a.sterne)*t;
  if(s>.02){ x.fillStyle="#fff"; STERNE.forEach((p,i)=>{ x.globalAlpha=s*(.45+.4*Math.abs(Math.sin(r.t/60+i))); x.beginPath(); x.arc(((p[0]-weg*.04)%W+W)%W,p[1],p[2],0,7); x.fill(); }); x.globalAlpha=1; }
  x.fillStyle=misch(a.ball,b.ball,t); x.beginPath(); x.arc(310,120,34,0,7); x.fill();
  if(r.zone%4===3){ x.strokeStyle="rgba(255,235,205,"+(.75*t)+")"; x.lineWidth=5; x.beginPath(); x.ellipse(310,120,56,13,-.35,-.15,Math.PI+.15); x.stroke(); }
  if(s<.9){ x.fillStyle="rgba(255,255,255,"+(.75*(1-s))+")"; [[60,95,1],[250,190,.7],[420,70,.85]].forEach(w=>{ const cx=((w[0]-weg*.12)%(W+160)+W+160)%(W+160)-80; x.beginPath(); x.ellipse(cx,w[1],38*w[2],13*w[2],0,0,7); x.ellipse(cx-14*w[2],w[1]-10*w[2],18*w[2],14*w[2],0,0,7); x.ellipse(cx+12*w[2],w[1]-13*w[2],20*w[2],17*w[2],0,0,7); x.fill(); }); }
  x.fillStyle=misch(a.fern,b.fern,t); huegel(x,weg*.18,120,95,24);
  if(r.zone%4!==3){ /* Bachtelturm auf dem hinteren Hügel */
  const tx=((300-weg*.18)%620+620)%620-60, p=(tx+weg*.18)/95, ty=H-120-Math.sin(p)*24-Math.sin(p*2.3+1)*10.8;
  x.strokeStyle=x.fillStyle; x.lineWidth=2.5; x.beginPath(); x.moveTo(tx-9,ty+8); x.lineTo(tx-3,ty-52); x.moveTo(tx+9,ty+8); x.lineTo(tx+3,ty-52); for(let i=0;i<4;i++){ x.moveTo(tx-8+i*1.5,ty-4-i*13); x.lineTo(tx+7-i*1.2,ty-14-i*13); } x.moveTo(tx,ty-52); x.lineTo(tx,ty-76); x.stroke(); x.fillRect(tx-7,ty-57,14,7); }
  x.fillStyle=misch(a.nah,b.nah,t); huegel(x,weg*.4+200,62,70,17);
}

/* ---------- Ablauf ---------- */
let schrift="sans-serif", raf=0, run=null, ctx=null, el={}, zustand="aus";
function neuerLauf(){
  return {y:H*.36,vy:0,winkel:0,los:false,lebt:true,tore:[],punkte:0,weg:0,t:0,zone:0,zoneAlt:0,wechsel:1,schild:false,schutz:0,magnet:0,zeitlupe:0,
    teile:[],texte:[],spur:[],beben:0,druck:0,letzte:0,rest:0,ende:0,nr:0,kette:0,z:{tore:0,bananen:0,perfekt:0,serie:0,serieJetzt:0,zone:0,gerettet:0}};
}
function tor(x,vorher,nr){
  const luecke=Math.max(134,182-nr*1.5), rand=58, min=rand+luecke/2, max=H-BODEN-rand-luecke/2;
  let m=min+Math.random()*(max-min);
  if(vorher) m=Math.max(vorher.m-185,Math.min(vorher.m+185,m));
  const wackel=nr>=14&&Math.random()<Math.min(.5,.2+nr/150)?18+Math.min(16,nr/3):0;
  const g={x:x,m:m,mitte:m,luecke:luecke,wackel:wackel,phase:Math.random()*6,durch:false,f:nr%6,dinge:[]};
  if(vorher&&Math.random()<.8){ /* Bananen zeigen den Weg von Lücke zu Lücke */
    const n=nr>4&&Math.random()<.35?5:3, von=vorher.x+BREIT+26, bis=x-26;
    const extra=nr>=5&&Math.random()<.2?["schild","magnet","zeitlupe"][Math.floor(Math.random()*3)]:"";
    for(let i=0;i<n;i++){ const t=(i+1)/(n+1), k=(1-Math.cos(t*Math.PI))/2; g.dinge.push({x:von+(bis-von)*t,y:vorher.m+(m-vorher.m)*k,art:extra&&i===(n-1)/2?extra:"banane"}); }
  }
  return g;
}
function flug(){
  if(!run||zustand!=="spiel"||!run.lebt) return;
  if(!run.los){ run.los=true; sage(""); }
  run.vy=-6.5; run.druck=1; klang.flug();
  if(!ruhig.matches) for(let i=0;i<3;i++) run.teile.push({x:PX-10,y:run.y+14,vx:-1-Math.random()*1.6,vy:1+Math.random()*1.6,l:16,g:16,f:"rgba(255,255,255,.8)",r:3});
}
function funken(x,y,f,n){ if(ruhig.matches) n=Math.min(n,4); for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; run.teile.push({x:x,y:y,vx:Math.cos(a)*(1.4+Math.random()*1.8),vy:Math.sin(a)*(1.4+Math.random()*1.8),l:24,g:24,f:f,r:3}); } }
function text(t,x,y,f){ run.texte.push({t:t,x:x,y:y,l:52,f:f||"#fff"}); }
function punkt(n){ run.punkte+=n; el.fs.textContent=run.punkte; el.fs.classList.remove("huepf"); void el.fs.offsetWidth; el.fs.classList.add("huepf"); }
function sage(t){ el.fq.textContent=t; }

/* Abstand der Kugel zu einem Stift: Rechteck und dreieckige Spitze. spitze = Höhe der Spitze, r = Richtung zum Schaft */
function trifft(g,spitze,r){
  const px=PX-g.x, py=(run.y-spitze)*r; /* Spitze bei (BREIT/2,0), Schaft ab y=SPITZE */
  if(py>=SPITZE){ const dx=Math.max(-px,0,px-BREIT); if(dx<R) return true; }
  const kante=(ax,ay,bx,by)=>{ const vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy))); return Math.hypot(px-ax-vx*t,py-ay-vy*t)<R; };
  const m=BREIT/2;
  if(kante(m,0,0,SPITZE)||kante(m,0,BREIT,SPITZE)) return true;
  return py>0&&py<SPITZE&&Math.abs(px-m)<m*py/SPITZE;
}
function getroffen(boden){
  const r=run;
  if(r.schutz>0){ if(boden){ r.y=H-BODEN-R; r.vy=-7; } return; }
  if(r.schild){
    r.schild=false; r.schutz=80; r.z.gerettet++; klang.schild(); ruettel(40); funken(PX,r.y,"#8FE3FF",16); text("Gerettet!",PX+20,r.y-34,"#8FE3FF");
    if(boden) r.y=H-BODEN-R; r.vy=-6; return;
  }
  r.lebt=false; r.vy=-5; r.beben=ruhig.matches?0:14; r.ende=62; klang.aus(); ruettel(90); funken(PX,r.y,GELB,18);
  el.pause.hidden=true;
}

function schritt(k){
    const r=run;
  r.t+=k; r.beben=Math.max(0,r.beben-k); r.druck=Math.max(0,r.druck-.09*k); r.wechsel=Math.min(1,r.wechsel+.012*k);
  r.teile=r.teile.filter(s=>(s.l-=k)>0); r.teile.forEach(s=>{ s.x+=s.vx*k; s.y+=s.vy*k; });
  r.texte=r.texte.filter(s=>(s.l-=k)>0); r.texte.forEach(s=>{ s.y-=.7*k; });
  if(!r.lebt){ r.vy+=.4*k; r.y=Math.min(H-BODEN-R,r.y+r.vy*k); r.winkel+=.14*k*(r.y<H-BODEN-R-1?1:0); r.ende-=k; if(r.ende<=0&&zustand==="spiel") schluss(); return; }
  if(!r.los){ r.y=H*(zustand==="start"?.27:.44)+Math.sin(r.t/18)*8; r.weg+=1.2*k; r.winkel=Math.sin(r.t/30)*.08; return; }
  const tempo=Math.min(4.4,2.35+r.z.tore*.045);
  r.magnet=Math.max(0,r.magnet-k); r.zeitlupe=Math.max(0,r.zeitlupe-k); r.schutz=Math.max(0,r.schutz-k);
  r.vy=Math.min(r.vy+.36*k,9); r.y+=r.vy*k; if(r.y<R+2){ r.y=R+2; r.vy=Math.max(0,r.vy); }
  r.winkel+=(Math.max(-.45,Math.min(.75,r.vy*.085))-r.winkel)*.16*k;
  r.weg+=tempo*k;
  if(!r.tore.length||r.tore[r.tore.length-1].x<W+40){ const v=r.tore[r.tore.length-1]; r.tore.push(tor(v?v.x+ABSTAND:W+90,v,r.nr++)); }
  if(r.tore[0].x<-BREIT-30) r.tore.shift();
  for(const g of r.tore){
    g.x-=tempo*k;
    if(g.wackel) g.mitte=g.m+Math.sin(r.t/34+g.phase)*g.wackel;
    for(const d of g.dinge){
      d.x-=tempo*k; if(d.weg) continue;
      const dx=PX-d.x, dy=r.y-d.y, w=Math.hypot(dx,dy);
      if(r.magnet>0&&d.art==="banane"&&w<175&&w>1){ d.x+=dx/w*7.5*k; d.y+=dy/w*7.5*k; }
      if(w<RB+13){
        d.weg=true;
        if(d.art==="banane"){ r.z.bananen++; r.kette=r.t-r.letzte<70?r.kette+1:0; r.letzte=r.t; el.fb.textContent=r.z.bananen; klang.banane(r.kette); funken(d.x,d.y,GELB,6); }
        else{ klang.extra(); if(d.art==="schild") r.schild=true; else r[d.art]=d.art==="magnet"?420:330; const n=EXTRA[d.art]; funken(d.x,d.y,n.f,12); text(n.n,PX+24,r.y-32,n.f); }
      }
    }
    if(!g.durch&&PX>g.x+BREIT/2){
      g.durch=true; r.z.tore++;
      if(Math.abs(r.y-g.mitte)<17){ r.z.perfekt++; r.z.serieJetzt++; r.z.serie=Math.max(r.z.serie,r.z.serieJetzt); punkt(2); klang.perfekt(r.z.serieJetzt); text(r.z.serieJetzt>1?"Perfekt x"+r.z.serieJetzt:"Perfekt!",PX+10,r.y-34,GELB); }
      else{ r.z.serieJetzt=0; punkt(1); klang.tor(); }
      const z=Math.floor(r.z.tore/ZONE); if(z!==r.zone){ r.zoneAlt=r.zone; r.zone=z; r.wechsel=0; r.z.zone=z; r.titel=130; }
    }
    if(PX+R>g.x&&PX-R<g.x+BREIT&&(trifft(g,g.mitte-g.luecke/2,-1)||trifft(g,g.mitte+g.luecke/2,1))){ getroffen(false); if(!r.lebt) return; }
  }
  if(r.titel>0) r.titel-=k;
  if(figur().id==="regenbogen"||r.zeitlupe>0||r.magnet>0){ if(!r.spur.length||r.t-r.spur[r.spur.length-1].t>2) r.spur.push({t:r.t,y:r.y}); }
  r.spur=r.spur.filter(s=>r.t-s.t<34);
  if(r.y>H-BODEN-R) getroffen(true);
}
const EXTRA={schild:{n:"Schild",f:"#8FE3FF"},magnet:{n:"Magnet",f:"#FF8E8E"},zeitlupe:{n:"Zeitlupe",f:"#C9B6FF"}};

/* ---------- Zeichnen ---------- */
function affe(x,f,rad){ /* Kugel mit Kopf, um (0,0) */
  x.fillStyle="#EAF1FF"; x.beginPath(); x.arc(0,0,rad,0,7); x.fill();
  if(kopfDa){ x.save(); x.beginPath(); x.arc(0,0,rad-1,0,7); x.clip(); x.drawImage(kopf,-rad*.98,-rad*.94,rad*1.96,rad*1.96); x.restore(); }
  x.lineWidth=rad*.13; x.strokeStyle=f.ring; x.beginPath(); x.arc(0,0,rad,0,7); x.stroke();
  x.save(); x.scale(rad,rad); x.lineJoin="round"; x.lineCap="round";
  if(f.id==="party"){ x.rotate(-.12); x.fillStyle="#AF2F9B"; x.strokeStyle=DUNKEL; x.lineWidth=.08; x.beginPath(); x.moveTo(-.48,-.82); x.lineTo(0,-1.95); x.lineTo(.48,-.82); x.quadraticCurveTo(0,-1.02,-.48,-.82); x.fill(); x.stroke(); x.fillStyle=GELB; [[-.14,-1.12],[.17,-1.24],[0,-1.52]].forEach(p=>{ x.beginPath(); x.arc(p[0],p[1],.09,0,7); x.fill(); }); x.beginPath(); x.arc(0,-1.96,.17,0,7); x.fill(); x.stroke(); }
  if(f.id==="brille"){ x.translate(0,-.18); x.rotate(-.26); x.fillStyle="#111827"; [[-.29,0],[.29,0]].forEach(p=>{ x.beginPath(); x.moveTo(p[0]-.25,-.15); x.lineTo(p[0]+.25,-.15); x.quadraticCurveTo(p[0]+.26,.2,p[0],.2); x.quadraticCurveTo(p[0]-.26,.2,p[0]-.25,-.15); x.fill(); }); x.strokeStyle="#111827"; x.lineWidth=.09; x.beginPath(); x.moveTo(-.85,-.06); x.lineTo(-.5,-.12); x.lineTo(.5,-.12); x.lineTo(.85,-.06); x.stroke(); x.strokeStyle="rgba(255,255,255,.75)"; x.lineWidth=.06; x.beginPath(); x.moveTo(-.4,-.06); x.lineTo(-.28,.06); x.moveTo(.18,-.06); x.lineTo(.3,.06); x.stroke(); }
  if(f.id==="krone"){ x.rotate(-.1); x.fillStyle=GELB; x.strokeStyle=DUNKEL; x.lineWidth=.08; x.beginPath(); x.moveTo(-.58,-.8); x.lineTo(-.66,-1.5); x.lineTo(-.3,-1.15); x.lineTo(0,-1.65); x.lineTo(.3,-1.15); x.lineTo(.66,-1.5); x.lineTo(.58,-.8); x.quadraticCurveTo(0,-1.02,-.58,-.8); x.fill(); x.stroke(); x.fillStyle="#D3143F"; x.beginPath(); x.arc(0,-1.14,.1,0,7); x.fill(); }
  if(f.id==="astro"){ x.strokeStyle="#EEF2FA"; x.lineWidth=.24; x.beginPath(); x.arc(0,0,1.08,0,7); x.stroke(); x.strokeStyle=DUNKEL; x.lineWidth=.06; x.beginPath(); x.arc(0,0,1.21,0,7); x.stroke(); x.fillStyle="#C54A05"; x.beginPath(); x.arc(1.12,.25,.2,0,7); x.fill(); x.stroke(); x.strokeStyle="#EEF2FA"; x.lineWidth=.09; x.beginPath(); x.moveTo(.6,-1.05); x.lineTo(.8,-1.5); x.stroke(); x.fillStyle="#FF6B6B"; x.beginPath(); x.arc(.82,-1.55,.13,0,7); x.fill(); }
  if(f.id==="regenbogen"){ ["#D3143F","#F08A24",GELB,"#2BA873","#2F5BD7","#8A3BB5"].forEach((c,i)=>{ x.strokeStyle=c; x.lineWidth=.17; x.lineCap="butt"; x.beginPath(); x.arc(0,0,1,i*Math.PI/3,(i+1)*Math.PI/3+.02); x.stroke(); }); }
  x.strokeStyle="rgba(255,255,255,.8)"; x.lineWidth=.11; x.lineCap="round"; x.beginPath(); x.arc(0,0,.78,-2.75,-2.15); x.stroke();
  x.restore();
}
function ding(x,d,t){
  x.save(); x.translate(d.x,d.y+Math.sin(t/14+d.x/40)*3);
  if(d.art==="banane"){ x.scale(1.12,1.12); x.translate(-12,-12); x.lineJoin="round"; x.lineWidth=3.4; x.strokeStyle=DUNKEL; x.stroke(BANANE); x.fillStyle=GELB; x.fill(BANANE); }
  else{
    x.fillStyle=EXTRA[d.art].f; x.strokeStyle=DUNKEL; x.lineWidth=2.5; x.beginPath(); x.arc(0,0,17,0,7); x.fill(); x.stroke(); x.lineCap="round"; x.lineJoin="round"; zeichen(x,d.art);
  }
  x.restore();
}
function zeichen(x,art){
  x.strokeStyle=DUNKEL; x.fillStyle=DUNKEL; x.beginPath();
  if(art==="schild"){ x.moveTo(0,-9); x.lineTo(8,-6); x.quadraticCurveTo(8,5,0,10); x.quadraticCurveTo(-8,5,-8,-6); x.closePath(); x.fill(); }
  if(art==="magnet"){ x.lineWidth=5; x.lineCap="butt"; x.moveTo(-6,-8); x.lineTo(-6,1); x.arc(0,1,6,Math.PI,0,true); x.lineTo(6,-8); x.stroke(); }
  if(art==="zeitlupe"){ x.lineWidth=2.5; x.arc(0,0,9,0,7); x.moveTo(0,-5); x.lineTo(0,0); x.lineTo(4,3); x.stroke(); }
}
function malen(){
  const x=ctx, r=run; if(!x||!r) return;
  if(!stifte) stifte=FARBEN.map(stiftBild);
  x.save(); if(r.beben>0) x.translate(Math.sin(r.beben*2.7)*r.beben*.45,Math.cos(r.beben*3.1)*r.beben*.35);
  hintergrund(x,r);
  for(const g of r.tore){
    const o=g.mitte-g.luecke/2, u=g.mitte+g.luecke/2, b=stifte[g.f];
    x.drawImage(b,g.x-3,u-2,BREIT+6,560);
    x.save(); x.translate(0,o+2); x.scale(1,-1); x.drawImage(b,g.x-3,0,BREIT+6,560); x.restore();
  }
  /* Boden */
  const a=ZONEN[r.zoneAlt%4], b=ZONEN[r.zone%4]; x.fillStyle=misch(a.boden,b.boden,r.wechsel); x.fillRect(-10,H-BODEN,W+20,BODEN+20); x.fillStyle="rgba(255,255,255,.28)"; x.fillRect(-10,H-BODEN,W+20,3);
  r.tore.forEach(g=>g.dinge.forEach(d=>{ if(!d.weg&&d.x>-30&&d.x<W+30) ding(x,d,r.t); }));
  if(r.spur.length>1){ const bunt=figur().id==="regenbogen", f=bunt?["#D3143F","#F08A24",GELB,"#2BA873","#2F5BD7","#8A3BB5"]:[r.zeitlupe>0?EXTRA.zeitlupe.f:EXTRA.magnet.f];
    f.forEach((c,i)=>{ x.strokeStyle=c; x.globalAlpha=.75; x.lineWidth=bunt?5:9; x.beginPath(); r.spur.forEach((s,j)=>{ const sx=PX-(r.t-s.t)*3.2, sy=s.y+(bunt?(i-2.5)*5:0); if(j) x.lineTo(sx,sy); else x.moveTo(sx,sy); }); x.stroke(); }); x.globalAlpha=1; }
  r.teile.forEach(s=>{ x.globalAlpha=s.l/s.g; x.fillStyle=s.f; x.beginPath(); x.arc(s.x,s.y,s.r*(.4+.6*s.l/s.g),0,7); x.fill(); }); x.globalAlpha=1;
  if(r.magnet>0){ x.strokeStyle=EXTRA.magnet.f; x.lineWidth=2; x.globalAlpha=.5; x.beginPath(); x.arc(PX,r.y,34+(r.t%30),0,7); x.stroke(); x.globalAlpha=1; }
  const px=zustand==="start"?W/2:PX, gross=zustand==="start"?62:RB;
  if(!(r.schutz>0&&Math.floor(r.schutz/6)%2)){
    x.save(); x.translate(px,r.y); x.rotate(r.winkel); const d=ruhig.matches?0:r.druck; x.scale(1-d*.12,1+d*.12); affe(x,figur(),gross); x.restore();
  }
  if(r.schild){ x.strokeStyle=EXTRA.schild.f; x.lineWidth=3.5; x.fillStyle="rgba(143,227,255,.22)"; x.beginPath(); x.arc(PX,r.y,RB+9+Math.sin(r.t/10),0,7); x.fill(); x.stroke(); }
  x.textAlign="center"; x.lineJoin="round";
  r.texte.forEach(s=>{ x.globalAlpha=Math.min(1,s.l/18); x.font="800 20px "+schrift; x.textAlign="left"; x.lineWidth=5; x.strokeStyle=DUNKEL; x.strokeText(s.t,s.x,s.y); x.fillStyle=s.f; x.fillText(s.t,s.x,s.y); }); x.globalAlpha=1; x.textAlign="center";
  if(r.titel>0){ x.globalAlpha=Math.min(1,r.titel/30); x.font="800 38px "+schrift; x.lineWidth=8; x.strokeStyle=DUNKEL; x.strokeText(b.name,W/2,190); x.fillStyle="#fff"; x.fillText(b.name,W/2,190); x.globalAlpha=1; }
  /* laufende Extras als Balken */
  let by=62; [["magnet",420],["zeitlupe",330]].forEach(e=>{ if(r[e[0]]>0){ x.fillStyle=DUNKEL; x.fillRect(14,by,84,10); x.fillStyle=EXTRA[e[0]].f; x.fillRect(16,by+2,80*r[e[0]]/e[1],6); by+=15; } });
  x.restore();
  if(zustand==="zaehlen"){ x.fillStyle="rgba(15,22,45,.35)"; x.fillRect(0,0,W,H); x.font="800 96px "+schrift; x.fillStyle="#fff"; x.fillText(String(Math.ceil(r.zaehl/36)),W/2,H/2+30); }
}
let zuletzt=0;
function bild(jetzt){
  if(!run||!document.getElementById("fc")) return halt();
  raf=requestAnimationFrame(bild);
  const dt=Math.min(100,jetzt-zuletzt)/(1000/60); zuletzt=jetzt;
  if(zustand==="pause") return;
  if(zustand==="zaehlen"){ run.zaehl-=dt; if(run.zaehl<=0){ zustand="spiel"; el.pause.hidden=false; } return malen(); }
  run.rest+=dt*(run.zeitlupe>0&&run.lebt?.62:1);
  while(run.rest>=.5&&run){ schritt(.5); run.rest-=.5; }
  malen();
}
function halt(){ if(dreiD) dreiD.schliesse(); cancelAnimationFrame(raf); raf=0; run=null; zustand="aus"; }
function lauf(){ cancelAnimationFrame(raf); zuletzt=performance.now(); raf=requestAnimationFrame(bild); }

/* ---------- 3D-Spiel nachladen ---------- */
let dreiD=null;
function view3d(){
  halt(); setNav("spiel"); Object.assign(stand,lesen());
  box.innerHTML='<div class="page-head sp-kopf"><h1>Pausenflitzer</h1><p class="sub">Das Spiel lädt …</p></div><div class="fl-feld laedt"></div>';
  import("./flitzer.js?v=1").then(m=>{ if(location.hash!=="#spiel") return; dreiD=m; m.oeffne(box,{stand,merken,figuren:FIGUREN,banane:bananeSVG,tonAn,ton,ruettel}); })
    .catch(e=>{ console.warn(e); if(location.hash!=="#spiel") return; box.innerHTML='<div class="page-head"><h1>Pausenflitzer</h1><p class="sub">'+(navigator.onLine===false?"Zum ersten Laden brauchst du Internet.":"Dein Gerät kann das 3D-Spiel nicht anzeigen.")+' <a href="#kugelflug">Spiel stattdessen Kugelflug.</a></p></div>'; });
}

/* ---------- Bildschirme ---------- */
function auf(){ return AUFGABEN[stand.aufgabe]; }
function aufgabeHTML(){ const a=auf(); return a?'<p class="sp-aufgabe"><b>Aufgabe</b> '+a.t+' <span class="sp-lohn">+'+a.b+bananeSVG+'</span></p>':'<p class="sp-aufgabe">Alle Aufgaben geschafft. Jetzt zählt nur noch der Rekord.</p>'; }
function tonKnopf(){ return '<button type="button" class="btn btn-line sp-ton" data-sp="ton" aria-pressed="'+stand.ton+'">Töne '+(stand.ton?"an":"aus")+'</button>'; }
function zeige(html,klasse){ el.fo.className="sp-tafel "+klasse; el.fo.innerHTML='<div class="sp-karte">'+html+'</div>'; el.fo.hidden=false; }
function start(){
  zustand="start"; run=neuerLauf(); el.hud.hidden=true;
  zeige('<p class="sp-werte"><span>Rekord <b>'+rekord()+'</b></span><span>'+bananeSVG+'<b>'+stand.bananen+'</b><span class="sp-sr"> Bananen</span></span></p>'+aufgabeHTML()+
    '<div class="sp-knoepfe"><button type="button" class="btn btn-primary" id="fstart" data-sp="los">Spielen</button><button type="button" class="btn btn-line" data-sp="figuren">Figuren</button>'+tonKnopf()+'<a class="btn btn-line breit" href="#spiel">Zum 3D-Spiel</a></div>',"unten");
  lauf();
}
function los(){
  tonAn(); run=neuerLauf(); zustand="spiel"; el.fo.hidden=true; el.hud.hidden=false; el.pause.hidden=false; el.fs.textContent="0"; el.fb.textContent="0";
  sage("Tippe, um zu fliegen");
  el.feld.scrollIntoView({block:"end",behavior:ruhig.matches?"auto":"smooth"});
  if(document.activeElement&&el.feld.contains(document.activeElement)) document.activeElement.blur();
  lauf();
}
function pause(){
  if(zustand!=="spiel"&&zustand!=="zaehlen"||!run||!run.lebt) return;
  zustand="pause"; el.pause.hidden=true;
  zeige('<h2>Pause</h2><p>Punkte <b>'+run.punkte+'</b></p><div class="sp-knoepfe"><button type="button" class="btn btn-primary" data-sp="weiter">Weiter</button><button type="button" class="btn btn-line" data-sp="ende">Beenden</button>'+tonKnopf()+'</div>',"mitte");
  el.fo.querySelector("[data-sp=weiter]").focus({preventScroll:true});
}
function weiter(){ tonAn(); el.fo.hidden=true; if(run.los){ zustand="zaehlen"; run.zaehl=108; } else { zustand="spiel"; el.pause.hidden=false; } zuletzt=performance.now(); }
function schluss(){
  zustand="schluss"; const r=run, alt=rekord(), neu=r.punkte>alt; if(neu) rekord(r.punkte);
  stand.bananen+=r.z.bananen;
  const a=auf(), geschafft=a&&r.z[a.k]>=a.n; if(geschafft){ stand.bananen+=a.b; stand.aufgabe++; }
  merken();
  const m=MEDAILLEN.filter(x=>r.punkte>=x[0]).pop(), naechste=MEDAILLEN.find(x=>r.punkte<x[0]);
  const kaufbar=FIGUREN.find(f=>!stand.figuren.includes(f.id)&&f.preis<=stand.bananen);
  el.hud.hidden=true;
  zeige('<h2>'+(neu&&r.punkte?"Neuer Rekord!":"Runde vorbei")+'</h2>'+
    '<div class="sp-resultat">'+(m?'<span class="sp-medaille" style="--m:'+m[2]+'" role="img" aria-label="Medaille '+m[1]+'"></span>':'')+'<p class="sp-gross">'+r.punkte+'</p></div>'+
    '<p>'+(neu?(alt?"Vorher "+alt+". ":""):"Rekord "+alt+". ")+(naechste?"Noch "+(naechste[0]-r.punkte)+(naechste[0]-r.punkte===1?" Punkt":" Punkte")+" bis "+naechste[1]+".":"Platin, mehr geht nicht.")+'</p>'+
    '<p class="sp-werte"><span>'+bananeSVG+'<b>+'+r.z.bananen+'</b><span class="sp-sr"> Bananen</span></span><span>Total <b>'+stand.bananen+'</b></span></p>'+
    (geschafft?'<p class="sp-aufgabe ja"><b>Aufgabe geschafft</b> '+a.t+' <span class="sp-lohn">+'+a.b+bananeSVG+'</span></p>':a?'<p class="sp-aufgabe"><b>Aufgabe</b> '+a.t+(a.n>1&&a.k!=="zone"?" ("+Math.min(r.z[a.k],a.n)+" von "+a.n+")":"")+'</p>':'')+
    '<div class="sp-knoepfe"><button type="button" class="btn btn-primary" id="fstart" data-sp="los" disabled>Nochmals</button><button type="button" class="btn btn-line" data-sp="figuren" disabled>'+(kaufbar?"Neue Figur holen":"Figuren")+'</button></div>',"mitte");
  /* kurz gesperrt, damit ein letzter Tipp nicht sofort neu startet */
  setTimeout(()=>{ if(zustand!=="schluss") return; el.fo.querySelectorAll("button").forEach(b=>{ b.disabled=false; }); const b=document.getElementById("fstart"); if(b) b.focus({preventScroll:true}); },450);
}
function figuren(){
  zustand="figuren"; if(!run||!run.lebt) run=neuerLauf();
  zeige('<h2>Figuren</h2><p class="sp-werte"><span>'+bananeSVG+'<b>'+stand.bananen+'</b><span class="sp-sr"> Bananen</span></span></p><div class="sp-figuren">'+FIGUREN.map(f=>{
    const da=stand.figuren.includes(f.id), an=stand.figur===f.id;
    return '<button type="button" data-fig="'+f.id+'" aria-pressed="'+an+'"'+(!da&&f.preis>stand.bananen?' class="zu"':'')+'><canvas width="160" height="160" aria-hidden="true"></canvas><b>'+f.name+'</b><small>'+(an?"Gewählt":da?"Auswählen":f.preis+bananeSVG+'<span class="sp-sr"> Bananen</span>')+'</small></button>'; }).join("")+
    '</div><div class="sp-knoepfe eins"><button type="button" class="btn btn-primary" data-sp="los">Spielen</button><button type="button" class="btn btn-line" data-sp="start">Zurück</button></div>',"mitte");
  const zeichne=()=>el.fo.querySelectorAll("[data-fig]").forEach(b=>{ const c=b.querySelector("canvas"), x=c.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,160,160); x.translate(80,102); affe(x,FIGUREN.find(f=>f.id===b.dataset.fig),45); });
  zeichne(); if(!kopfDa) kopf.addEventListener("load",zeichne,{once:true});
}
function waehle(id){
  const f=FIGUREN.find(x=>x.id===id); if(!f) return;
  if(!stand.figuren.includes(id)){
    if(f.preis>stand.bananen) return toast("Dir fehlen noch "+(f.preis-stand.bananen)+" Bananen.");
    stand.bananen-=f.preis; stand.figuren.push(id); tonAn(); klang.extra(); toast(f.name+" gehört jetzt dir.");
  }
  stand.figur=id; merken(); figuren(); const b=el.fo.querySelector('[data-fig="'+id+'"]'); if(b) b.focus({preventScroll:true});
}

function view(){
  halt(); setNav("spiel"); Object.assign(stand,lesen()); if(!kopf.src) kopf.src="kopf.webp?v=1";
  box.innerHTML='<div class="page-head sp-kopf"><h1>Kugelflug</h1><p class="sub">Tippe, damit die Kugel steigt. Genau durch die Mitte gibt doppelte Punkte.</p></div>'+
    '<div class="sp-feld" id="ffeld"><canvas id="fc" role="img" aria-label="Spielfeld Kugelflug"></canvas>'+
    '<div class="sp-hud" id="fhud" hidden><span class="sp-bananen">'+bananeSVG+'<span id="fb">0</span></span><span class="sp-punkte" id="fs">0</span><span class="sp-hinweis" id="fq" role="status"></span></div>'+
    '<button type="button" class="sp-pause" id="fp" aria-label="Pause" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12"/></svg></button>'+
    '<div class="sp-tafel" id="fo"></div></div>';
  const $=i=>document.getElementById(i);
  el={feld:$("ffeld"),fs:$("fs"),fb:$("fb"),fq:$("fq"),fo:$("fo"),hud:$("fhud"),pause:$("fp")};
  schrift=getComputedStyle(document.body).fontFamily;
  const cv=$("fc"), dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*dpr; cv.height=H*dpr; ctx=cv.getContext("2d"); ctx.scale(dpr,dpr);
  cv.addEventListener("pointerdown",ev=>{ if(ev.button) return; ev.preventDefault(); flug(); });
  el.pause.onclick=pause;
  el.fo.onclick=ev=>{
    const f=ev.target.closest("[data-fig]"), b=ev.target.closest("[data-sp]");
    if(f) return waehle(f.dataset.fig);
    if(!b||b.disabled) return;
    if(b.dataset.sp==="ton"){ stand.ton=!stand.ton; merken(); b.setAttribute("aria-pressed",String(stand.ton)); b.textContent="Töne "+(stand.ton?"an":"aus"); tonAn(); klang.tor(); return; }
    ({los:los,figuren:figuren,start:start,weiter:weiter,ende:()=>{ run.lebt=false; schluss(); }})[b.dataset.sp]();
  };
  start();
  /* kleine Handys: Feld so schieben, dass «Spielen» sichtbar ist */
  requestAnimationFrame(()=>{ if(el.feld&&innerWidth<900&&el.feld.getBoundingClientRect().bottom>innerHeight-60) el.feld.scrollIntoView({block:"end"}); });
}
document.addEventListener("keydown",ev=>{
  if(location.hash!=="#kugelflug"||!run||ev.target.closest&&ev.target.closest("input,select,textarea,dialog")) return;
  if((ev.code==="Space"||ev.code==="ArrowUp")&&zustand==="spiel"){ ev.preventDefault(); if(!ev.repeat) flug(); }
  if(ev.code==="KeyP"||ev.code==="Escape"){ if(zustand==="spiel") pause(); else if(zustand==="pause") weiter(); }
});
document.addEventListener("visibilitychange",()=>{ if(document.hidden) pause(); });
function hook(){ const h=location.hash; document.body.classList.toggle("on-game",h==="#spiel"||h==="#kugelflug"); if(h==="#spiel") view3d(); else if(h==="#kugelflug") view(); else halt(); }
window.addEventListener("hashchange",hook);
hook();
})();
