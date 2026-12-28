/* Pausenflitzer: 3D-Laufspiel. Der Affe rennt durch Gang, Pausenplatz und Bibliothek.
   Wird erst geladen, wenn jemand die Seite "Spiel" öffnet (siehe spiel.js).
   Alle Figuren und Gegenstände sind hier aus einfachen Formen gebaut; drei.js ist die Bibliothek three.js (MIT). */
import * as T from "./drei.js?v=1";

const BAHN=2, BEREICH=340, KACHEL=20, SICHT=130, G=40, SPRUNG=12.9;
const F={blau:"#2F5BD7",gelb:"#FFC145",navy:"#1B2A4A",gruen:"#108354",orange:"#C54A05",violett:"#580D7D",rot:"#A81526",pink:"#AF2F9B",weiss:"#FFFFFF",creme:"#F4EBDD",holz:"#C08A52",holzD:"#8A5B33",grau:"#8C97AB",hell:"#DCE3EF",dunkel:"#3B4660",gras:"#6DB36B",tafel:"#1F5B49"};
const BUNT=[F.blau,F.gruen,F.orange,F.violett,F.rot,F.pink];
const ruhig=matchMedia("(prefers-reduced-motion:reduce)");
const zuf=(a,b)=>a+Math.random()*(b-a), wahl=a=>a[Math.floor(Math.random()*a.length)], grenz=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- Formen zu einem Stück verschmelzen, Farben in den Ecken ---------- */
const _m=new T.Matrix4(), _q=new T.Quaternion(), _e=new T.Euler(), _v=new T.Vector3(), _s=new T.Vector3();
class Bau{
  constructor(){ this.p=[]; this.n=[]; this.c=[]; }
  teil(geo,farbe,x=0,y=0,z=0,o={}){
    const g=geo.index?geo.toNonIndexed():geo.clone(), s=o.s||[1,1,1];
    _q.setFromEuler(_e.set(o.rx||0,o.ry||0,o.rz||0)); _m.compose(_v.set(x,y,z),_q,_s.set(s[0],s[1],s[2])); g.applyMatrix4(_m);
    const f=new T.Color(farbe), a=g.attributes.position.array, b=g.attributes.normal.array;
    for(let i=0;i<a.length;i++){ this.p.push(a[i]); this.n.push(b[i]); }
    for(let i=0;i<a.length/3;i++) this.c.push(f.r,f.g,f.b);
    g.dispose(); return this;
  }
  quader(b,h,t,farbe,x,y,z,o){ return this.teil(WUERFEL,farbe,x,y,z,Object.assign({},o,{s:[b,h,t]})); }
  kugel(r,farbe,x,y,z,o={}){ const s=o.s||[1,1,1]; return this.teil(KUGEL,farbe,x,y,z,Object.assign({},o,{s:[r*s[0],r*s[1],r*s[2]]})); }
  rohr(r1,r2,h,farbe,x,y,z,o={}){ return this.teil(new T.CylinderGeometry(r1,r2,h,o.k||14),farbe,x,y,z,o); }
  geo(){ const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(this.p,3)); g.setAttribute("normal",new T.Float32BufferAttribute(this.n,3)); g.setAttribute("color",new T.Float32BufferAttribute(this.c,3)); return g; }
}
const WUERFEL=new T.BoxGeometry(1,1,1), KUGEL=new T.SphereGeometry(1,18,14);

/* ---------- Material mit gebogener Welt: hinten fällt der Boden ab und die Strecke macht Kurven ---------- */
const kurve={value:0}, krumm={value:.0011};
function gebogen(m){
  m.onBeforeCompile=s=>{ s.uniforms.kurve=kurve; s.uniforms.krumm=krumm;
    s.vertexShader="uniform float kurve;uniform float krumm;\n"+s.vertexShader.replace("#include <project_vertex>",`
      vec4 mvPosition=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
        mvPosition=instanceMatrix*mvPosition;
      #endif
      mvPosition=modelViewMatrix*mvPosition;
      float tief=max(0.0,-mvPosition.z-9.0);
      mvPosition.y-=tief*tief*krumm; mvPosition.x+=tief*tief*kurve;
      gl_Position=projectionMatrix*mvPosition;`); };
  return m;
}
const MAT=gebogen(new T.MeshLambertMaterial({vertexColors:true}));
const LICHT=gebogen(new T.MeshBasicMaterial({vertexColors:true}));

/* ---------- Umgebungen (je 20 m lange Kacheln) ---------- */
function leucht(){ return new Bau(); }
function gang(v){
  const b=new Bau(), l=leucht();
  b.quader(7.4,.2,20,"#D9DEE8",0,-.1,-10);
  for(let i=0;i<10;i++) for(let j=0;j<4;j++) if((i+j)%2) b.quader(1.85,.02,2,"#CBD3E1",-2.775+j*1.85,.005,-1-i*2);
  [-1,1].forEach(s=>{ b.quader(.06,.02,20,F.blau,s*1,.02,-10); b.quader(.3,7,20,F.creme,s*3.95,3.5,-10); b.quader(.1,.28,20,F.dunkel,s*3.76,.14,-10); });
  b.quader(8.2,.2,20,"#EEF1F6",0,7,-10);
  [-5,-15].forEach(z=>{ l.quader(2.6,.08,1.1,"#FFFFFF",0,6.86,z); b.quader(2.9,.1,1.4,F.grau,0,6.92,z); });
  /* links Spinde */
  for(let i=0;i<9;i++){ const z=-1.6-i*1.02-(v?9:0), f=BUNT[(i+v*2)%6]; b.quader(.62,2.3,.96,f,-3.5,1.2,z); for(let k=0;k<3;k++) b.quader(.03,.05,.5,F.navy,-3.18,1.95-k*.13,z); b.quader(.05,.16,.06,F.hell,-3.17,1.2,z+.3); }
  const ez=v?-4.6:-15; b.quader(.12,2.9,2,F.holzD,-3.76,1.45,ez).quader(.1,2.7,1.7,F.holz,-3.72,1.38,ez).quader(.06,.7,.6,"#BFE0FF",-3.66,1.9,ez).kugel(.08,F.gelb,-3.62,1.25,ez+.6); b.quader(.05,.4,.8,F.navy,-3.76,3.3,ez);
  /* rechts Fenster oder Pinnwand */
  [-5,-15].forEach((z,i)=>{ if((i+v)%2){ b.quader(.1,2,4.4,F.holzD,3.77,2.2,z).quader(.08,1.8,4.2,"#D9B98A",3.72,2.2,z); for(let k=0;k<11;k++) b.quader(.03,.5+.15*(k%3),.42,[F.weiss,F.gelb,"#BFE0FF","#FFD5DE","#CDEFD8"][k%5],3.66,1.65+(k%2)*.85+(k%3)*.08,z-1.8+k*.36,{rx:(k%3-1)*.09}); b.quader(.5,.12,4,F.holz,3.45,.5,z).quader(.1,.5,.1,F.dunkel,3.4,.25,z-1.6).quader(.1,.5,.1,F.dunkel,3.4,.25,z+1.6); }
    else{ l.quader(.05,2.6,4.4,"#BFE4FF",3.77,2.9,z); l.quader(.04,.7,4.4,"#D7F0D0",3.75,1.95,z); [-2.2,-.73,.73,2.2].forEach(d=>b.quader(.14,2.8,.12,F.weiss,3.72,2.9,z+d)); b.quader(.14,.12,4.5,F.weiss,3.72,1.55,z).quader(.14,.12,4.5,F.weiss,3.72,4.25,z).quader(.14,.1,4.4,F.weiss,3.72,3,z); for(let k=0;k<12;k++) b.quader(.2,.7,.16,F.weiss,3.6,.65,z-1.7+k*.31); } });
  return [b.geo(),l.geo()];
}
function baum(b,x,z,h){ b.rohr(.16,.24,h,F.holzD,x,h/2,z,{k:8}); const g=["#4E9E57","#5FB065","#3F8B4C"]; b.kugel(1.25,g[0],x,h+.6,z).kugel(.95,g[1],x+.7,h+.1,z+.4).kugel(.9,g[2],x-.7,h+.2,z-.3).kugel(.8,g[1],x,h+1.4,z+.1); }
function platz(v){
  const b=new Bau(), l=leucht();
  b.quader(7.4,.2,20,"#A9B2C2",0,-.1,-10).quader(16,.18,20,F.gras,-11.7,-.12,-10).quader(16,.18,20,F.gras,11.7,-.12,-10);
  [-1,1].forEach(s=>{ b.quader(.1,.02,20,F.weiss,s*1,.02,-10); b.quader(.24,.2,20,F.hell,s*3.75,.06,-10); });
  if(v===0){ for(let i=0;i<4;i++) b.quader(.9,.02,.9,[F.gelb,"#8FB0FF","#FF9DB0","#8CD9AE"][i],0,.015,-6-i*1); }
  else b.teil(new T.TorusGeometry(2.4,.05,6,40),F.weiss,0,.006,-10,{rx:Math.PI/2,s:[1,1,.12]});
  baum(b,-6.2,-4-v*3,2.6); baum(b,6.4,-13+v*4,3); baum(b,-9.5,-15,3.2); baum(b,10.5,-4,2.8);
  /* Bänke, Velos, Korb */
  const bank=(x,z)=>{ b.quader(.6,.1,2.2,F.holz,x,.5,z).quader(.1,.55,2.2,F.holz,x+(x>0?.3:-.3),.85,z); [-.8,.8].forEach(d=>b.quader(.5,.5,.1,F.dunkel,x,.25,z+d)); };
  bank(4.9,-6); if(v) bank(-4.9,-14);
  if(v===0){ b.rohr(.09,.09,3.6,F.dunkel,-4.8,1.8,-13,{k:8}).quader(.1,1.1,1.7,F.weiss,-4.55,3.5,-13).quader(.12,.5,.7,F.orange,-4.5,3.35,-13).teil(new T.TorusGeometry(.32,.04,6,18),F.orange,-4.15,3.1,-13,{rx:Math.PI/2}); }
  else{ [0,1,2].forEach(i=>{ const z=-3-i*.9; [-.45,.45].forEach(d=>b.teil(new T.TorusGeometry(.33,.045,6,18),F.navy,-4.9+d,.36,z)); b.quader(.7,.06,.06,BUNT[i],-4.9,.62,z).quader(.06,.4,.06,BUNT[i],-4.6,.72,z).quader(.05,.4,.05,BUNT[i],-5.15,.62,z).quader(.22,.05,.12,F.navy,-5.15,.84,z); }); }
  [-1,1].forEach(s=>{ const z=s>0?-19:-9; b.rohr(.06,.09,3.6,F.dunkel,s*4.4,1.8,z,{k:8}).quader(.6,.08,.2,F.dunkel,s*4.15,3.6,z); l.quader(.4,.06,.18,"#FFF1C4",s*4.05,3.54,z); });
  /* Schulhaus und Hecke im Hintergrund */
  if(v===0){ b.quader(6,8,14,"#E9DCC6",-17,4,-10).quader(6.4,.4,14.4,F.rot,-17,8.1,-10); for(let i=0;i<4;i++) for(let j=0;j<3;j++) l.quader(.06,1.3,1.7,"#A9D3F5",-13.97,1.5+j*2.4,-4.8-i*3.4); }
  else for(let i=0;i<7;i++) b.kugel(1.1,"#4E9E57",-14+Math.sin(i)*.4,.5,-1.5-i*2.9);
  for(let i=0;i<7;i++) b.kugel(1.15,"#57A65E",14+Math.cos(i*2)*.5,.5,-1.5-i*2.9);
  return [b.geo(),l.geo()];
}
function bibliothek(v){
  const b=new Bau(), l=leucht();
  for(let i=0;i<8;i++) b.quader(.92,.2,20,i%2?"#B98550":"#C4915C",-3.24+i*.925,-.1,-10);
  b.quader(5.7,.02,20,"#A33448",0,.012,-10).quader(5.2,.02,20,"#B43E53",0,.022,-10); [-1,1].forEach(s=>b.quader(.07,.02,20,F.gelb,s*1,.03,-10).quader(.3,7,20,"#7A4E33",s*4.25,3.5,-10));
  b.quader(8.8,.2,20,"#5B3A28",0,7,-10); for(let i=0;i<4;i++) b.quader(8.4,.35,.35,"#4A2E1F",0,6.8,-2.5-i*5);
  [-1,1].forEach(s=>{
    for(let r=0;r<6;r++){ b.quader(.62,.09,19.4,F.holzD,s*3.72,.1+r*.92,-10); if(r===5) break;
      let z=-.7; while(z>-19.2){ const d=.16+((z*37+r*11+v*7)%1+1)%1*.16, h=.52+((z*53+r*5)%1+1)%1*.26; if(((z*91+r*3+v)%1+1)%1>.1) b.quader(.44,h,d*.94,["#2F5BD7","#108354","#C54A05","#7B3FA0","#A81526","#D99A00","#E9DCC6","#31506E"][Math.floor(((z*71+r*29)%1+1)%1*8)],s*3.72,.15+r*.92+h/2,z-d/2); z-=d; } }
    [-.2,-6.6,-13.2,-19.8].forEach(z=>b.quader(.7,4.9,.16,F.holzD,s*3.72,2.4,z)); });
  if(v) b.quader(.08,4.8,.08,F.holz,-3.1,2.35,-8,{rz:.1}).quader(.08,4.8,.08,F.holz,-3.1,2.35,-8.8,{rz:.1}); if(v) for(let i=0;i<8;i++) b.quader(.07,.07,.8,F.holz,-2.9-i*.052,.4+i*.55,-8.4);
  [-5,-15].forEach(z=>{ b.quader(.04,1.7,.04,F.navy,0,6.1,z); l.kugel(.42,"#FFE9B0",0,5.1,z); b.rohr(.2,.5,.25,F.navy,0,5.5,z); });
  return [b.geo(),l.geo()];
}
function portal(){ /* Wand mit Durchgang zwischen zwei Bereichen */
  const b=new Bau(), l=leucht();
  [-1,1].forEach(s=>{ b.quader(9,9,.7,"#E9DCC6",s*7.9,4.5,0).quader(.5,5.6,1,F.blau,s*3.45,2.8,0); }); b.quader(24,3.6,.7,"#E9DCC6",0,7.3,0).quader(7.4,.5,1,F.blau,0,5.6,0);
  l.quader(2.4,.7,.1,"#FFC145",0,6.4,.4); b.quader(2.6,.9,.08,F.navy,0,6.4,.36);
  return [b.geo(),l.geo()];
}
const BEREICHE=[
  {name:"Schulhaus",bau:gang,nebel:"#DCE8F7",himmel:"#DCE8F7",unten:"#EFEAE2",licht:2.1,sonne:1.7,sf:"#FFF6E6"},
  {name:"Pausenplatz",bau:platz,nebel:"#CFE8FF",himmel:"#7DBDF5",unten:"#B9C79E",licht:2.1,sonne:2.5,sf:"#FFF3D6"},
  {name:"Bibliothek",bau:bibliothek,nebel:"#8C5B45",himmel:"#8C5B45",unten:"#C79A78",licht:2,sonne:1.7,sf:"#FFDFAE"},
  {name:"Schulhaus am Abend",bau:gang,nebel:"#8E7FB8",himmel:"#8E7FB8",unten:"#E8CFC4",licht:1.5,sonne:1.5,sf:"#FFC38F"},
  {name:"Pausenplatz bei Nacht",bau:platz,nebel:"#22336E",himmel:"#0D1840",unten:"#6E7FA8",licht:1.35,sonne:1.1,sf:"#B9CBFF"},
  {name:"Bibliothek bei Nacht",bau:bibliothek,nebel:"#3A2540",himmel:"#3A2540",unten:"#A8809A",licht:1.6,sonne:1.2,sf:"#FFC98A"}
];

/* ---------- Hindernisse und Sachen ---------- */
function hindernisse(){
  const H={};
  const buch=(b,w,h,t,f,x,y,z,ry)=>{ b.quader(w,h,t,f,x,y,z,{ry}).quader(w*.96,h*.66,t*.97,"#FFF8E8",x+.03,y,z+.03,{ry}); };
  H.buecher=[0,1,2].map(v=>{ const b=new Bau(); let y=0; for(let i=0;i<4;i++){ const h=.2+.03*((i+v)%2); buch(b,1.5-.05*i,h,.98,BUNT[(i*2+v)%6],0,y+h/2,0,(i%2?1:-1)*.08*((v+i)%3)); y+=h+.005; } return b.geo(); });
  { const b=new Bau(); [[-.38,F.rot],[.4,F.gruen]].forEach(p=>{ b.quader(.68,.78,.5,p[1],p[0],.39,0).quader(.68,.2,.52,p[1],p[0],.8,0,{s:[.9,1,1]}).quader(.48,.32,.16,F.gelb,p[0],.28,.3).teil(new T.TorusGeometry(.12,.035,6,14),F.navy,p[0],.93,0); }); H.taschen=[b.geo()]; }
  { const b=new Bau(); b.rohr(.44,.36,.86,F.dunkel,-.4,.43,0).rohr(.47,.47,.08,F.blau,-.4,.88,0).rohr(.44,.36,.86,F.dunkel,.48,.43,0).rohr(.47,.47,.08,F.gelb,.48,.88,0); H.eimer=[b.geo()]; }
  { /* Lineal quer: unten durch */ const b=new Bau(); [-.92,.92].forEach(x=>b.rohr(.07,.07,1.2,F.dunkel,x,.6,0,{k:8}).rohr(.24,.28,.1,F.dunkel,x,.05,0)); b.quader(2,1.15,.12,F.gelb,0,1.78,0); for(let i=0;i<15;i++) b.quader(.035,i%5?.22:.42,.02,F.navy,-.9+i*.1286,1.32+(i%5?0:.1),.075); for(let i=0;i<3;i++) b.quader(.1,.2,.02,F.navy,-.86+i*.64,1.85,.075); H.lineal=[b.geo()]; }
  { const b=new Bau(); [-.92,.92].forEach(x=>b.rohr(.06,.06,2.5,F.holzD,x,1.25,0,{k:8})); b.quader(1.9,1.25,.06,F.rot,0,1.8,0).quader(1.9,.14,.07,F.weiss,0,1.36,0).quader(1.9,.14,.07,F.weiss,0,2.24,0); for(let i=0;i<4;i++) b.quader(.22,.22,.02,F.weiss,-.66+i*.44,1.8,.05,{rz:Math.PI/4}); H.banner=[b.geo()]; }
  { /* Wandtafel: ganz sperren */ const b=new Bau(); b.quader(1.86,1.75,.1,F.holz,0,1.65,0).quader(1.7,1.58,.04,F.tafel,0,1.65,.05).quader(1.5,.06,.16,F.holz,0,.82,.1); [-.85,.85].forEach(x=>b.quader(.1,2.5,.12,F.holzD,x,1.3,-.02).quader(.1,.1,.9,F.holzD,x,.14,0)); b.quader(.7,.04,.02,F.weiss,-.3,2.1,.08).quader(1,.04,.02,F.weiss,-.15,1.85,.08).quader(.5,.04,.02,F.gelb,-.4,1.6,.08).teil(new T.TorusGeometry(.22,.02,5,20),F.weiss,.45,1.4,.08); H.tafel=[b.geo()]; }
  { const b=new Bau(); [-.46,.46].forEach((x,i)=>{ b.quader(.9,2.4,.9,i?F.orange:F.blau,x,1.25,0); for(let k=0;k<3;k++) b.quader(.46,.05,.03,F.navy,x,2-k*.13,.46); b.quader(.07,.2,.06,F.hell,x+.26,1.2,.47); }); H.spind=[b.geo()]; }
  { /* Globus auf Ständer, gross */ const b=new Bau(); b.rohr(.5,.62,.16,F.holzD,0,.08,0).rohr(.07,.07,.6,F.holzD,0,.42,0).kugel(.86,"#4C9BE0",0,1.5,0).teil(new T.TorusGeometry(.95,.05,6,30),F.gelb,0,1.5,0,{rz:.4}); [[.3,.4,.62],[-.42,.1,.66],[.1,-.45,.66],[.6,-.1,.5],[-.3,.62,.42]].forEach((p,i)=>b.kugel(.3+.05*(i%2),"#5FB065",p[0]*.9,1.5+p[1]*.9,p[2]*.9)); H.globus=[b.geo()]; }
  { /* Putzwagen, fährt entgegen */ const b=new Bau(); b.quader(1.3,.14,1.7,F.dunkel,0,.32,0).quader(1.1,.8,.8,F.gelb,0,.8,.35).rohr(.36,.3,.7,F.blau,0,.75,-.45).quader(1.2,.08,.1,F.dunkel,0,1.55,-.85).quader(.07,1.2,.07,F.dunkel,-.55,.95,-.85).quader(.07,1.2,.07,F.dunkel,.55,.95,-.85).rohr(.03,.03,1.7,F.holz,.25,1.25,-.4,{rz:-.2,k:6}); for(let i=0;i<7;i++) b.kugel(.12,F.weiss,.38+Math.cos(i)*.13,2.08+Math.sin(i*2)*.07,-.4+Math.sin(i)*.13); [[-.55,.6],[.55,.6],[-.55,-.6],[.55,-.6]].forEach(p=>b.rohr(.17,.17,.12,F.navy,p[0],.17,p[1],{rz:Math.PI/2})); [-.32,.32].forEach(x=>b.kugel(.11,F.weiss,x,.75,.78)); H.wagen=[b.geo()]; }
  { const b=new Bau(); b.quader(1.86,.1,1,F.holz,0,1.2,-.5).quader(1.86,.08,.05,F.navy,0,1.13,-.02); [-.8,.8].forEach(x=>b.quader(.08,1.15,.08,F.grau,x,.58,-.1).quader(.08,1.15,.08,F.grau,x,.58,-.9)); b.quader(1.5,.06,.7,F.hell,0,.75,-.5); H.tisch=[b.geo()]; }
  { const b=new Bau(), w=Math.atan2(1.25,4), n=Math.hypot(1.25,4); b.quader(1.8,.09,n,"#D9A868",0,.6,-2,{rx:w}); for(let i=0;i<7;i++) b.quader(1.8,.05,.08,F.holzD,0,.13+i*.175,-.35-i*.56,{rx:w}); b.quader(.08,.55,.08,F.grau,-.7,.28,-2.4).quader(.08,.55,.08,F.grau,.7,.28,-2.4); H.rampe=[b.geo()]; }
  return H;
}
function bananenForm(){
  const kurveB=new T.CatmullRomCurve3([-1,-.72,-.4,0,.4,.72,1].map(t=>new T.Vector3(t*.36,Math.abs(t)**1.8*.3-.12,0))), g=new T.TubeGeometry(kurveB,16,.115,7), p=g.attributes.position;
  for(let i=0;i<=16;i++){ const u=i/16, c=kurveB.getPointAt(u), k=.3+.7*Math.sin(Math.PI*grenz(u,.02,.98))**.55; for(let j=0;j<=7;j++){ const n=i*8+j; p.setXYZ(n,c.x+(p.getX(n)-c.x)*k,c.y+(p.getY(n)-c.y)*k,(p.getZ(n)-c.z)*k); } }
  g.computeVertexNormals(); const b=new Bau(); b.teil(g,F.gelb).kugel(.055,F.holzD,-.36,.19,0).kugel(.045,F.holzD,.36,.19,0); return b.geo();
}
const EXTRA={magnet:{n:"Magnet",f:"#E5484D",d:9},schild:{n:"Schild",f:"#38BDF8",d:0},doppelt:{n:"Doppelte Bananen",f:"#2BA873",d:12},rakete:{n:"Rakete",f:"#8A3BB5",d:5.5}};
function extraForm(art){
  const b=new Bau(), f=EXTRA[art].f;
  if(art==="magnet"){ b.teil(new T.TorusGeometry(.3,.12,8,18,Math.PI),f,0,0,0,{rz:Math.PI}); [-.3,.3].forEach(x=>b.rohr(.12,.12,.22,f,x,.11,0).rohr(.125,.125,.16,F.hell,x,.3,0)); }
  if(art==="schild") b.kugel(.44,f,0,0,0,{s:[1,1.15,.35]}).kugel(.32,F.weiss,0,0,.07,{s:[1,1.15,.35]}).kugel(.22,f,0,0,.13,{s:[1,1.15,.35]});
  if(art==="doppelt"){ b.rohr(.46,.46,.14,f,0,0,0,{rx:Math.PI/2,k:24}); [.09,-.09].forEach(z=>b.quader(.1,.4,.04,F.weiss,-.17,0,z,{rz:.75}).quader(.1,.4,.04,F.weiss,-.17,0,z,{rz:-.75}).quader(.1,.42,.04,F.weiss,.17,0,z)); }
  if(art==="rakete") b.rohr(.2,.2,.6,F.weiss,0,0,0).teil(new T.ConeGeometry(.2,.34,14),f,0,.47,0).kugel(.1,"#8FD3FF",0,.08,.15).quader(.62,.24,.06,f,0,-.24,0).quader(.06,.24,.62,f,0,-.24,0).teil(new T.ConeGeometry(.13,.3,10),F.gelb,0,-.44,0,{rx:Math.PI});
  return b.geo();
}

/* ---------- Der Affe ---------- */
const FELL="#8B6A48", FELLD="#6E5136", HAUT="#E6BC98";
function baueAffe(id){
  const g=new T.Group(), t={}, pulli={normal:F.blau,party:F.pink,brille:"#2B3447",krone:"#8E1B2C",astro:"#F1F4FA",regenbogen:F.rot}[id]||F.blau;
  const teil=(name,b,x,y,z,eltern)=>{ const m=new T.Mesh(b.geo(),MAT); m.castShadow=true; m.position.set(x,y,z); (eltern||g).add(m); t[name]=m; return m; };
  /* Rumpf mit Rucksack, Blick nach -z */
  const r=new Bau();
  r.teil(new T.CapsuleGeometry(.29,.3,6,16),pulli,0,.26,0,{s:[1,1,.86]}).teil(new T.CapsuleGeometry(.275,.06,6,16),id==="astro"?"#D6DDEA":F.navy,0,.0,0,{s:[1.02,1,.88]});
  if(id==="regenbogen") [F.rot,"#F08A24",F.gelb,"#2BA873",F.blau].forEach((c,i)=>r.rohr(.3,.3,.09,c,0,.46-i*.085,0,{s:[1.01,1,.89]}));
  r.quader(.46,.5,.2,F.gelb,0,.32,.3).kugel(.23,F.gelb,0,.56,.3,{s:[1,.42,.44]}).quader(.34,.22,.1,"#E8A21D",0,.2,.42).quader(.12,.04,.03,F.navy,0,.3,.475).teil(new T.TorusGeometry(.07,.02,6,12),F.navy,0,.67,.3);
  [-.17,.17].forEach(x=>r.quader(.07,.5,.05,"#E8A21D",x,.34,-.25,{rx:-.06}));
  /* Kabel der Ohrhörer */
  [-1,1].forEach(s=>r.teil(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(s*.3,.72,-.1),new T.Vector3(s*.2,.5,-.3),new T.Vector3(0,.28,-.29)]),10,.012,5),F.weiss));
  teil("rumpf",r,0,.72,0);
  const k=new Bau();
  k.kugel(.37,FELL,0,.32,0,{s:[1,.98,.95]}).kugel(.3,HAUT,0,.27,-.13,{s:[.98,.95,.85]}).kugel(.2,"#D9A683",0,.16,-.29,{s:[1.15,.78,.72]});
  k.kugel(.17,HAUT,-.12,.42,-.19,{s:[1,.9,.8]}).kugel(.17,HAUT,.12,.42,-.19,{s:[1,.9,.8]});
  [-1,1].forEach(s=>{ k.kugel(.15,FELL,s*.37,.33,.02,{s:[.5,1,1]}).kugel(.1,HAUT,s*.41,.33,-.02,{s:[.4,1,1]}).kugel(.05,F.weiss,s*.4,.27,-.1).rohr(.018,.018,.12,F.weiss,s*.39,.2,-.11,{k:6});
    if(id!=="brille"){ k.kugel(.082,F.weiss,s*.12,.4,-.325,{s:[1,1,.5]}).kugel(.047,"#20140C",s*.115,.385,-.365,{s:[1,1,.5]}).kugel(.016,F.weiss,s*.105,.405,-.388).kugel(.094,HAUT,s*.12,.445,-.32,{s:[1.05,.62,.62],rz:s*.2}); } });
  k.kugel(.022,"#4A2E22",-.035,.235,-.425).kugel(.022,"#4A2E22",.035,.235,-.425).teil(new T.TorusGeometry(.085,.014,6,14,Math.PI*.8),"#6B3A2C",0,.055,-.425,{rz:Math.PI*.1});
  for(let i=0;i<7;i++) k.teil(new T.ConeGeometry(.055,.2,6),i%2?FELL:FELLD,(i-3)*.055,.68-Math.abs(i-3)*.016,-.05+(i%2)*.09,{rz:-(i-3)*.16,rx:.25});
  if(id==="party"){ k.teil(new T.ConeGeometry(.2,.5,18),F.pink,0,.9,0).teil(new T.TorusGeometry(.2,.03,6,18),F.gelb,0,.67,0,{rx:Math.PI/2}).kugel(.075,F.gelb,0,1.16,0); [[.1,.8,.1],[-.1,.84,.07],[.02,.95,.09],[.07,.86,-.1],[-.08,.76,-.13]].forEach(p=>k.kugel(.032,F.gelb,p[0],p[1],p[2])); }
  if(id==="brille"){ [-1,1].forEach(s=>k.quader(.21,.14,.05,"#0E1422",s*.125,.4,-.375).quader(.04,.03,.36,"#0E1422",s*.31,.42,-.2,{ry:s*-.12}).quader(.06,.02,.01,F.weiss,s*.125-.04,.44,-.402,{rz:.5})); k.quader(.1,.03,.04,"#0E1422",0,.43,-.38); }
  if(id==="krone"){ k.rohr(.25,.23,.14,F.gelb,0,.7,0,{k:20}); for(let i=0;i<7;i++){ const w=i/7*Math.PI*2; k.teil(new T.ConeGeometry(.07,.18,8),F.gelb,Math.cos(w)*.22,.85,Math.sin(w)*.22).kugel(.03,i%2?F.rot:F.blau,Math.cos(w)*.25,.7,Math.sin(w)*.25); } }
  teil("kopf",k,0,1.24,-.02);
  if(id==="astro"){ const h=new T.Mesh(new T.SphereGeometry(.56,24,18),gebogen(new T.MeshLambertMaterial({color:"#CFEAFF",transparent:true,opacity:.26,depthWrite:false}))); h.position.set(0,.33,0); t.kopf.add(h); const a=new Bau(); a.teil(new T.TorusGeometry(.25,.06,8,24),F.hell,0,-.03,.02,{rx:Math.PI/2}).rohr(.012,.012,.3,F.grau,.3,.9,0,{k:5}).kugel(.05,F.rot,.3,1.07,0); teil("helm",a,0,0,0,t.kopf); }
  [-1,1].forEach(s=>{
    const a=new Bau(); a.teil(new T.CapsuleGeometry(.085,.26,4,10),pulli,0,-.17,0).teil(new T.CapsuleGeometry(.07,.1,4,10),FELL,0,-.37,0).kugel(.085,HAUT,0,-.47,-.01); teil(s<0?"armL":"armR",a,s*.33,1.17,0).rotation.z=s*.22;
    const b=new Bau(); b.teil(new T.CapsuleGeometry(.105,.16,4,10),id==="astro"?"#D6DDEA":F.navy,0,-.12,0).teil(new T.CapsuleGeometry(.075,.2,4,10),FELL,0,-.34,0).kugel(.13,F.weiss,0,-.55,-.05,{s:[.85,.6,1.35]}).kugel(.12,F.gelb,0,-.6,-.05,{s:[.92,.35,1.42]}); teil(s<0?"beinL":"beinR",b,s*.14,.66,0);
  });
  const w=new Bau(); w.teil(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(0,-.12,.25),new T.Vector3(0,.05,.52),new T.Vector3(0,.36,.6),new T.Vector3(0,.55,.44),new T.Vector3(0,.42,.32)]),22,.05,8),FELLD); teil("schwanz",w,0,.7,.18);
  g.userData=t; return g;
}

/* ---------- Szene ---------- */
let api, stand, el={}, R=null, szene, kam, sonne, hemi, himmel, affe, schau=0, akt="", raf=0, zustand="aus", L=null, zuletzt=0, guete=2, langsam=0, bildN=0;
let H, kacheln=[], KGEO={}, tore=[], bananenMesh, funkenMesh, schildMesh, raketeMesh, EGEO={}, dinge=[];
const REK="w4a_flitzer"; let rekHier=0;
function rekord(n){ if(n!==undefined){ rekHier=n; try{ localStorage.setItem(REK,n); }catch(e){} return n; } try{ return Math.max(rekHier,Number(localStorage.getItem(REK))||0); }catch(e){ return rekHier; } }
function setze(m,x,y,z,sx=1,rx=0,ry=0,rz=0){ m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.scale.setScalar(sx); }

function himmelBau(){ /* Hügel mit Bachtelturm, weit hinten; wandert mit der Kamera */
  const b=new Bau(), g=["#8DB9C9","#7AAE9A"];
  for(let i=0;i<13;i++) b.kugel(14+((i*7)%5)*2.4,g[i%2],-90+i*15,-16,-88-(i%3)*6,{s:[1.5,1,.5]});
  b.quader(.5,9,.5,"#5C7387",24,6,-84,{rz:.06}).quader(.5,9,.5,"#5C7387",27,6,-84,{rz:-.06}).quader(3.6,.8,2,"#5C7387",25.5,10.6,-84).quader(.3,5,.3,"#5C7387",25.5,13.4,-84); for(let i=0;i<4;i++) b.quader(3.2,.3,.3,"#5C7387",25.5,3+i*2,-84,{rz:i%2?.5:-.5});
  const m=new T.Mesh(b.geo(),new T.MeshLambertMaterial({vertexColors:true,fog:false})); m.frustumCulled=false; return m;
}
function wolken(){ const b=new Bau(); for(let i=0;i<8;i++){ const x=-70+i*20,y=24+(i*5%4)*5; b.kugel(4,"#FFFFFF",x,y,-95,{s:[1.7,.6,.6]}).kugel(3,"#FFFFFF",x-4,y+.6,-95,{s:[1.2,.8,.6]}).kugel(3,"#FFFFFF",x+4,y+.8,-95,{s:[1.1,.7,.6]}); } const m=new T.Mesh(b.geo(),new T.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true})); m.frustumCulled=false; return m; }

function einrichten(cv){
  R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});
  R.shadowMap.enabled=true; R.shadowMap.type=T.PCFShadowMap;
  szene=new T.Scene(); szene.background=new T.Color("#BFE0FF"); szene.fog=new T.Fog("#DCE8F7",38,112);
  kam=new T.PerspectiveCamera(64,.66,.1,170);
  hemi=new T.HemisphereLight("#FFFFFF","#B8A690",2.1); szene.add(hemi);
  sonne=new T.DirectionalLight("#FFF6E6",1.8); sonne.castShadow=true; sonne.shadow.mapSize.set(1024,1024); const c=sonne.shadow.camera; c.left=-7; c.right=7; c.top=24; c.bottom=-8; c.near=1; c.far=40; sonne.shadow.bias=-.002; sonne.shadow.normalBias=.03; szene.add(sonne,sonne.target);
  himmel=[himmelBau(),wolken()]; szene.add(...himmel);
  H=hindernisse(); [gang,platz,bibliothek].forEach(f=>{ KGEO[f.name]=[f(0),f(1)]; });
  for(let i=0;i<9;i++){ const a=new T.Mesh(KGEO.gang[0][0],MAT), b=new T.Mesh(KGEO.gang[0][1],LICHT); a.receiveShadow=true; a.frustumCulled=b.frustumCulled=false; szene.add(a,b); kacheln.push({a,b}); }
  const pg=portal(); for(let i=0;i<2;i++){ const a=new T.Mesh(pg[0],MAT), b=new T.Mesh(pg[1],LICHT); a.frustumCulled=b.frustumCulled=false; szene.add(a,b); tore.push({a,b}); }
  bananenMesh=new T.InstancedMesh(bananenForm(),MAT,90); bananenMesh.frustumCulled=false; bananenMesh.castShadow=true; bananenMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); szene.add(bananenMesh);
  funkenMesh=new T.InstancedMesh(new T.SphereGeometry(.09,6,5),gebogen(new T.MeshBasicMaterial({color:"#ffffff"})),70); funkenMesh.frustumCulled=false; for(let i=0;i<70;i++) funkenMesh.setColorAt(i,new T.Color("#fff")); szene.add(funkenMesh);
  schildMesh=new T.Mesh(new T.SphereGeometry(1.02,22,16),gebogen(new T.MeshBasicMaterial({color:"#7FDBFF",transparent:true,opacity:.2,depthWrite:false}))); schildMesh.visible=false; szene.add(schildMesh);
  Object.keys(EXTRA).forEach(k=>{ EGEO[k]=extraForm(k); }); raketeMesh=new T.Mesh(EGEO.rakete,MAT); raketeMesh.visible=false; szene.add(raketeMesh);
  cv.addEventListener("webglcontextlost",e=>{ e.preventDefault(); if(zustand==="lauf") pause(); });
}
function zieheAn(id){ if(akt===id) return; if(affe){ szene.remove(affe); affe.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); } affe=baueAffe(id); akt=id; szene.add(affe); }
function groesse(){
  if(!R||!el.feld) return; const b=el.feld.clientWidth, h=el.feld.clientHeight; if(!b||!h) return;
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,guete)); R.setSize(b,h,false); kam.aspect=b/h; kam.fov=b/h<.8?66:b/h<1.2?60:52; kam.updateProjectionMatrix();
}

/* ---------- Strecke ---------- */
function neuerLauf(){
  dinge.forEach(d=>d.mesh&&szene.remove(d.mesh)); dinge=[];
  return {s:0,x:0,y:0,vy:0,bahn:0,alt:0,boden:true,roll:0,v:11.5,t:0,lebt:true,cursor:26,bananen:[],funken:[],stolper:0,beben:0,ende:0,schild:false,schutz:0,magnet:0,doppelt:0,rakete:0,naechstesExtra:190,ban:0,phase:0,neigung:0,lektion:rekord()?9:0,bereich:-1,schwenk:0,
    z:{meter:0,bananen:0,sprung:0,roll:0,extra:0,bereich:0,tisch:0}};
}
function neuDing(typ,bahn,s,o){ const d=Object.assign({typ,bahn,x:bahn*BAHN,s,len:.9},o); if(d.geo){ d.mesh=new T.Mesh(d.geo,MAT); d.mesh.castShadow=true; d.mesh.position.set(d.x,0,-s); szene.add(d.mesh); } dinge.push(d); return d; }
/* tief: drüberspringen, hoch: drunterrollen, block: ausweichen */
function tief(b,s){ return neuDing("tief",b,s,{geo:wahl(wahl([H.buecher,H.buecher,H.taschen,H.eimer])),h:.86}); }
function hoch(b,s){ return neuDing("hoch",b,s,{geo:wahl(wahl([H.lineal,H.banner]))}); }
function block(b,s){ return neuDing("block",b,s,{geo:wahl(wahl([H.tafel,H.spind,H.globus])),h:2.6}); }
function tische(b,s,n,rampe){
  const p=neuDing("tisch",b,s,{a:s,e:s+n,h:1.25,rampe,teile:[]});
  for(let i=0;i<n;i++){ const m=new T.Mesh(H.tisch[0],MAT); m.position.set(b*BAHN,0,-(s+i)); m.castShadow=true; m.receiveShadow=true; szene.add(m); p.teile.push(m); }
  if(rampe){ const m=new T.Mesh(H.rampe[0],MAT); m.position.set(b*BAHN,0,-(s-4)); m.castShadow=true; m.receiveShadow=true; szene.add(m); p.teile.push(m); }
  return p;
}
function reiheBananen(b,s,n,y=0,dx=0){ for(let i=0;i<n;i++) banane(b*BAHN+dx*i,y+.75,s+i*1.7); }
function banane(x,y,s){ L.bananen.push({x,y,s}); }
function bogenBananen(b,s,v){ for(let i=-3;i<=3;i++){ const t=i*1.5/v+SPRUNG/G; banane(b*BAHN,.75+Math.max(0,SPRUNG*t-G/2*t*t),s+i*1.5); } }
function extra(b,s,y=0){ const art=wahl(["magnet","schild","doppelt","rakete","magnet"]); neuDing("extra",b,s,{art,geo:EGEO[art],y:y+.95}); }
const BAHNEN=[-1,0,1];
function misch3(){ const a=BAHNEN.slice(); for(let i=2;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function muster(){
  const v=L.v, d=grenz(v*1.12,14,29), s=L.cursor, m=grenz(L.s/1600,0,1), w=Math.random(), o=misch3();
  if(L.lektion<3){ /* erste Runde: jede Bewegung einmal zeigen */
    if(L.lektion===0){ block(0,s+10); reiheBananen(-1,s+4,5); neuDing("hinweis",0,s-6,{text:"Wische zur Seite",taste:"Pfeil links oder rechts"}); L.cursor+=34; }
    if(L.lektion===1){ BAHNEN.forEach(b=>tief(b,s+8)); bogenBananen(0,s+8,v); neuDing("hinweis",0,s-10,{text:"Wische hoch: springen",taste:"Pfeil hoch: springen"}); L.cursor+=34; }
    if(L.lektion===2){ BAHNEN.forEach(b=>hoch(b,s+8)); reiheBananen(0,s+4,5); neuDing("hinweis",0,s-10,{text:"Wische runter: rollen",taste:"Pfeil runter: rollen"}); L.cursor+=36; }
    L.lektion++; return;
  }
  const mitExtra=s>L.naechstesExtra; if(mitExtra) L.naechstesExtra=s+zuf(190,270);
  if(w<.36){ /* einzelne Reihen */
    const n=Math.random()<.25+m*.5?3:Math.random()<.6?2:1; let frei=o[2], art="frei";
    if(n===3) art=Math.random()<.55?"tief":"hoch";
    o.slice(0,2).forEach((b,i)=>{ if(i<n) (Math.random()<.5+m*.2?block:Math.random()<.5?tief:hoch)(b,s); });
    if(art==="tief"){ tief(frei,s); bogenBananen(frei,s,v); } else if(art==="hoch"){ hoch(frei,s); reiheBananen(frei,s-4.2,6); } else if(mitExtra) extra(frei,s); else if(Math.random()<.7) reiheBananen(frei,s-4,6);
    L.cursor+=d;
  }else if(w<.58){ /* Tische zum Drüberrennen */
    const n=Math.round(zuf(10,17)), zwei=Math.random()<.45;
    tische(o[0],s+4,n,true); reiheBananen(o[0],s+6,Math.floor((n-3)/1.7),1.25); if(zwei) tische(o[1],s+4,n,Math.random()<.5);
    const rest=zwei?o[2]:o[1]; (Math.random()<.5?tief:hoch)(rest,s+4+n*.55); if(!zwei&&Math.random()<.5) block(o[2],s+6+n*.4);
    if(mitExtra) extra(o[0],s+4+n-1.5,1.25);
    L.cursor+=4+n+d*.8;
  }else if(w<.72&&L.s>250){ /* Putzwagen kommt entgegen; seine Bahn bleibt davor frei */
    neuDing("wagen",o[0],s+24,{geo:H.wagen[0],h:1.7,len:1.8}); if(m>.3&&Math.random()<.5) neuDing("wagen",o[1],s+34,{geo:H.wagen[0],h:1.7,len:1.8});
    (Math.random()<.5?tief:hoch)(o[2],s+14); if(mitExtra) extra(o[2],s+20); else reiheBananen(o[2],s+17,6);
    L.cursor+=36+d*.6;
  }else if(w<.86){ /* Slalom: immer genau eine freie Bahn, nie zwei Bahnen Abstand */
    let f=o[0]; const n=2+Math.round(m*2); for(let i=0;i<n;i++){ BAHNEN.forEach(b=>{ if(b!==f) (Math.random()<.75?block:hoch)(b,s+i*d*.86); }); reiheBananen(f,s+i*d*.86-3,4); f=f===0?wahl([-1,1]):0; } L.cursor+=(n-1)*d*.86+d;
  }else if(w<.94){ BAHNEN.forEach(b=>(Math.random()<.5?tief:tief)(b,s)); bogenBananen(o[0],s,v); L.cursor+=d; }
  else{ reiheBananen(o[0],s,6); reiheBananen(o[1],s+11,6); if(mitExtra) extra(o[2],s+8); L.cursor+=22; }
}
function weg(d){ if(d.mesh) szene.remove(d.mesh); if(d.teile) d.teile.forEach(m=>szene.remove(m)); d.weg=true; }

/* ---------- Steuerung ---------- */
function lenke(r){ if(zustand!=="lauf"||!L.lebt) return; const n=grenz(L.bahn+r,-1,1); if(n===L.bahn) return; L.alt=L.bahn; L.bahn=n; L.seit=r; api.ton(420,560,.07,"triangle",.035); }
function springe(){ if(zustand!=="lauf"||!L.lebt||L.rakete>0) return; if(L.boden){ L.vy=SPRUNG; L.boden=false; L.roll=0; L.z.sprung++; api.ton(280,620,.14,"triangle",.06); staub(4); } else L.gleich=.16; }
function rolle(){ if(zustand!=="lauf"||!L.lebt||L.rakete>0) return; if(!L.boden) L.vy=-22; L.roll=.62; L.gleich=0; L.z.roll++; api.ton(360,170,.16,"triangle",.05); }

/* ---------- Ablauf ---------- */
function funke(x,y,z,f,n,k=3){ if(ruhig.matches) n=Math.min(n,3); for(let i=0;i<n;i++) L.funken.push({x,y,z,vx:zuf(-k,k),vy:zuf(1,k+1.5),vz:zuf(-k,k)-L.v*.6,l:zuf(.3,.55),f}); if(L.funken.length>70) L.funken.splice(0,L.funken.length-70); }
function staub(n){ funke(L.x,L.y+.1,-L.s+.2,"#FFFFFF",n,1.6); }
function melde(t,f,lang){ el.meld.textContent=t; el.meld.style.color=f||"#fff"; el.meld.classList.remove("an"); void el.meld.offsetWidth; el.meld.style.setProperty("--dauer",(lang||1.5)+"s"); el.meld.classList.add("an"); }
function sturz(){
  if(L.schutz>0||L.rakete>0) return false;
  if(L.schild){ L.schild=false; L.schutz=1.5; funke(L.x,L.y+1,-L.s,"#7FDBFF",18,5); api.ton(700,180,.25,"sawtooth",.05); api.ruettel(40); melde("Gerettet!","#7FDBFF"); return false; }
  L.lebt=false; L.vy=7; L.y+=.05; L.ende=1.25; L.beben=ruhig.matches?0:.45; api.ton(320,70,.4,"sawtooth",.07); api.ton(160,45,.5,"triangle",.1,.03); api.ruettel(90); funke(L.x,L.y+1.4,-L.s,"#FFC145",16,4); el.pause.hidden=true; return true;
}
function anstossen(){ /* seitlich gestreift: zurück in die alte Bahn, beim zweiten Mal ist Schluss */
  if(L.schutz>0||L.rakete>0) return; const zurueck=L.alt; L.alt=L.bahn; L.bahn=zurueck;
  if(L.stolper>0) return sturz(); L.stolper=3.2; L.beben=ruhig.matches?0:.2; api.ton(190,120,.12,"square",.05); api.ruettel(30); melde("Vorsicht!","#FFD27A");
}
function schritt(dt){
  const l=L;
  l.t+=dt;
  l.funken=l.funken.filter(f=>(f.l-=dt)>0); l.funken.forEach(f=>{ f.x+=f.vx*dt; f.y=Math.max(.05,f.y+f.vy*dt); f.z+=f.vz*dt; f.vy-=12*dt; });
  l.beben=Math.max(0,l.beben-dt);
  if(!l.lebt){ l.vy-=G*.6*dt; l.y=Math.max(l.liegt||0,l.y+l.vy*dt); l.s-=2.4*dt*Math.max(0,l.ende-.6); l.ende-=dt; if(l.ende<=0&&zustand==="lauf") schluss(); return; }
  ["schutz","magnet","doppelt","stolper","roll"].forEach(k=>{ l[k]=Math.max(0,l[k]-dt); });
  l.v=Math.min(27,11.5+l.s*.0062); const v=l.rakete>0?Math.max(24,l.v+7):l.v*(l.stolper>2.6?.75:1), vorS=l.s;
  l.s+=v*dt; l.z.meter=Math.floor(l.s); l.phase+=v*dt*.82;
  const zx=l.bahn*BAHN, vorX=l.x, sch=(11+l.v*.22)*dt; l.x+=grenz(zx-l.x,-sch,sch); l.neigung+=((zx-l.x)*.16-l.neigung)*Math.min(1,dt*14);
  /* Boden unter den Füssen: Tische und Rampen */
  let boden=0;
  for(const p of dinge) if(p.typ==="tisch"&&!p.weg&&Math.abs(l.x-p.x)<1.02&&l.s>p.a-4&&l.s<p.e){
    if(l.s<p.a){ if(p.rampe){ const h=p.h*(l.s-p.a+4)/4; if(l.y>=h-.6) boden=Math.max(boden,h); else if(Math.abs(vorX-p.x)>=1.02) anstossen(); } }
    else if(l.y>=p.h-.5){ boden=Math.max(boden,p.h); if(!p.drauf){ p.drauf=true; l.z.tisch++; } }
    else if(l.rakete<=0&&l.schutz<=0){ if(vorS<p.a||Math.abs(vorX-p.x)<1.02){ if(sturz()) return; } else anstossen(); }
  }
  if(l.rakete>0){ l.rakete-=dt; l.y+=(3.5-l.y)*Math.min(1,dt*5); l.vy=0; l.boden=false; if(l.rakete<=0){ l.schutz=1.6; dinge.forEach(d=>{ if(/tief|hoch|block|wagen/.test(d.typ)&&d.s>l.s-2&&d.s<l.s+l.v*1.7){ funke(d.x,1,-d.s,"#FFFFFF",4); weg(d); } }); } }
  else{
    if(l.boden&&boden<l.y-.08) l.boden=false;
    if(l.boden) l.y=boden;
    else{ l.vy-=G*dt; l.y+=l.vy*dt; l.gleich=Math.max(0,(l.gleich||0)-dt); if(l.y<=boden&&l.vy<=0){ l.y=boden; l.vy=0; l.boden=true; staub(3); if(l.gleich>0) springe(); } }
  }
  /* Zusammenstösse */
  const h=l.roll>0?.75:1.55;
  for(const d of dinge){
    if(d.weg) continue;
    if(d.typ==="wagen"){ if(d.s-l.s<48) d.s-=6.5*dt; d.mesh.position.z=-d.s; }
    if((d.e||d.s)<l.s-7){ weg(d); continue; }
    if(d.typ==="hinweis"){ if(l.s>d.s){ melde(matchMedia("(pointer:coarse)").matches?d.text:d.taste,"#fff",2.4); weg(d); } continue; }
    if(d.typ==="extra"){ d.mesh.position.set(d.x,d.y+Math.sin(l.t*4)*.1,-d.s); d.mesh.rotation.y=l.t*2.6; if(Math.abs(d.s-l.s)<1&&Math.abs(d.x-l.x)<1&&Math.abs(d.y-l.y-.8)<1.3){ nimmExtra(d.art); weg(d); } continue; }
    if(d.typ==="tisch") continue;
    if(Math.abs(d.s-l.s)<d.len/2+.28&&Math.abs(d.x-l.x)<1.05){
      const trifft=d.typ==="tief"?l.y<d.h-.16:d.typ==="hoch"?l.y+h>1.2&&l.y<2.3:l.y<d.h-.2; if(!trifft) continue;
      if(l.schutz>0||l.rakete>0) continue;
      if(Math.abs(vorX-d.x)>=1.05){ anstossen(); if(!l.lebt) return; } else if(sturz()) return; else{ funke(d.x,1,-d.s,"#FFFFFF",8); weg(d); }
    }
  }
  dinge=dinge.filter(d=>!d.weg);
  /* Bananen */
  for(const b of l.bananen){
    const ds=b.s-l.s, dx=b.x-l.x, dy=b.y-(l.y+.75);
    if(l.magnet>0&&ds<9&&ds>-1.5){ const k=Math.min(1,dt*11); b.x-=dx*k; b.y-=dy*k; b.s-=ds*k*.5; }
    if(Math.abs(ds)<.85&&Math.abs(dx)<.85&&Math.abs(dy)<1.05){ b.weg=true; l.z.bananen+=l.doppelt>0?2:1; el.ban.textContent=l.z.bananen; l.kette=l.t-(l.letzte||0)<.6?(l.kette||0)+1:0; l.letzte=l.t; const n=l.kette%10; api.ton(880*2**(n/12),1080*2**(n/12),.07,"sine",.05); funke(b.x,b.y,-b.s,"#FFD76B",3,2); }
  }
  l.bananen=l.bananen.filter(b=>!b.weg&&b.s>l.s-5);
  while(l.cursor<l.s+SICHT) muster();
  const ber=Math.floor(l.s/BEREICH); if(ber!==l.bereich){ l.bereich=ber; l.z.bereich=ber; if(ber) melde(BEREICHE[ber%6].name,"#fff",2); }
  const a=l.z.meter; if(a!==el.zahl){ el.zahl=a; el.meter.textContent=a+" m"; }
}
function nimmExtra(art){
  L.z.extra++; [523,659,784,1047].forEach((f,i)=>api.ton(f,f,.11,"triangle",.06,i*.055)); melde(EXTRA[art].n,"#fff"); funke(L.x,L.y+1,-L.s,EXTRA[art].f,14,4);
  if(art==="schild") L.schild=true; else L[art]=EXTRA[art].d;
  if(art==="rakete"){ const s0=L.s+14; for(let i=0;i<34;i++){ const b=Math.round(Math.sin(i/6))*BAHN; banane(b,4.25,s0+i*3.1); } }
}

/* ---------- Darstellung ---------- */
const _c1=new T.Color(), _c2=new T.Color(), _d=new T.Object3D();
function farbe(ziel,a,b,t){ ziel.copy(_c1.set(a)).lerp(_c2.set(b),t); }
function zeichneWelt(dt){
  const l=L, k0=Math.floor((l.s-14)/KACHEL);
  kacheln.forEach((m,i)=>{ const n=k0+((i-k0)%9+9)%9, s=n*KACHEL, ber=Math.floor(Math.max(0,s+1)/BEREICH), g=KGEO[BEREICHE[ber%6].bau.name][((n%2)+2)%2]; if(m.n!==n){ m.n=n; m.a.geometry=g[0]; m.b.geometry=g[1]; m.a.position.z=m.b.position.z=-s; } });
  const nb=Math.floor((l.s-10)/BEREICH)+1; tore.forEach((p,i)=>{ const z=-(nb+i)*BEREICH; p.a.position.z=p.b.position.z=z; p.a.visible=p.b.visible=nb+i>0; });
  /* Licht und Farben beim Übergang mischen */
  const pos=l.s/BEREICH, i=Math.floor(pos), t=grenz((pos-i)*BEREICH/22,0,1), A=BEREICHE[((i-1)%6+6)%6], B=BEREICHE[i%6], q=i?t:1;
  farbe(szene.fog.color,A.nebel,B.nebel,q); farbe(szene.background,A.himmel,B.himmel,q); farbe(sonne.color,A.sf,B.sf,q); farbe(hemi.groundColor,A.unten,B.unten,q);
  /* Hügel und Wolken nur zeigen, wenn man draussen ist oder bald hinauskommt */
  const N=BEREICHE[(i+1)%6], draussen=B.bau===platz||(N.bau===platz&&(1-(pos-i))*BEREICH<95); himmel[0].visible=himmel[1].visible=draussen; if(N.bau===platz&&draussen&&B.bau!==platz) szene.background.set(N.himmel);
  hemi.intensity=A.licht+(B.licht-A.licht)*q; sonne.intensity=A.sonne+(B.sonne-A.sonne)*q;
  himmel[0].position.set(l.x*.5,0,-l.s); himmel[1].position.set(-(l.t*.4)%20,0,-l.s); himmel[1].material.opacity=B.himmel==="#0D1840"?.12:.9;
  kurve.value+=((ruhig.matches?0:Math.sin(l.s/170)*.0011)-kurve.value)*Math.min(1,dt*2);
  /* Bananen */
  let n=0; for(const b of l.bananen){ if(n>=90||b.s>l.s+100) continue; _d.position.set(b.x,b.y,-b.s); _d.rotation.set(0,l.t*3+b.s*.35,.25); _d.scale.setScalar(1.12); _d.updateMatrix(); bananenMesh.setMatrixAt(n++,_d.matrix); } bananenMesh.count=n; bananenMesh.instanceMatrix.needsUpdate=true;
  l.funken.forEach((f,j)=>{ _d.position.set(f.x,f.y,f.z); _d.rotation.set(0,0,0); _d.scale.setScalar(Math.min(1.2,f.l*3)); _d.updateMatrix(); funkenMesh.setMatrixAt(j,_d.matrix); funkenMesh.setColorAt(j,_c1.set(f.f)); }); funkenMesh.count=l.funken.length; funkenMesh.instanceMatrix.needsUpdate=true; if(funkenMesh.instanceColor) funkenMesh.instanceColor.needsUpdate=true;
  sonne.position.set(l.x*.3+4,15,-l.s+5); sonne.target.position.set(l.x*.3,0,-l.s-6);
}
function bewege(){
  const l=L, t=affe.userData, p=l.phase, s=Math.sin(p), c=Math.cos(p);
  affe.rotation.set(0,0,0); affe.position.set(l.x,l.y,-l.s); t.rumpf.rotation.set(0,0,0); t.kopf.rotation.set(0,0,0); t.kopf.position.y=1.24; affe.scale.setScalar(1);
  schildMesh.visible=l.schild; raketeMesh.visible=false; affe.visible=!(l.schutz>0&&l.lebt&&Math.floor(l.t*14)%2);
  t.schwanz.rotation.set(Math.sin(p*.5)*.12,Math.sin(l.t*5)*.35,0);
  if(zustand==="start"||zustand==="figur"){ const w=Math.sin(l.t*2.4); affe.position.y=Math.abs(w)*.05; t.armL.rotation.set(.1+w*.08,0,-.28); t.armR.rotation.set(-2.1+Math.sin(l.t*6)*.12,0,.5); t.beinL.rotation.set(0,0,-.05); t.beinR.rotation.set(0,0,.05); t.kopf.rotation.set(.04+w*.03,Math.sin(l.t*.9)*.18,Math.sin(l.t*1.2)*.07); return; }
  affe.rotation.y=-l.neigung*1.5; affe.rotation.z=-l.neigung*.7;
  if(!l.lebt){ const k=Math.min(1,(1.25-l.ende)*3); affe.rotation.set(k*1.45,0,0); affe.position.y=l.y+.1*k; t.armL.rotation.set(0,0,-1.5); t.armR.rotation.set(0,0,1.5); t.beinL.rotation.set(.5,0,-.3); t.beinR.rotation.set(.3,0,.3); if(Math.random()<.25) funke(l.x+zuf(-.5,.5),l.y+.8,-l.s+1.5,"#FFC145",1,1); }
  else if(l.rakete>0){ affe.rotation.x=-1.05; t.armL.rotation.set(-2.9,0,-.2); t.armR.rotation.set(-2.9,0,.2); t.beinL.rotation.set(.25+s*.1,0,0); t.beinR.rotation.set(.25-s*.1,0,0); raketeMesh.visible=true; raketeMesh.position.set(l.x,l.y+1.35,-l.s-.2); raketeMesh.rotation.set(-1.4,0,0); raketeMesh.scale.setScalar(1.5); if(!ruhig.matches) L.funken.push({x:l.x+zuf(-.1,.1),y:l.y+1.2,z:-l.s+.7,vx:zuf(-.6,.6),vy:zuf(-1,1),vz:4,l:.35,f:wahl(["#FFC145","#FF8A4A","#FFFFFF"])}); if(L.funken.length>70) L.funken.shift(); }
  else if(l.roll>0&&l.boden){ const w=-(1-l.roll/.62)*Math.PI*2; affe.position.y=l.y+.42; affe.scale.setScalar(.82); affe.rotation.x=w; affe.children.forEach(m=>{ m.userData.y0=m.userData.y0??m.position.y; m.position.y=m.userData.y0-.85; }); t.kopf.position.y=.18; t.kopf.rotation.x=-.9; t.beinL.rotation.x=t.beinR.rotation.x=-2; t.armL.rotation.x=t.armR.rotation.x=-1.6; affe.userData.gerollt=true; }
  else if(!l.boden){ t.armL.rotation.set(-2.5,0,-.5); t.armR.rotation.set(-2.2,0,.5); t.beinL.rotation.set(-1,0,0); t.beinR.rotation.set(.6,0,0); t.rumpf.rotation.x=-.12; }
  else{ affe.position.y=l.y+Math.abs(c)*.09; t.beinL.rotation.set(s*1.15,0,0); t.beinR.rotation.set(-s*1.15,0,0); t.armL.rotation.set(-s*1.1-.35,0,-.2); t.armR.rotation.set(s*1.1-.35,0,.2); t.rumpf.rotation.set(-.14,s*.12,0); t.kopf.rotation.set(.02,-s*.05,s*.04); t.kopf.position.z=-.12; }
  if(!(l.roll>0&&l.boden)&&affe.userData.gerollt){ affe.children.forEach(m=>{ m.position.y=m.userData.y0; }); affe.userData.gerollt=false; }
  if(l.schild) schildMesh.position.set(l.x,l.y+.95,-l.s);
  if(akt==="regenbogen"&&l.lebt&&!ruhig.matches&&bildN%2===0){ L.funken.push({x:l.x+zuf(-.25,.25),y:l.y+zuf(.4,1.1),z:-l.s+.5,vx:0,vy:1.5,vz:1,l:.45,f:wahl(BUNT.concat(F.gelb))}); if(L.funken.length>70) L.funken.shift(); }
}
const _b=new T.Vector3(), _bl=new T.Vector3();
function kamera(dt){
  const l=L; let zy=l.y*.62;
  _b.set(l.x*.72,3.25+zy,-l.s+5.1); _bl.set(l.x*.8,1.35+zy*.9,-l.s-5);
  if(zustand==="start"||zustand==="figur"){ const w=ruhig.matches?0:Math.sin(l.t*.4)*.35, hoch=kam.aspect<1; _b.set(Math.sin(w)*4,1.5,-l.s-(hoch?4.6:4.1)); _bl.set(hoch?0:-.9,hoch?.35:.85,-l.s); kam.position.copy(_b); kam.lookAt(_bl); l.schwenk=1; return; }
  if(l.schwenk>0&&!ruhig.matches){ /* zu Beginn um den Affen herum nach hinten */
    l.schwenk=Math.max(0,l.schwenk-dt*1.15); const k=l.schwenk*l.schwenk*(3-2*l.schwenk), w=k*Math.PI, r=5.1; _b.set(l.x+Math.sin(w)*r*.62,3.25-k*1.5,-l.s+Math.cos(w)*r); _bl.set(l.x*.8,1.35-k*.3,-l.s-5+k*5); }
  if(!l.kam) l.kam=0; kam.position.x=_b.x; kam.position.z=_b.z; l.kam+=(_b.y-l.kam)*(l.kam?Math.min(1,dt*7):1); kam.position.y=l.kam;
  if(l.beben>0){ kam.position.x+=Math.sin(l.t*70)*l.beben*.35; kam.position.y+=Math.cos(l.t*61)*l.beben*.3; }
  _bl.y+=l.kam-_b.y; kam.lookAt(_bl);
}
function leisten(){ let h=""; [["magnet",9],["doppelt",12],["rakete",5.5]].forEach(e=>{ if(L[e[0]]>0) h+=e[0]+":"+Math.ceil(L[e[0]]/e[1]*20)+" "; }); if(h===el.lh) return; el.lh=h; el.leiste.innerHTML=h.trim().split(" ").filter(Boolean).map(x=>{ const [a,n]=x.split(":"); return '<span style="--f:'+EXTRA[a].f+';--n:'+n*5+'%"><b>'+EXTRA[a].n+'</b><i></i></span>'; }).join(""); }
function bild(jetzt){
  if(!el.feld||!document.body.contains(el.feld)) return beenden();
  raf=requestAnimationFrame(bild);
  const roh=(jetzt-zuletzt)/1000, dt=grenz(roh,0,.06); zuletzt=jetzt; if(zustand==="pause") return;
  bildN++;
  /* zu langsam? Auflösung senken, dann Schatten weg */
  if(zustand==="lauf"&&roh<.3){ langsam=langsam*.97+(roh>.024?.03:0); if(langsam>.6&&bildN>50){ langsam=0; bildN=0; if(guete>1){ guete=guete>1.5?1.5:1; groesse(); } else if(R.shadowMap.enabled){ R.shadowMap.enabled=false; sonne.castShadow=false; MAT.needsUpdate=true; } } }
  if(zustand==="lauf"){ let r=dt; while(r>1e-5&&zustand==="lauf"){ const k=Math.min(r,1/120); schritt(k); r-=k; } leisten(); }
  else if(zustand==="zaehlen"){ L.warten-=dt; const n=Math.ceil(L.warten/.6); if(n!==el.zn){ el.zn=n; if(n>0) melde(String(n),"#fff",.6); } if(L.warten<=0){ zustand="lauf"; el.pause.hidden=false; } }
  else L.t+=dt;
  zeichneWelt(dt); bewege(); kamera(dt); R.render(szene,kam);
}
function lauf(){ cancelAnimationFrame(raf); zuletzt=performance.now(); raf=requestAnimationFrame(bild); }
function beenden(){ cancelAnimationFrame(raf); raf=0; zustand="aus"; document.documentElement.classList.remove("fl-voll"); }

/* ---------- Bildschirme ---------- */
const AUFGABEN=[
  {t:"Renn 200 Meter",k:"meter",n:200,b:15},{t:"Sammle 30 Bananen in einer Runde",k:"bananen",n:30,b:20},{t:"Roll 5-mal in einer Runde",k:"roll",n:5,b:20},
  {t:"Renn über 3 Tischreihen in einer Runde",k:"tisch",n:3,b:30},{t:"Renn bis auf den Pausenplatz",k:"bereich",n:1,b:30},{t:"Sammle 80 Bananen in einer Runde",k:"bananen",n:80,b:40},
  {t:"Hol 3 Extras in einer Runde",k:"extra",n:3,b:40},{t:"Renn bis in die Bibliothek",k:"bereich",n:2,b:50},{t:"Renn 1000 Meter",k:"meter",n:1000,b:70},{t:"Renn, bis es Nacht wird",k:"bereich",n:4,b:100},{t:"Renn 2500 Meter",k:"meter",n:2500,b:200}];
const MED=[[250,"Bronze","#B8743A"],[600,"Silber","#8D99AE"],[1200,"Gold","#D99A00"],[2500,"Platin","#4BA3B5"]];
function aufgabeHTML(){ const a=AUFGABEN[stand.lauf||0]; return a?'<p class="sp-aufgabe"><b>Aufgabe</b> '+a.t+' <span class="sp-lohn">+'+a.b+api.banane+'</span></p>':'<p class="sp-aufgabe">Alle Aufgaben geschafft. Jetzt zählt nur noch der Rekord.</p>'; }
function tonKnopf(){ return '<button type="button" class="btn btn-line" data-fl="ton" aria-pressed="'+stand.ton+'">Töne '+(stand.ton?"an":"aus")+'</button>'; }
function zeige(html,kl){ el.tafel.className="sp-tafel "+kl; el.tafel.innerHTML='<div class="sp-karte">'+html+'</div>'; el.tafel.hidden=false; }
function start(behalte){
  zustand="start"; if(!behalte){ L=neuerLauf(); L.s=6; kacheln.forEach(m=>{ m.n=null; }); schau=Math.max(0,api.figuren.findIndex(f=>f.id===stand.figur)); }
  el.hud.hidden=true; const f=api.figuren[schau], da=stand.figuren.includes(f.id); zieheAn(f.id);
  zeige('<div class="fl-wahl"><button type="button" data-fl="vor" aria-label="Vorherige Figur">‹</button><p aria-live="polite"><b>'+f.name+'</b><small>'+(da?(schau+1)+" von "+api.figuren.length:f.preis+api.banane+'<span class="sp-sr"> Bananen</span>')+'</small></p><button type="button" data-fl="nach" aria-label="Nächste Figur">›</button></div>'+
    '<p class="sp-werte"><span>Rekord <b>'+rekord()+' m</b></span><span>'+api.banane+'<b>'+stand.bananen+'</b><span class="sp-sr"> Bananen</span></span></p>'+(da?aufgabeHTML():"")+
    '<div class="sp-knoepfe">'+(da?'<button type="button" class="btn btn-primary" id="flstart" data-fl="los">Spielen</button>':'<button type="button" class="btn btn-primary" data-fl="kauf"'+(f.preis>stand.bananen?" disabled":"")+'>'+(f.preis>stand.bananen?"Dir fehlen "+(f.preis-stand.bananen)+" Bananen":"Freischalten")+'</button>')+tonKnopf()+(document.documentElement.classList.contains("fl-voll")?'<button type="button" class="btn btn-line" data-fl="zu">Schliessen</button>':'<a class="btn btn-line" href="#kugelflug">Kugelflug</a>')+'</div>',"unten");
}
function blaettern(r){ schau=(schau+r+api.figuren.length)%api.figuren.length; const f=api.figuren[schau]; if(stand.figuren.includes(f.id)){ stand.figur=f.id; api.merken(); } start(true); const b=el.tafel.querySelector('[data-fl="'+(r<0?"vor":"nach")+'"]'); if(b) b.focus({preventScroll:true}); }
function kaufe(){ const f=api.figuren[schau]; if(f.preis>stand.bananen) return; stand.bananen-=f.preis; stand.figuren.push(f.id); stand.figur=f.id; api.merken(); api.tonAn(); [523,659,784,1047].forEach((x,i)=>api.ton(x,x,.11,"triangle",.07,i*.055)); funke(0,1.2,-L.s,"#FFC145",24,4); start(true); }
function los(){
  api.tonAn(); zieheAn(stand.figur); L=neuerLauf(); L.schwenk=1; zustand="lauf"; el.zahl=-1; el.lh=""; el.leiste.innerHTML=""; el.ban.textContent="0"; el.tafel.hidden=true; el.hud.hidden=false; el.pause.hidden=false; kacheln.forEach(m=>{ m.n=null; });
  if(innerWidth<900||innerHeight<560){ document.documentElement.classList.add("fl-voll"); } else el.feld.scrollIntoView({block:"nearest"});
  groesse(); if(document.activeElement&&el.feld.contains(document.activeElement)) document.activeElement.blur(); lauf();
}
function pause(){
  if(zustand!=="lauf"&&zustand!=="zaehlen"||!L.lebt) return; zustand="pause"; el.pause.hidden=true;
  zeige('<h2>Pause</h2><p><b>'+L.z.meter+' m</b>, '+L.z.bananen+' Bananen</p><div class="sp-knoepfe"><button type="button" class="btn btn-primary" data-fl="weiter">Weiter</button><button type="button" class="btn btn-line" data-fl="ende">Beenden</button>'+tonKnopf()+'</div>',"mitte"); el.tafel.querySelector("[data-fl=weiter]").focus({preventScroll:true});
}
function weiter(){ api.tonAn(); el.tafel.hidden=true; zustand="zaehlen"; L.warten=1.8; el.zn=0; zuletzt=performance.now(); }
function schluss(){
  zustand="schluss"; const z=L.z, alt=rekord(), neu=z.meter>alt; if(neu) rekord(z.meter); stand.bananen+=z.bananen;
  const a=AUFGABEN[stand.lauf||0], ja=a&&z[a.k]>=a.n; if(ja){ stand.bananen+=a.b; stand.lauf=(stand.lauf||0)+1; } api.merken();
  const m=MED.filter(x=>z.meter>=x[0]).pop(), n=MED.find(x=>z.meter<x[0]); el.hud.hidden=true;
  zeige('<h2>'+(neu&&alt?"Neuer Rekord!":"Runde vorbei")+'</h2><div class="sp-resultat">'+(m?'<span class="sp-medaille" style="--m:'+m[2]+'" role="img" aria-label="Medaille '+m[1]+'"></span>':'')+'<p class="sp-gross">'+z.meter+' m</p></div>'+
    '<p>'+(alt?(neu?"Vorher ":"Rekord ")+alt+" m. ":"")+(n?"Noch "+(n[0]-z.meter)+" m bis "+n[1]+".":"Platin, mehr geht nicht.")+'</p><p class="sp-werte"><span>'+api.banane+'<b>+'+z.bananen+'</b><span class="sp-sr"> Bananen</span></span><span>Total <b>'+stand.bananen+'</b></span></p>'+
    (ja?'<p class="sp-aufgabe ja"><b>Aufgabe geschafft</b> '+a.t+' <span class="sp-lohn">+'+a.b+api.banane+'</span></p>':a?'<p class="sp-aufgabe"><b>Aufgabe</b> '+a.t+(a.k!=="bereich"?" ("+Math.min(z[a.k],a.n)+" von "+a.n+")":"")+'</p>':'')+
    '<div class="sp-knoepfe eins"><button type="button" class="btn btn-primary" id="flstart" data-fl="los" disabled>Nochmals</button><button type="button" class="btn btn-line" data-fl="start" disabled>Figuren</button></div>',"mitte");
  setTimeout(()=>{ if(zustand!=="schluss") return; el.tafel.querySelectorAll("button").forEach(b=>{ b.disabled=false; }); const b=document.getElementById("flstart"); if(b) b.focus({preventScroll:true}); },450);
}

let cvAlt=null;
export function oeffne(box,a){
  api=a; stand=a.stand;
  box.innerHTML='<div class="page-head sp-kopf"><h1>Pausenflitzer</h1><p class="sub">'+(matchMedia("(pointer:coarse)").matches?"Wische zur Seite, hoch zum Springen, runter zum Rollen.":"Steuere mit den Pfeiltasten oder zieh mit der Maus.")+'</p></div>'+
    '<div class="fl-feld" id="ffeld"><div class="fl-hud" hidden><span class="sp-bananen">'+a.banane+'<span class="fl-ban">0</span></span><span class="fl-meter">0 m</span><div class="fl-leiste"></div></div><span class="fl-meldung" role="status"></span>'+
    '<button type="button" class="sp-pause" aria-label="Pause" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12"/></svg></button><div class="sp-tafel" hidden></div></div>';
  const $=q=>box.querySelector(q); el={feld:$(".fl-feld"),hud:$(".fl-hud"),ban:$(".fl-ban"),meter:$(".fl-meter"),leiste:$(".fl-leiste"),meld:$(".fl-meldung"),pause:$(".sp-pause"),tafel:$(".sp-tafel")};
  let cv=cvAlt; if(!cv){ cv=document.createElement("canvas"); cv.setAttribute("role","img"); cv.setAttribute("aria-label","Spielfeld Pausenflitzer"); einrichten(cv); cvAlt=cv; }
  el.feld.prepend(cv); guete=Math.min(guete,2);
  new ResizeObserver(groesse).observe(el.feld);
  /* Wischen: zählt schon während der Bewegung, mehrere Richtungen ohne Absetzen möglich */
  let f=null;
  cv.onpointerdown=ev=>{ if(ev.button) return; ev.preventDefault(); f={x:ev.clientX,y:ev.clientY,id:ev.pointerId}; try{ cv.setPointerCapture(ev.pointerId); }catch(e){} };
  cv.onpointermove=ev=>{ if(!f||ev.pointerId!==f.id) return; const dx=ev.clientX-f.x, dy=ev.clientY-f.y, quer=Math.abs(dx)>Math.abs(dy), r=quer?(dx>0?"r":"l"):(dy<0?"h":"t");
    if(Math.max(Math.abs(dx),Math.abs(dy))<(r===f.r?100:26)) return; /* gleiche Richtung nochmals: weiter ziehen */
    if(quer) lenke(dx>0?1:-1); else if(dy<0) springe(); else rolle(); f.r=r; f.x=ev.clientX; f.y=ev.clientY; };
  cv.onpointerup=cv.onpointercancel=()=>{ f=null; };
  el.pause.onclick=pause;
  el.tafel.onclick=ev=>{ const b=ev.target.closest("[data-fl]"); if(!b||b.disabled) return;
    if(b.dataset.fl==="ton"){ stand.ton=!stand.ton; api.merken(); b.setAttribute("aria-pressed",String(stand.ton)); b.textContent="Töne "+(stand.ton?"an":"aus"); api.tonAn(); return api.ton(660,680,.09,"triangle",.07); }
    ({los,weiter,vor:()=>blaettern(-1),nach:()=>blaettern(1),kauf:kaufe,start:()=>start(),ende:()=>{ L.lebt=false; schluss(); },zu:()=>{ document.documentElement.classList.remove("fl-voll"); start(true); groesse(); }})[b.dataset.fl](); };
  start(); groesse(); lauf();
  /* kleine Handys: so schieben, dass «Spielen» sichtbar ist */
  requestAnimationFrame(()=>{ if(innerWidth<900&&el.feld.getBoundingClientRect().bottom>innerHeight-60) el.feld.scrollIntoView({block:"end"}); });
}
export function schliesse(){ beenden(); }
document.addEventListener("keydown",ev=>{
  if(location.hash!=="#spiel"||zustand==="aus"||ev.target.closest&&ev.target.closest("input,select,textarea,dialog")) return;
  const k=ev.code; if(k==="KeyP"||k==="Escape"){ if(zustand==="lauf") pause(); else if(zustand==="pause") weiter(); return; }
  if(zustand!=="lauf") return;
  const w={ArrowLeft:()=>lenke(-1),KeyA:()=>lenke(-1),ArrowRight:()=>lenke(1),KeyD:()=>lenke(1),ArrowUp:springe,KeyW:springe,Space:springe,ArrowDown:rolle,KeyS:rolle}[k]; if(w){ ev.preventDefault(); if(!ev.repeat) w(); }
});
document.addEventListener("visibilitychange",()=>{ if(document.hidden) pause(); });
