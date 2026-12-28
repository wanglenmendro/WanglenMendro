/* Zusätzliche Physikaufgaben: Verständnisfragen und Diagramme.
   Wird vor dem Hauptskript geladen; index.html hängt sie an die Lernziele.
   Auswahl-Feld in r: [Name, richtige Nummer, "", 0, [[Text, Hinweis falls falsch], ...]] */
(function(){
"use strict";
function ri(a,b){ return a+Math.floor(Math.random()*(b-a+1)); }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function misch(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=ri(0,i); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function Z(x){ return String(+x.toFixed(2)); }
function steps(l){ return l.map((s,i)=>'<div class="step"><span class="step-n">'+(i+1)+'</span><div>'+s+'</div></div>').join(""); }
/* o[0] ist die richtige Antwort */
function wahl(name,o){ const m=misch(o); return [name,m.indexOf(o[0]),"",0,m]; }
/* Fragen kommen reihum, damit «Andere Frage» nie dieselbe bringt */
function fragen(level,l){
  let folge=[],k=0;
  return {level:level,frage:l.length>1,gen(){
    if(k>=folge.length){ const letzte=folge[folge.length-1]; do folge=misch(l); while(l.length>1&&folge[0]===letzte); k=0; }
    const f=folge[k++]; return {q:f.q,hint:f.h,sol:"<p><b>"+f.a[0][0]+".</b></p><p>"+f.s+"</p>",r:[wahl("Deine Antwort",f.a)]};
  }};
}

/* ---------- Diagramm als SVG ---------- */
function diagramm(d){
  const W=340,H=236,l=46,r=16,o=26,u=40,b=W-l-r,h=H-o-u,y0=d.y0||0;
  const X=x=>l+x/d.xm*b, Y=y=>o+h-(y-y0)/(d.ym-y0)*h, n=v=>v.toFixed(1);
  let s='<svg class="dia" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+d.text+'">';
  for(let x=0;x<=d.xm+1e-9;x+=d.xs) s+='<path class="g" d="M'+n(X(x))+' '+o+'V'+(o+h)+'"/><text class="z" x="'+n(X(x))+'" y="'+(o+h+16)+'" text-anchor="middle">'+Z(x)+'</text>';
  for(let y=y0;y<=d.ym+1e-9;y+=d.ys) s+='<path class="g" d="M'+l+' '+n(Y(y))+'H'+(l+b)+'"/><text class="z" x="'+(l-7)+'" y="'+n(Y(y)+4)+'" text-anchor="end">'+Z(y)+'</text>';
  s+='<path class="a" d="M'+l+' '+(o-8)+'V'+(o+h)+'M'+l+' '+n(Y(0))+'H'+(l+b+8)+'"/><text class="n" x="'+l+'" y="13" text-anchor="middle">'+d.yn+'</text><text class="n" x="'+(l+b)+'" y="'+(H-5)+'" text-anchor="end">'+d.xn+'</text>';
  d.linien.forEach((c,i)=>{ const e=c.am||c.p[c.p.length-1];
    s+='<path class="k k'+i+'" d="M'+c.p.map(p=>n(X(p[0]))+' '+n(Y(p[1]))).join("L")+'"/>'+(c.n?'<text class="b b'+i+'" x="'+n(X(e[0])+(c.dx||-4))+'" y="'+n(Y(e[1])+(c.dy||-8))+'" text-anchor="end">'+c.n+'</text>':''); });
  return s+'</svg>';
}

const M={};

M.p23a=[
 fragen("leicht",[
  {q:"Für welche Bewegung gilt s₂ = s₁ + v·Δt?",a:[["Nur für eine Bewegung mit konstanter Geschwindigkeit"],["Für jede Bewegung","Beim Beschleunigen oder Bremsen ändert sich v dauernd. Welches v würdest du dann einsetzen?"],["Nur, wenn man bei s₁ = 0 startet","s₁ darf jeder Ort sein. Er steht ja extra in der Formel."],["Nur für beschleunigte Bewegungen","Genau dort gilt sie nicht, weil sich v ändert."]],h:"In der Formel steht nur ein einziger Wert für v.",s:"Die Formel benutzt <b>einen</b> Wert für v. Das passt nur, wenn v die ganze Zeit gleich bleibt."},
  {q:"Ein Zug fährt von Kilometer 80 nach Kilometer 20. Was gilt für seine Geschwindigkeit?",a:[["v ist negativ"],["v ist positiv","s₂ ist kleiner als s₁. Was gibt dann s₂ − s₁?"],["v ist null","Der Zug bewegt sich ja."],["v nimmt ab","Rückwärts fahren heisst nicht, dass er langsamer wird."]],h:"Rechne Δs = s₂ − s₁ aus.",s:"Δs = 20 km − 80 km = −60 km. Damit ist auch v = Δs/Δt <b>negativ</b>. Das Minus zeigt die Richtung an, nicht ein Bremsen."},
  {q:"Was bedeutet der Term v·Δt in s₂ = s₁ + v·Δt?",a:[["Die in der Zeit Δt zurückgelegte Strecke"],["Den Ort am Schluss","Der Ort am Schluss ist s₂. Da gehört der Startort noch dazu."],["Die Zunahme der Geschwindigkeit","v bleibt hier konstant."],["Den Startort","Der Startort ist s₁."]],h:"Welche Einheit hat (m/s) · s?",s:"v·Δt hat die Einheit m und ist die <b>zurückgelegte Strecke Δs</b>. Zusammen mit dem Startort s₁ ergibt sie den neuen Ort."}
 ]),
 {level:"mittel",gen(){
  const v=misch([1,2,3,4]).slice(0,3),N=["A","B","C"],t=10,s0=[ri(0,1)*5,ri(0,1)*5,ri(0,1)*5];
  const i=v.indexOf(Math.max(...v)),z=N[i];
  return {q:"Das t-s-Diagramm zeigt drei Velofahrer. Wer ist am schnellsten, und wie schnell fährt er?"+diagramm({xm:10,xs:2,ym:50,ys:10,xn:"t in s",yn:"s in m",text:"t-s-Diagramm: "+N.map((n,k)=>n+" von "+s0[k]+" m auf "+(s0[k]+v[k]*t)+" m in 10 s").join(", "),linien:N.map((n,k)=>({p:[[0,s0[k]],[t,s0[k]+v[k]*t]],n:n}))}),
   hint:"Die Steigung der Geraden ist die Geschwindigkeit. Wo die Gerade anfängt, spielt keine Rolle.",
   r:[["Wer?",i,"",0,N.map(n=>n===z?[n]:[n,"Schau auf die Steigung, nicht auf den Startort."])],["Geschwindigkeit",v[i],"m/s"]],
   sol:steps(["<b>Idee:</b> Im t-s-Diagramm ist die Steigung die Geschwindigkeit. Die steilste Gerade gehört zu <b>"+z+"</b>.","<b>Ablesen:</b> "+z+" fährt in 10 s von "+s0[i]+" m auf "+(s0[i]+v[i]*t)+" m, also Δs = "+v[i]*t+" m","<b>Resultat:</b> v = Δs/Δt = "+v[i]*t+" m / 10 s = <b>"+v[i]+"</b> m/s"])};
 }}
];

M.p23b=[
 fragen("leicht",[
  {q:"Im t-s-Diagramm schneiden sich die Geraden von zwei Autos. Was gilt in diesem Punkt?",a:[["Beide sind zur gleichen Zeit am gleichen Ort"],["Beide sind gleich schnell","Gleich schnell wären sie bei gleicher Steigung. Im Schnittpunkt sind die Steigungen verschieden."],["Beide sind gleich weit gefahren","Nur wenn sie am gleichen Ort gestartet sind."],["Beide stehen still","Stillstand wäre eine waagrechte Gerade."]],h:"Was liest du an den beiden Achsen ab?",s:"Der Schnittpunkt hat <b>einen</b> Zeitwert und <b>einen</b> Ort. Beide sind also zur gleichen Zeit am gleichen Ort: der Treffpunkt."},
  {q:"Zwei Geraden im t-s-Diagramm sind parallel und liegen nicht aufeinander. Was heisst das?",a:[["Beide sind gleich schnell und treffen sich nie"],["Beide sind am gleichen Ort","Dann lägen die Geraden aufeinander."],["Der eine holt den anderen langsam ein","Dann würde der Abstand zwischen den Geraden kleiner."],["Beide stehen still","Nur wenn die Geraden waagrecht sind."]],h:"Parallel heisst gleiche Steigung.",s:"Gleiche Steigung bedeutet <b>gleiche Geschwindigkeit</b>. Der Abstand bleibt immer gleich, darum gibt es keinen Treffpunkt."},
  {q:"Zwei Züge fahren mit 80 km/h und 60 km/h aufeinander zu. Wie schnell wird der Abstand kleiner?",a:[["Mit 140 km/h"],["Mit 20 km/h","Die Differenz gilt, wenn beide in dieselbe Richtung fahren."],["Mit 70 km/h","Der Durchschnitt hilft hier nicht: Beide Züge verkleinern die Lücke."],["Mit 80 km/h","Der langsamere Zug fährt der Lücke ja auch entgegen."]],h:"Wie viel fährt jeder in einer Stunde?",s:"In einer Stunde fährt der eine 80 km und der andere 60 km. Die Lücke wird also um 80 + 60 = <b>140 km pro Stunde</b> kleiner."}
 ]),
 {level:"mittel",gen(){
  const [t,a]=pick([[5,4],[5,5],[5,6],[4,5],[6,5]]),b=pick([1,2,3]),s=a*t,e=s+b*t,ym=60;
  return {q:"A und B fahren aufeinander zu. Lies den Treffpunkt aus dem t-s-Diagramm ab: Wann und wo treffen sie sich?"+diagramm({xm:10,xs:1,ym:ym,ys:5,xn:"t in s",yn:"s in m",text:"t-s-Diagramm: A startet bei 0 m, B bei "+e+" m, die Geraden schneiden sich bei "+t+" s und "+s+" m",linien:[{p:[[0,0],[Math.min(10,ym/a),Math.min(10*a,ym)]],n:"A",am:[1.6,a*1.6],dx:-6,dy:-4},{p:[[0,e],[Math.min(10,e/b),Math.max(0,e-10*b)]],n:"B",am:[1.6,e-b*1.6],dx:4,dy:-10}]}),
   hint:"Der Treffpunkt ist der Schnittpunkt. Geh von dort senkrecht zur t-Achse und waagrecht zur s-Achse. Der Ort darf leicht daneben liegen.",
   r:[["Zeit",t,"s"],["Ort",s,"m",0,null,0.06]],
   sol:steps(["<b>Schnittpunkt suchen:</b> Dort haben beide zur gleichen Zeit den gleichen Ort.","<b>Zeit:</b> senkrecht nach unten ablesen, t = <b>"+t+"</b> s","<b>Ort:</b> waagrecht nach links ablesen, s = <b>"+s+"</b> m","<b>Kontrolle:</b> A fährt "+a+" m/s, also "+a+" · "+t+" = "+s+" m"])};
 }}
];

M.p24=[
 fragen("mittel",[
  {q:"Du fährst die erste Hälfte der <b>Strecke</b> mit 20 km/h und die zweite Hälfte mit 60 km/h. Wie gross ist deine mittlere Geschwindigkeit?",a:[["Kleiner als 40 km/h"],["Genau 40 km/h","Das wäre so bei gleichen Zeiten. Hier sind aber die Strecken gleich."],["Grösser als 40 km/h","Mit welchem Tempo bist du länger unterwegs?"]],h:"Für welche Hälfte brauchst du mehr Zeit?",s:"Für die langsame Hälfte brauchst du dreimal so lang. Darum zählt sie mehr. Beispiel mit 2 · 60 km: 3 h + 1 h = 4 h für 120 km, also <b>30 km/h</b>."},
  {q:"Welche Geschwindigkeit zeigt der Tacho eines Autos an?",a:[["Die momentane Geschwindigkeit"],["Die mittlere Geschwindigkeit","Die mittlere gilt für eine ganze Fahrt. Der Tacho zeigt, was jetzt gerade ist."],["Die Beschleunigung","Der Tacho zeigt km/h, nicht m/s²."]],h:"Was passiert mit der Anzeige, wenn du bremst?",s:"Der Tacho zeigt die Geschwindigkeit in genau diesem Moment: die <b>momentane</b> Geschwindigkeit."},
  {q:"Wie findest du im t-s-Diagramm die momentane Geschwindigkeit bei einer gekrümmten Kurve?",a:[["Steigung der Tangente in diesem Punkt"],["Steigung der Sekante vom Anfang bis zum Ende","Das gibt die mittlere Geschwindigkeit."],["Höhe der Kurve in diesem Punkt","Die Höhe ist der Ort s."],["Fläche unter der Kurve","Die Fläche brauchst du im t-v-Diagramm, und dort gibt sie die Strecke."]],h:"Momentan heisst: nur in einem Punkt.",s:"Die <b>Tangente</b> berührt die Kurve in einem Punkt. Ihre Steigung ist die Geschwindigkeit in diesem Moment. Die Sekante gibt den Mittelwert."}
 ]),
 {level:"mittel",gen(){
  const v1=pick([2,3,4]),t1=5,p=pick([2,3]),v3=pick([1,2,5]),t2=t1+p,T=t2+5,s1=v1*t1,s=s1+v3*(T-t2),ym=50;
  return {q:"Das t-s-Diagramm zeigt den Weg einer Schülerin. a) Wie schnell geht sie im ersten Abschnitt? b) Wie lange steht sie still? c) Wie gross ist ihre mittlere Geschwindigkeit über die ganzen "+T+" s?"+diagramm({xm:13,xs:1,ym:ym,ys:5,xn:"t in s",yn:"s in m",text:"t-s-Diagramm: von 0 auf "+s1+" m bis "+t1+" s, gleicher Ort bis "+t2+" s, dann bis "+s+" m bei "+T+" s",linien:[{p:[[0,0],[t1,s1],[t2,s1],[T,s]]}]}),
   hint:"Steigung = Geschwindigkeit. Waagrecht heisst: Der Ort ändert sich nicht. Bei c) zählt die Pause mit.",
   r:[["a) Geschwindigkeit",v1,"m/s",0,null,0.06],["b) Pause",p,"s"],["c) Mittlere Geschwindigkeit",s/T,"m/s",0,null,0.06]],
   sol:steps(["<b>a)</b> v = Δs/Δt = "+s1+" m / "+t1+" s = <b>"+v1+"</b> m/s","<b>b)</b> Waagrecht von "+t1+" s bis "+t2+" s, also <b>"+p+"</b> s Pause","<b>c)</b> Gesamtstrecke durch Gesamtzeit: v_m = "+s+" m / "+T+" s = <b>"+Z(s/T)+"</b> m/s"])};
 }}
];

M.p3a=[
 fragen("leicht",[
  {q:"Welche Aussage zur Beschleunigung ist richtig?",a:[["Sie gibt an, wie stark sich die Geschwindigkeit pro Sekunde ändert"],["Sie gibt an, wie weit man pro Sekunde kommt","Das ist die Geschwindigkeit."],["Sie ist umso grösser, je schneller man fährt","Ein Zug mit konstant 200 km/h hat a = 0."],["Sie gibt an, wie lange man bis zum Endtempo braucht","Das ist eine Zeit. Einheit von a ist m/s²."]],h:"Denk an a = Δv/Δt.",s:"a = Δv/Δt: Die Beschleunigung sagt, <b>um wie viel m/s sich v pro Sekunde ändert</b>."},
  {q:"Ein Flugzeug fliegt konstant mit 900 km/h geradeaus. Wie gross ist seine Beschleunigung?",a:[["Null"],["Sehr gross, weil es so schnell ist","Schnell ist nicht dasselbe wie beschleunigt. Ändert sich v?"],["250 m/s²","900 km/h sind 250 m/s. Das ist die Geschwindigkeit."],["Das kann man ohne die Zeit nicht sagen","v ist konstant, also ist Δv in jeder Zeitspanne gleich."]],h:"Wie gross ist Δv?",s:"Die Geschwindigkeit ändert sich nicht: Δv = 0, also ist <b>a = 0</b>."},
  {q:"Ein Auto hat a = 3 m/s². Was heisst das?",a:[["Es wird jede Sekunde um 3 m/s schneller"],["Es fährt 3 m pro Sekunde","Das wäre v = 3 m/s."],["Es legt jede Sekunde 3 m mehr zurück als am Anfang","a ändert die Geschwindigkeit, nicht direkt die Strecke."],["Es braucht 3 Sekunden bis zum Endtempo","a ist keine Zeit."]],h:"Lies m/s² als (m/s) pro s.",s:"3 m/s² = 3 (m/s) pro s: <b>Jede Sekunde kommen 3 m/s dazu</b>."}
 ])
];

M.p3b=[
 fragen("leicht",[
  {q:"Im t-v-Diagramm ist die Linie waagrecht bei v = 10 m/s. Was macht das Objekt?",a:[["Es fährt mit konstanter Geschwindigkeit"],["Es steht still","Im t-s-Diagramm wäre das so. Hier zeigt die Höhe aber v = 10 m/s."],["Es beschleunigt","Dann würde die Linie steigen."],["Es bremst","Dann würde die Linie fallen."]],h:"Welche Grösse steht auf der senkrechten Achse?",s:"Auf der senkrechten Achse steht v. Bleibt die Linie auf gleicher Höhe, ist <b>v konstant</b> und a = 0."},
  {q:"Die Linie im t-v-Diagramm fällt, liegt aber noch über der t-Achse. Was macht das Objekt?",a:[["Es fährt vorwärts und wird langsamer"],["Es fährt rückwärts","Rückwärts hiesse v negativ, also eine Linie unter der t-Achse."],["Es rollt einen Berg hinunter","Das Diagramm zeigt das Tempo, nicht die Höhe."],["Es wird schneller","Schneller hiesse steigende Linie."]],h:"Ist v noch positiv? Wird v grösser oder kleiner?",s:"v ist noch positiv, also geht es <b>vorwärts</b>. Weil v kleiner wird, <b>bremst</b> das Objekt."}
 ]),
 {level:"mittel",gen(){
  const v=pick([8,10,12]),t1=pick([2,4]),t2=t1+pick([2,3]),br=v===10?pick([2,5]):pick([2,4]),t3=t2+br,a1=v/t1,a3=-v/br;
  return {q:"Das t-v-Diagramm zeigt eine Velofahrt in drei Abschnitten. a) Wie gross ist die Beschleunigung im ersten Abschnitt? b) Wie gross ist sie im letzten Abschnitt? Achte auf das Vorzeichen."+diagramm({xm:12,xs:1,ym:14,ys:2,xn:"t in s",yn:"v in m/s",text:"t-v-Diagramm: von 0 auf "+v+" m/s bis "+t1+" s, konstant bis "+t2+" s, dann auf 0 bis "+t3+" s",linien:[{p:[[0,0],[t1,v],[t2,v],[t3,0]]}]}),
   hint:"a ist die Steigung: Δv/Δt. Fällt die Linie, ist a negativ.",
   r:[["a) Beschleunigung",a1,"m/s²"],["b) Beschleunigung",a3,"m/s²",1]],
   sol:steps(["<b>a)</b> In "+t1+" s von 0 auf "+v+" m/s: a = "+v+" / "+t1+" = <b>"+Z(a1)+"</b> m/s²","<b>b)</b> Von "+t2+" s bis "+t3+" s fällt v von "+v+" auf 0: a = (0 − "+v+") / "+br+" = <b>"+Z(a3)+"</b> m/s²","<b>Deutung:</b> a ist im letzten Abschnitt negativ, das Velo bremst."])};
 }}
];

M.p3c=[
 fragen("mittel",[
  {q:"Ein Ball hat v₀ = −4 m/s und a = +2 m/s². Was passiert in den ersten 2 Sekunden?",a:[["Er wird langsamer und steht nach 2 s kurz still"],["Er wird rückwärts immer schneller","Dafür müsste a auch negativ sein."],["Er hat nach 2 s die Geschwindigkeit −8 m/s","Rechne nochmals: v = v₀ + a·Δt mit a = +2."],["Er bewegt sich von Anfang an vorwärts","v₀ ist negativ, er startet also rückwärts."]],h:"Setz t = 2 s in v = v₀ + a·Δt ein.",s:"v = −4 + 2·2 = <b>0 m/s</b>. Vorzeichen von v und a sind verschieden, darum wird er zuerst langsamer. Danach fährt er in die andere Richtung."},
  {q:"Zwei Autos beschleunigen beide 5 s lang mit 2 m/s². Auto A startet mit 0 m/s, Auto B mit 10 m/s. Welche Zunahme der Geschwindigkeit haben sie?",a:[["Beide gleich viel, nämlich 10 m/s"],["B mehr, weil es schneller startet","Δv = a·Δt. Kommt v₀ darin vor?"],["A mehr, weil es aus dem Stand kommt","Δv = a·Δt. Kommt v₀ darin vor?"]],h:"Rechne für beide Δv = a·Δt.",s:"Δv = a·Δt = 2·5 = <b>10 m/s</b> für beide. Die Anfangsgeschwindigkeit ändert nur das Endtempo: A hat 10 m/s, B 20 m/s."}
 ])
];

M.p4a=[
 fragen("leicht",[
  {q:"Was gibt die Fläche unter der Linie im t-v-Diagramm an?",a:[["Die zurückgelegte Strecke"],["Die Beschleunigung","Das ist die Steigung."],["Die mittlere Geschwindigkeit","Dafür musst du die Fläche noch durch die Zeit teilen."],["Die Zeit","Die Zeit liest du auf der waagrechten Achse ab."]],h:"Welche Einheit hat (m/s) · s?",s:"Höhe mal Breite ist (m/s) · s = m. Die Fläche ist also die <b>Strecke</b>."},
  {q:"In s = v₀·t + ½·a·t² steht ein ½. Woher kommt es?",a:[["Aus der Dreiecksfläche im t-v-Diagramm"],["Weil man nur die halbe Zeit beschleunigt","Beschleunigt wird die ganze Zeit t."],["Weil a immer halbiert wird","a bleibt gleich. Schau dir die Fläche im Diagramm an."],["Weil v₀ die andere Hälfte ist","v₀·t ist das Rechteck und hat keine Hälfte."]],h:"Wie berechnest du die Fläche eines Dreiecks?",s:"Das Dreieck hat die Breite t und die Höhe a·t. Seine Fläche ist ½ · t · a·t = <b>½·a·t²</b>."}
 ]),
 {level:"mittel",gen(){
  const v0=pick([2,4,6]),dv=pick([4,6,8]),t1=pick([4,5,6]),t2=t1+pick([2,3,4]),v=v0+dv,A=v0*t1,D=dv*t1/2,B=v*(t2-t1);
  return {q:"Wie weit kommt das Fahrzeug in den ganzen "+t2+" s? Lies die Werte aus dem t-v-Diagramm ab."+diagramm({xm:10,xs:1,ym:14,ys:2,xn:"t in s",yn:"v in m/s",text:"t-v-Diagramm: von "+v0+" auf "+v+" m/s bis "+t1+" s, danach konstant bis "+t2+" s",linien:[{p:[[0,v0],[t1,v],[t2,v],[t2,0]]}]}),
   hint:"Teile die Fläche unter der Linie auf: Rechteck und Dreieck bis "+t1+" s, danach nochmals ein Rechteck.",
   r:[["Strecke",A+D+B,"m"]],
   sol:steps(["<b>Rechteck unten bis "+t1+" s:</b> "+v0+" · "+t1+" = "+A+" m","<b>Dreieck darüber:</b> ½ · "+dv+" · "+t1+" = "+Z(D)+" m","<b>Rechteck danach:</b> "+v+" · "+(t2-t1)+" = "+B+" m","<b>Total:</b> s = "+A+" + "+Z(D)+" + "+B+" = <b>"+Z(A+D+B)+"</b> m"])};
 }}
];

M.p4b=[
 fragen("mittel",[
  {q:"Ein Auto beschleunigt aus dem Stand. Wie viel weiter kommt es in der doppelten Zeit?",a:[["4-mal so weit"],["2-mal so weit","Das wäre so bei konstanter Geschwindigkeit. Hier steht t²."],["Gleich weit","Mehr Zeit gibt mehr Weg."],["8-mal so weit","In der Formel steht t², nicht t³."]],h:"Mit v₀ = 0 bleibt s = ½·a·t².",s:"s = ½·a·t². Doppelte Zeit gibt 2² = <b>4-mal</b> so viel Strecke."},
  {q:"Wie sieht das t-s-Diagramm einer gleichmässig beschleunigten Bewegung aus dem Stand aus?",a:[["Eine Kurve, die immer steiler wird"],["Eine steigende Gerade","Eine Gerade hat überall die gleiche Steigung, also konstantes v. Im t-v-Diagramm wäre sie richtig."],["Eine waagrechte Gerade","Das heisst Stillstand."],["Eine Kurve, die immer flacher wird","Flacher heisst langsamer, also Bremsen."]],h:"Die Steigung im t-s-Diagramm ist v. Wie ändert sich v?",s:"v nimmt zu, also wird die Steigung immer grösser. Es entsteht ein <b>Parabelbogen</b>, der immer steiler wird."}
 ])
];

M.p5=[
 fragen("leicht",[
  {q:"Du fährst 60 statt 30 km/h. Was passiert mit dem Bremsweg bei gleicher Bremsverzögerung?",a:[["Er wird 4-mal so lang"],["Er wird 2-mal so lang","So ist es beim Reaktionsweg. Beim Bremsweg steht v₀²."],["Er wird 30 m länger","Es kommt auf das Verhältnis an, nicht auf die Differenz."],["Er bleibt gleich","v₀ steht in der Formel."]],h:"s_B = v₀²/(2·a)",s:"v₀ steht im Quadrat: 2² = 4. Der Bremsweg wird <b>4-mal</b> so lang."},
  {q:"Und was passiert mit dem Reaktionsweg, wenn du doppelt so schnell fährst?",a:[["Er wird 2-mal so lang"],["Er wird 4-mal so lang","Das gilt für den Bremsweg. In s_R = v₀·t_R steht kein Quadrat."],["Er bleibt gleich, weil die Reaktionszeit gleich bleibt","Die Zeit bleibt gleich. Aber wie weit fährst du in dieser Zeit?"]],h:"s_R = v₀·t_R",s:"Während der Reaktionszeit fährst du ungebremst weiter. Doppeltes Tempo gibt in der gleichen Zeit den <b>doppelten</b> Weg."},
  {q:"Auf nasser Strasse halbiert sich die Bremsverzögerung. Welcher Weg wird länger?",a:[["Nur der Bremsweg, er wird 2-mal so lang"],["Reaktionsweg und Bremsweg, beide 2-mal so lang","Kommt a im Reaktionsweg vor?"],["Nur der Bremsweg, er wird 4-mal so lang","a steht ohne Quadrat unter dem Bruch."],["Nur der Reaktionsweg","Beim Reagieren bremst du noch nicht."]],h:"In welcher der beiden Formeln kommt a vor?",s:"Der Reaktionsweg v₀·t_R hängt nicht von a ab. Beim Bremsweg v₀²/(2·a) steht a unten: halbes a gibt den <b>doppelten</b> Bremsweg."}
 ])
];

M.p6=[
 fragen("leicht",[
  {q:"Eine 1-kg-Kugel und eine 5-kg-Kugel fallen gleichzeitig aus gleicher Höhe (ohne Luftwiderstand). Welche ist zuerst unten?",a:[["Beide gleichzeitig"],["Die 5-kg-Kugel","Sie wird stärker angezogen, ist aber auch träger. Was heisst das für a = F/m?"],["Die 1-kg-Kugel","Sie ist weniger träge, wird aber auch schwächer angezogen."],["Das hängt von der Höhe ab","Die Höhe ist ja für beide gleich."]],h:"Kommt die Masse in t = √(2h/g) vor?",s:"a = F_G/m = m·g/m = g. Die Masse kürzt sich weg, also fallen <b>beide gleich</b>."},
  {q:"Ein Stein fällt ohne Luftwiderstand. Was bleibt während des Falls gleich?",a:[["Die Beschleunigung"],["Die Geschwindigkeit","Sie nimmt pro Sekunde um etwa 10 m/s zu."],["Die Strecke pro Sekunde","Er wird schneller, also fällt er jede Sekunde weiter."],["Nichts davon","Eine Grösse ist die ganze Zeit g."]],h:"Was bedeutet g?",s:"Die Beschleunigung ist die ganze Zeit <b>g ≈ 9.81 m/s²</b>. Geschwindigkeit und Strecke pro Sekunde nehmen zu."},
  {q:"Ein Stein fällt aus 4-mal so grosser Höhe. Wie ändert sich die Fallzeit?",a:[["2-mal so lang"],["4-mal so lang","In t = √(2h/g) steht h unter der Wurzel."],["16-mal so lang","Umgekehrt: Aus der Höhe wird die Wurzel gezogen."],["Gleich lang","Nur die Masse spielt keine Rolle, die Höhe schon."]],h:"Was ist √4?",s:"t = √(2h/g). Vierfache Höhe gibt √4 = <b>2-mal</b> so viel Zeit."}
 ])
];

M.p7=[
 fragen("leicht",[
  {q:"Ein Ball fliegt senkrecht nach oben und ist gerade am höchsten Punkt. Was gilt dort (ohne Luftwiderstand)?",a:[["v = 0, und die Beschleunigung ist weiterhin g nach unten"],["v = 0 und a = 0","Mit a = 0 würde der Ball oben schweben bleiben."],["v ist maximal und a = 0","Oben kehrt der Ball um. Wie schnell ist er in diesem Moment?"],["v = g","v und g haben verschiedene Einheiten."]],h:"Was müsste passieren, damit er wieder herunterkommt?",s:"Oben ist der Ball einen Moment lang in Ruhe (v = 0). Die Erde zieht aber immer weiter, darum bleibt <b>a = g nach unten</b>."},
  {q:"Du wirfst einen Ball mit 15 m/s senkrecht hoch und fängst ihn auf gleicher Höhe wieder (ohne Luftwiderstand). Wie schnell ist er beim Fangen?",a:[["15 m/s"],["0 m/s","Null ist er nur ganz oben."],["30 m/s","Er gewinnt beim Fallen nur zurück, was er beim Steigen verloren hat."],["Weniger als 15 m/s","Ohne Luftwiderstand geht nichts verloren."]],h:"Die Bewegung nach unten ist die Bewegung nach oben, rückwärts abgespielt.",s:"Steigen und Fallen sind symmetrisch. Er kommt mit dem gleichen Tempo zurück: <b>15 m/s</b>, nur nach unten."},
  {q:"Du wirfst doppelt so schnell hoch. Wie viel höher fliegt der Ball?",a:[["4-mal so hoch"],["2-mal so hoch","Das gilt für die Flugzeit. Bei der Höhe steht v₀²."],["Gleich hoch","v₀ steht in der Formel."]],h:"h_max = v₀²/(2g)",s:"v₀ steht im Quadrat: 2² = 4, also <b>4-mal</b> so hoch."}
 ]),
 {level:"mittel",gen(){
  const th=pick([1,2,3]),v0=10*th;
  return {q:"Das t-v-Diagramm zeigt einen senkrecht hochgeworfenen Ball (g ≈ 10 m/s²). a) Mit welcher Geschwindigkeit wird er abgeworfen? b) Wann ist er am höchsten Punkt? c) Wie hoch fliegt er?"+diagramm({xm:6,xs:1,y0:-30,ym:30,ys:10,xn:"t in s",yn:"v in m/s",text:"t-v-Diagramm: Gerade von "+v0+" m/s bei 0 s durch null bei "+th+" s bis −"+v0+" m/s bei "+2*th+" s",linien:[{p:[[0,v0],[2*th,-v0]]}]}),
   hint:"Oben ist v = 0: Wo schneidet die Linie die t-Achse? Die Höhe ist die Dreiecksfläche bis zu diesem Punkt.",
   r:[["a) Abwurftempo",v0,"m/s"],["b) Zeit",th,"s"],["c) Höhe",v0*th/2,"m"]],
   sol:steps(["<b>a)</b> Wert bei t = 0 ablesen: v₀ = <b>"+v0+"</b> m/s","<b>b)</b> v = 0 bei t = <b>"+th+"</b> s","<b>c)</b> Dreiecksfläche: h = ½ · "+v0+" · "+th+" = <b>"+v0*th/2+"</b> m","<b>Kontrolle:</b> v₀²/(2g) = "+v0*v0+" / 20 = "+v0*v0/20+" m"])};
 }}
];

M.p8=[
 fragen("leicht",[
  {q:"Aus gleicher Höhe wird Kugel A fallen gelassen, Kugel B gleichzeitig waagrecht weggeschossen (ohne Luftwiderstand, ebener Boden). Welche ist zuerst unten?",a:[["Beide gleichzeitig"],["A, weil sie den kürzeren Weg hat","Der Weg von B ist länger, aber B ist auch schneller unterwegs. Schau nur auf die senkrechte Bewegung."],["B, weil sie schneller ist","Schneller ist sie nur waagrecht."],["Das hängt vom Tempo von B ab","Kommt v_x in t = √(2h/g) vor?"]],h:"Senkrecht machen beide dasselbe.",s:"Senkrecht sind beide im freien Fall aus gleicher Höhe. Die Fallzeit t = √(2h/g) ist für <b>beide gleich</b>."},
  {q:"Was passiert beim horizontalen Wurf mit der waagrechten Geschwindigkeit (ohne Luftwiderstand)?",a:[["Sie bleibt gleich"],["Sie nimmt ab","Welche Kraft würde waagrecht bremsen?"],["Sie nimmt zu","Die Schwerkraft wirkt nur senkrecht."],["Sie ist beim Aufprall null","Dann würde der Stein am Schluss senkrecht fallen."]],h:"Welche Kraft wirkt in waagrechter Richtung?",s:"Waagrecht wirkt keine Kraft. Ohne Kraft ändert sich die Geschwindigkeit nicht: <b>v_x bleibt konstant</b>."},
  {q:"Du wirfst einen Stein aus gleicher Höhe doppelt so schnell waagrecht weg. Was ändert sich?",a:[["Die Weite wird 2-mal so gross, die Flugzeit bleibt gleich"],["Weite und Flugzeit werden 2-mal so gross","Die Flugzeit hängt nur von der Höhe ab."],["Die Weite wird 4-mal so gross","x = v_x·t: Kommt hier ein Quadrat vor?"],["Nur die Flugzeit wird länger","Die Flugzeit hängt nur von der Höhe ab."]],h:"t = √(2h/g) und x = v_x·t",s:"Die Fallzeit hängt nur von h ab und bleibt gleich. Mit x = v_x·t gibt doppeltes v_x die <b>doppelte Weite</b>."}
 ])
];

M.pd1=[
 fragen("leicht",[
  {q:"Ein Bus bremst stark, und du kippst nach vorne. Warum?",a:[["Dein Körper bewegt sich wegen der Trägheit weiter geradeaus"],["Eine Kraft stösst dich nach vorne","Es gibt niemanden, der dich stösst. Der Bus wird unter dir langsamer."],["Der Bus zieht dich nach vorne","Der Bus bremst, er zieht dich eher zurück."],["Deine Masse wird beim Bremsen grösser","Die Masse ändert sich nicht."]],h:"Was will ein Körper in Bewegung tun?",s:"Du warst so schnell wie der Bus. Der Bus wird gebremst, dein Körper behält wegen der <b>Trägheit</b> seine Bewegung bei."},
  {q:"Eine Raumsonde fliegt weit weg von allen Sternen mit abgeschaltetem Triebwerk. Was passiert?",a:[["Sie fliegt mit gleichem Tempo geradeaus weiter"],["Sie wird langsamer und bleibt stehen","Auf der Erde bremst die Reibung. Was bremst im leeren Raum?"],["Sie fliegt eine Kurve","Für eine Kurve braucht es eine Kraft."],["Sie wird immer schneller","Dafür braucht es eine Kraft."]],h:"1. Gesetz von Newton: Wirkt eine Kraft?",s:"Ohne Kraft ändert sich der Bewegungszustand nicht. Sie fliegt <b>gleichförmig geradeaus</b> weiter."},
  {q:"Ein Astronaut hat auf der Erde 80 kg Masse. Was gilt auf dem Mond?",a:[["Gleiche Masse, kleinere Gewichtskraft"],["Kleinere Masse, gleiche Gewichtskraft","Genau umgekehrt: Was hängt von g ab?"],["Beides kleiner","Die Masse hängt nicht vom Ort ab."],["Beides gleich","Auf dem Mond ist g kleiner."]],h:"Welche Grösse hängt von g ab?",s:"Die <b>Masse</b> bleibt überall 80 kg. Die <b>Gewichtskraft</b> F_G = m·g wird kleiner, weil g auf dem Mond nur etwa 1.6 m/s² ist."}
 ])
];

M.pd2=[
 fragen("leicht",[
  {q:"Die Kraft auf einen Wagen wird verdoppelt und seine Masse auch. Was passiert mit der Beschleunigung?",a:[["Sie bleibt gleich"],["Sie wird 2-mal so gross","Du hast die doppelte Masse vergessen."],["Sie wird halb so gross","Du hast die doppelte Kraft vergessen."],["Sie wird 4-mal so gross","a = F/m: Oben und unten kommt je ein Faktor 2 dazu."]],h:"a = F/m",s:"a = 2F/(2m) = F/m. Die beiden Faktoren kürzen sich, a <b>bleibt gleich</b>."},
  {q:"Auf ein fahrendes Auto wirkt eine konstante resultierende Kraft nach vorne. Was macht das Auto?",a:[["Es wird gleichmässig schneller"],["Es fährt mit konstanter Geschwindigkeit","Konstantes Tempo gibt es nur bei F_res = 0."],["Es wird erst schneller und fährt dann konstant","Solange die Kraft bleibt, bleibt auch a."],["Es wird langsamer","Dafür müsste die Kraft nach hinten zeigen."]],h:"Konstantes F heisst konstantes … ?",s:"F = m·a: Konstante Kraft heisst konstante <b>Beschleunigung</b>, nicht konstante Geschwindigkeit."}
 ])
];

M.pd3=[
 fragen("mittel",[
  {q:"Ein Zuggewicht zieht über eine Rolle einen Wagen. Warum rechnet man a = F/(m₁ + m₂) und nicht a = F/m₁?",a:[["Weil auch das Zuggewicht selbst beschleunigt wird"],["Weil der Wagen durch den Faden schwerer wird","Die Masse des Wagens ändert sich nicht."],["Weil die Rolle eine Masse hat","Die Rolle wird hier vernachlässigt."],["Weil zwei Kräfte ziehen","Es zieht nur die Gewichtskraft von m₂."]],h:"Was bewegt sich alles?",s:"Wagen <b>und</b> Zuggewicht hängen am gleichen Faden und werden zusammen schneller. Die Kraft muss die gesamte Masse beschleunigen."},
  {q:"Das Zuggewicht fällt und zieht dabei den Wagen (keine Reibung). Wie gross ist die Fadenkraft?",a:[["Kleiner als die Gewichtskraft des Zuggewichts"],["Gleich gross wie die Gewichtskraft des Zuggewichts","Dann wäre F_res am Zuggewicht null, und es würde nicht schneller."],["Grösser als die Gewichtskraft des Zuggewichts","Dann würde das Zuggewicht nach oben beschleunigt."],["Null","Dann würde der Wagen nicht beschleunigt."]],h:"In welche Richtung wird das Zuggewicht beschleunigt?",s:"Das Zuggewicht wird nach unten schneller. Also muss die Gewichtskraft grösser sein als die Fadenkraft: Ein Teil wird gebraucht, um m₂ selbst zu beschleunigen."},
  {q:"Eine Lokomotive zieht drei gleiche Wagen und beschleunigt (ohne Reibung). Wo ist die Kraft in der Kupplung am grössten?",a:[["Zwischen Lokomotive und erstem Wagen"],["Zwischen dem ersten und zweiten Wagen","Diese Kupplung muss nur zwei Wagen beschleunigen."],["Zwischen dem zweiten und dritten Wagen","Diese Kupplung muss nur einen Wagen beschleunigen."],["Überall gleich","a ist gleich, aber jede Kupplung zieht verschieden viel Masse."]],h:"Wie viel Masse hängt hinter jeder Kupplung?",s:"F = m·a mit gleichem a: Die vorderste Kupplung zieht <b>alle drei</b> Wagen und hat darum die grösste Kraft."}
 ])
];

M.pd4=[
 fragen("leicht",[
  {q:"Ein Lift fährt mit konstanter Geschwindigkeit nach oben. Was gilt für die Seilkraft?",a:[["Sie ist gleich gross wie die Gewichtskraft"],["Sie ist grösser als die Gewichtskraft","Dann würde der Lift nach oben immer schneller."],["Sie ist kleiner als die Gewichtskraft","Dann würde der Lift langsamer."],["Sie ist null","Dann wäre der Lift im freien Fall."]],h:"Wie gross ist a bei konstanter Geschwindigkeit?",s:"Konstante Geschwindigkeit heisst a = 0, also <b>F_res = 0</b>. Seilkraft und Gewichtskraft heben sich auf, auch wenn der Lift fährt."},
  {q:"Ein Lift fährt nach oben und bremst ab. In welche Richtung zeigt die resultierende Kraft?",a:[["Nach unten"],["Nach oben, weil er nach oben fährt","Die Kraft bestimmt die Beschleunigung, nicht die Fahrtrichtung."],["Es gibt keine","Seine Geschwindigkeit ändert sich, also gibt es eine."]],h:"In welche Richtung zeigt die Beschleunigung, wenn er langsamer wird?",s:"Er fährt nach oben und wird langsamer, a zeigt also gegen die Bewegung: <b>nach unten</b>. F_res = m·a zeigt immer in die gleiche Richtung wie a."},
  {q:"Ein Buch liegt still auf dem Tisch. Welche Kräfte wirken auf das Buch?",a:[["Gewichtskraft nach unten und gleich grosse Kraft des Tisches nach oben"],["Keine, es liegt ja still","Ohne Tisch würde es fallen. Die Gewichtskraft ist also da."],["Nur die Gewichtskraft","Dann würde es nach unten beschleunigt."],["Gewichtskraft nach unten und eine kleinere Kraft nach oben","Dann bliebe eine Kraft nach unten übrig."]],h:"a = 0. Was heisst das für F_res?",s:"Das Buch ruht, also ist F_res = 0. Der Tisch drückt mit <b>gleich grosser Kraft</b> nach oben, wie die Erde nach unten zieht."}
 ])
];

window.W4A_MEHR=M;
})();
