/* W4astudy, Design "Neu": Ansichten und Bedienung.
   Wird VOR dem Hauptskript geladen. route() in index.html ruft W4A_NEU.seite(...) auf, solange data-design="neu" gilt.
   Daten und Helfer (allExams, goalsOf, goalDone, esc, toast, FORMELN ...) kommen aus index.html. */
(function(){
"use strict";
const root=document.documentElement;
if(root.dataset.design!=="neu") return;

/* ================= Symbole ================= */
const IC={
  start:'<path d="M4 11.500 12 4l8 7.500"/><path d="M6 10v10h12V10"/><path d="M10 20v-5.500h4V20"/>',
  blatt:'<path d="M6 3h8.500L18 6.500V21H6z"/><path d="m9.300 13.500 2 2 3.700-4.300"/>',
  flagge:'<path d="M6 21V4"/><path d="M6 4.500h11.500L15 8.750 17.500 13H6"/>',
  stift:'<path d="m4 20 1.200-4.700L15.800 4.700a2 2 0 0 1 2.800 0l.700.700a2 2 0 0 1 0 2.800L8.700 18.800z"/><path d="m13.800 6.700 3.500 3.500"/>',
  mehr:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2.100"/><circle cx="12" cy="12" r="2.100"/><circle cx="19" cy="12" r="2.100"/></g>',
  wurzel:'<path d="M3 13.500h2.800L9.200 19 13 5h8"/><path d="m14.500 11 4.500 6m0-6-4.500 6"/>',
  spiel:'<path d="M7.500 7.500h9a4.500 4.500 0 0 1 4.400 5.300l-.600 3.300a2.300 2.300 0 0 1-4.200.900L15 15H9l-1.100 2a2.300 2.300 0 0 1-4.200-.900l-.600-3.300a4.500 4.500 0 0 1 4.400-5.300z"/><path d="M8.300 10v2.800M6.900 11.400h2.800M15 10.500v.100M17 12.400v.100"/>',
  glocke:'<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15z"/><path d="M10 21h4"/>',
  info:'<circle cx="12" cy="12" r="8.800"/><path d="M12 11.200v5M12 7.700v.100"/>',
  note:'<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>',
  sonne:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
  mond:'<path d="M20 14.300A8.300 8.300 0 0 1 9.700 4a8.300 8.300 0 1 0 10.300 10.300z"/>',
  palette:'<path d="M12 3.200a8.800 8.800 0 1 0 0 17.600c1.500 0 2-1.100 1.500-2.300-.600-1.500.300-2.700 1.900-2.700h2.400a3 3 0 0 0 3-3c0-5.300-3.900-9.600-8.800-9.600z"/><path d="M7.500 12v.100M9.500 8v.100M14.500 8v.100"/>',
  flamme:'<path d="M12 3c.800 3.600 5.600 5.400 5.600 10.700a5.600 5.600 0 0 1-11.200 0c0-2.100.900-3.700 2.200-4.700.200 1.500.900 2.300 1.900 2.600C10.100 8.600 10.300 5.400 12 3z"/>',
  zurueck:'<path d="m14.500 5-7 7 7 7"/>', weiter:'<path d="m9.500 5 7 7-7 7"/>',
  haken:'<path d="m5 12.500 4.700 4.700L19 7.500"/>', zu:'<path d="m6 6 12 12M18 6 6 18"/>',
  play:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', pause:'<path d="M8.500 6v12M15.500 6v12" stroke-width="3.500"/>',
  neu:'<path d="M4.500 11a7.700 7.700 0 0 1 13.700-3.600L20 9.500"/><path d="M20 4.500v5h-5"/><path d="M19.500 13a7.700 7.700 0 0 1-13.700 3.600L4 14.500"/><path d="M4 19.500v-5h5"/>',
  leiste:'<rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><path d="M9.500 4.500v15"/>'
};
function ic(n,k){ return '<svg class="ic'+(k?" "+k:"")+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+IC[n]+'</svg>'; }

/* ================= Helfer ================= */
const MON=["Jan","Feb","März","Apr","Mai","Juni","Juli","Aug","Sept","Okt","Nov","Dez"];
const WT=["Mo","Di","Mi","Do","Fr","Sa","So"];
const FAECHER=["physik","finanz","wirtschaft","chemie","deutsch","englisch"];
function fach(x){ /* Prüfung oder Fachname -> Farbschlüssel */
  const id=x&&x.id?String(x.id):"", name=String(x&&x.subject!==undefined?x.subject:x||"").toLowerCase();
  const t=FAECHER.find(f=>f===id)||FAECHER.find(f=>name.startsWith(f.slice(0,6)));
  if(t) return t;
  if(/^(w&r|w\+r|wr\b|recht)/.test(name)) return "wirtschaft";
  let h=0; for(const c of name) h=(h*31+c.charCodeAt(0))>>>0;
  return "x"+(h%4);
}
function setzeFach(x){ if(x) root.dataset.fach=fach(x); else delete root.dataset.fach; }
const KURZ={"wirtschaft und recht":"W&R",mathematik:"Mathe",geschichte:"Gesch.","französisch":"Franz.",geografie:"Geo",geographie:"Geo",informatik:"Info",italienisch:"Ital.",spanisch:"Span."};
function kurz(s){ const k=KURZ[s.toLowerCase()]; return k||(s.length>8?s.slice(0,7)+".":s); }
function tag(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()); }
function ausText(s){ const p=String(s).split("-").map(Number); return new Date(p[0],p[1]-1,p[2]); }
function alsText(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function tageBis(s){ return Math.round((ausText(s)-tag(new Date()))/86400000); }
/* gleiche Zählung wie der Countdown: ganze Tage, bis der Prüfungstag beginnt */
function rest(s){ const n=tageBis(s); return n<0?"vorbei":n===0?"heute":n===1?"morgen":n===2?"noch 1 Tag":"noch "+(n-1)+" Tage"; }
function langesDatum(s,jahr){ return ausText(s).toLocaleDateString("de-CH",Object.assign({weekday:"long",day:"numeric",month:"long"},jahr?{year:"numeric"}:{})); }
function zerlege(t){ const m=/^(D?\d+(?:\.\d+)?)\s+[—–-]\s+([\s\S]+)$/.exec(t); return m?{nr:m[1],titel:m[2]}:{nr:"",titel:t}; }
function liste(a){ try{ return new Intl.ListFormat("de").format(a); }catch(e){ return a.join(", "); } }
function hausaufgaben(){ try{ return (JSON.parse(localStorage.getItem("w4a_homework"))||[]).filter(h=>h&&!h.done&&/^\d{4}-\d\d-\d\d$/.test(h.date||"")); }catch(e){ return []; } }
function dran(goals){ return goals.find(g=>!goalDone(g.id)); }
function zurueck(ziel,text){ return '<a class="backlink" href="'+ziel+'">'+ic("zurueck")+esc(text)+'</a>'; }
function blatt(datum,ha){ const d=ausText(datum); return '<span class="blatt'+(ha?" ha":"")+'"><b>'+d.getDate()+'</b><span>'+MON[d.getMonth()]+'</span></span>'; }
function stand(goals){
  const n=goals.filter(g=>goalDone(g.id)).length, d=dran(goals);
  return '<div class="stand" aria-hidden="true">'+goals.map(g=>'<i'+(goalDone(g.id)?' class="ja"':g===d?' class="dran"':'')+'></i>').join("")+'</div>'+
    '<p class="stand-text">'+n+' von '+goals.length+(goals.length===1?' Lernziel':' Lernzielen')+' verstanden</p>';
}
/* Formelzeichen im Text: v_A, F_res, h_max -> tiefgestellt (nur im Text, nie in Tags) */
function satz(html){ return String(html).split(/(<[^>]*>)/).map(t=>t[0]==="<"?t:t.replace(/([A-Za-zΔ])_([A-Za-zÄÖÜäöü]+\d*)/g,"$1<sub>$2</sub>")).join(""); }
/* Hauptknopf: immer genau der nächste sinnvolle Schritt */
function weiterKnopf(e){
  const goals=goalsOf(e.id), d=dran(goals), aufgaben=goals.some(g=>(g.tasks||[]).length);
  const probe='<a class="btn '+(d||!goals.length?"btn-hell":"btn-jetzt")+'" href="#probe/'+esc(e.id)+'">Probeprüfung</a>';
  if(!goals.length) return '<a class="btn btn-jetzt" href="#vorschlagen/'+esc(e.id)+'">Lernziele vorschlagen</a>';
  return (d?'<a class="btn btn-jetzt" href="#lernziel/'+esc(e.id)+'/'+esc(d.id)+'">'+(goals.some(g=>goalDone(g.id))?"Weiterlernen":"Jetzt anfangen")+'</a>':"")+(aufgaben?probe:"");
}

/* ================= Start ================= */
function kalender(exams,ha){
  const heute=tag(new Date()), wt=(heute.getDay()+6)%7, start=new Date(heute.getFullYear(),heute.getMonth(),heute.getDate()-wt);
  let letzter=heute; exams.concat(ha).forEach(x=>{ const d=ausText(x.date); if(d>letzter) letzter=d; });
  const wochen=Math.max(4,Math.min(10,Math.ceil((Math.round((letzter-start)/86400000)+1)/7)));
  let h='<div class="kalender"><h2 class="sr">Kalender</h2><div class="kal-kopf" aria-hidden="true">'+WT.map((w,i)=>'<span'+(i===wt?' class="heute"':'')+'>'+w+'</span>').join("")+'</div><ol class="kal">';
  for(let i=0;i<wochen*7;i++){
    const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i), key=alsText(d), istHeute=i===wt, alt=i<wt;
    const p=exams.filter(e=>e.date===key), a=ha.filter(x=>x.date===key);
    const nr='<span class="tag">'+d.getDate()+(d.getDate()===1||i===0?'. <small>'+MON[d.getMonth()]+'</small>':'')+'</span>';
    const kl=[istHeute?"heute":"",alt?"vorbei":"",i%7>4?"we":""].filter(Boolean).join(" ");
    if(p.length||a.length){
      const felder=p.map(e=>'<a data-fach="'+fach(e)+'" href="#pruefung/'+esc(e.id)+'">'+nr+'<span class="unten"><span class="kurz">'+esc(kurz(e.subject))+'</span><span class="lang">'+esc(e.subject)+'</span></span><span class="sr">, Prüfung am '+langesDatum(e.date)+'</span></a>')
        .concat(p.length?[]:a.slice(0,1).map(x=>'<a class="ha" data-fach="'+fach(x)+'" href="#hausaufgaben">'+nr+'<span class="unten"><span class="kurz">HA</span><span class="lang">'+(x.subject.length>9?"HA "+esc(kurz(x.subject)):"HA "+esc(x.subject))+'</span></span><span class="sr">, Hausaufgabe '+esc(x.subject)+' bis '+langesDatum(x.date)+'</span></a>'));
      h+='<li class="'+kl+'"><div class="feld">'+felder.slice(0,2).join("")+'</div></li>';
    }else h+='<li class="'+kl+'"'+(istHeute?' aria-label="Heute, '+langesDatum(key)+'"':' aria-hidden="true"')+'>'+nr+(istHeute?'<span class="unten">heute</span>':'')+'</li>';
  }
  return h+'</ol></div>';
}
function agenda(kommend,ha){
  const alle=kommend.map(e=>({d:e.date,e})).concat(ha.map(h=>({d:h.date,h}))).sort((a,b)=>a.d.localeCompare(b.d));
  if(!alle.length) return '<section class="agenda"><h2>Was ansteht</h2><p>Gerade nichts. Neue Prüfungen erscheinen hier.</p></section>';
  return '<section class="agenda"><h2>Was ansteht</h2><ul class="zeilen">'+alle.map(x=>x.e?
    '<li><a class="zeile" data-fach="'+fach(x.e)+'" href="#pruefung/'+esc(x.e.id)+'">'+blatt(x.d)+'<span class="z-text"><span class="z-titel">'+esc(x.e.subject)+'</span><span class="z-info">'+(x.e.theme?esc(x.e.theme):"Thema noch offen")+'</span></span>'+ic("weiter")+'</a></li>':
    '<li><a class="zeile" data-fach="'+fach(x.h)+'" href="#hausaufgaben">'+blatt(x.d,true)+'<span class="z-text"><span class="z-titel">'+'Hausaufgabe '+esc(x.h.subject)+'</span><span class="z-info">'+(tageBis(x.d)<0?"Überfällig: ":"")+esc(x.h.task)+'</span></span>'+ic("weiter")+'</a></li>').join("")+'</ul></section>';
}
function dashboard(){
  setNav("dashboard");
  const exams=allExams(), kommend=exams.filter(e=>tageBis(e.date)>=0), n=kommend[0], ha=hausaufgaben();
  setzeFach(n);
  const wt=(new Date().getDay()+6)%7;
  let satz, info="", knoepfe="";
  if(n){
    const t=tageBis(n.date), name=esc(n.subject);
    satz= t===0?'<span>Heute ist</span> <span>'+name+'</span>' : t===1?'<span>Morgen ist</span> <span>'+name+'</span>' :
      '<span>Noch '+(t-1)+(t===2?' Tag':' Tage')+'</span> <span class="uhr" aria-hidden="true" data-deadline="'+deadlineOf(n.date).getTime()+'">'+uhr(n.date)+'</span> <span>bis '+name+'</span>';
    info='<p class="held-info"><b>'+langesDatum(n.date)+'</b>'+(n.theme?esc(n.theme):"Thema noch offen")+'</p>';
    knoepfe='<div class="knoepfe">'+weiterKnopf(n)+'</div>';
  }else{
    satz='<span>Alles</span> <span>geschafft</span>'; info='<p class="held-info">Im Moment steht keine Prüfung an.</p>';
    knoepfe='<div class="knoepfe"><a class="btn btn-jetzt" href="#spiel">Eine Runde Pausenflitzer</a></div>';
  }
  let erstesMal=false; try{ erstesMal=!sessionStorage.getItem("w4a_affe"); sessionStorage.setItem("w4a_affe","1"); }catch(e){}
  app.innerHTML='<section class="held voll"><div class="innen zwei"><div class="held-text"><h1>'+satz+'</h1>'+info+knoepfe+'</div>'+
      '<div class="buehne" aria-hidden="true"><div class="affe'+(wt>4?" links":"")+(erstesMal?" neu-da":"")+'" style="--spalte:'+wt+'"><img src="affe.webp?v=1" alt="" width="680" height="536"></div></div></div></section>'+
    '<div class="plan voll"><div class="innen zwei">'+kalender(exams,ha)+'<div class="spalte">'+planHTML()+agenda(kommend,ha.sort((a,b)=>a.date.localeCompare(b.date)))+'</div></div></div>';
}
function uhr(datum){
  const v=cdValues(deadlineOf(datum));
  return [["h","Std"],["m","Min"],["s","Sek"]].map(p=>'<span data-u="'+p[0]+'" style="display:inline">'+String(v[p[0]]).padStart(2,"0")+'</span> '+p[1]).join(" ");
}

/* ================= Prüfungen ================= */
function pruefungsZeile(e){
  const goals=goalsOf(e.id), n=goals.filter(g=>goalDone(g.id)).length, vorbei=tageBis(e.date)<0;
  return '<li'+(vorbei?' class="alt"':'')+'><a class="zeile" data-fach="'+fach(e)+'" href="#pruefung/'+esc(e.id)+'">'+blatt(e.date)+
    '<span class="z-text"><span class="z-titel">'+esc(e.subject)+'</span><span class="z-rest">'+rest(e.date)+'</span><span class="z-info">'+(e.theme?esc(e.theme):"Thema noch offen")+
    (goals.length?'<br>'+(n?n+' von '+goals.length+' Lernzielen verstanden':goals.length+' Lernziele mit Aufgaben'):'')+'</span></span>'+ic("weiter")+'</a></li>';
}
function pruefungen(){
  setNav("pruefungen");
  const exams=allExams(), kommend=exams.filter(e=>tageBis(e.date)>=0), alt=exams.filter(e=>tageBis(e.date)<0);
  app.innerHTML='<div class="page-head"><h1>Prüfungen</h1><p class="sub">1. Semester, Schuljahr 2026/27</p></div>'+
    (kommend.length?'<ul class="zeilen">'+kommend.map(pruefungsZeile).join("")+'</ul>':'<p>Im Moment steht keine Prüfung an.</p>')+
    (alt.length?'<section class="section"><h2>Schon geschrieben</h2><ul class="zeilen">'+alt.map(pruefungsZeile).join("")+'</ul></section>':'')+
    '<p class="nachsatz">Fehlt ein Thema oder eine Prüfung? <a href="#vorschlagen">Etwas vorschlagen</a></p>';
}
function zielZeile(e,g,naechstes){
  const z=zerlege(g.title), fertig=goalDone(g.id), min=g.video&&/\((\d+:\d\d)\)/.exec(g.video.title||"");
  return '<li><a class="ziel'+(fertig?" done":g===naechstes?" dran":"")+'" href="#lernziel/'+esc(e.id)+'/'+esc(g.id)+'"><span class="ziel-nr">'+esc(z.nr)+'</span>'+
    '<span><span class="ziel-titel">'+esc(z.titel)+'</span>'+(g.video||(g===naechstes&&!fertig)?'<span class="ziel-info">'+(g===naechstes?'<span class="ziel-dran">Als Nächstes dran</span>':'')+(g.video?'<span class="ziel-film">'+ic("play")+'Video'+(min?', '+min[1]+' Min.':'')+'</span>':'')+'</span>':'')+'</span>'+
    '<span class="punkt">'+ic("haken")+'<span class="sr">'+(fertig?"verstanden":"noch offen")+'</span></span></a></li>';
}
/* Die Physik-Lernziele tragen die Kapitelnummer aus dem Skript; D steht für das Skript Dynamik. */
function zielGruppen(e,stufe){
  const goals=goalsOf(e.id), d=dran(goals), H="h"+stufe;
  const teile= e.id==="physik" ? [["Kinematik",goals.filter(g=>/^\d/.test(g.title))],["Dynamik",goals.filter(g=>/^D\d/.test(g.title))],["Weitere",goals.filter(g=>!/^D?\d/.test(g.title))]] : [["Lernziele",goals]];
  return teile.filter(t=>t[1].length).map(t=>'<section class="gruppe" data-fach="'+fach(e)+'"><'+H+'>'+t[0]+'</'+H+'><ul class="ziele">'+t[1].map(g=>zielZeile(e,g,d)).join("")+'</ul></section>').join("");
}
function infosHTML(infos){
  return infos.map(n=>{
    const teile=String(n.text||"").split(/\n\s*\n/);
    return '<div class="infos"><h3>'+esc(n.date)+'</h3><dl>'+teile.map(t=>{
      const m=/^([^:\n]{3,28}):\s+([\s\S]+)$/.exec(t);
      return m?'<div><dt>'+esc(m[1])+'</dt><dd>'+esc(m[2]).replace(/\n/g,"<br>")+'</dd></div>':'<div><dd>'+esc(t).replace(/\n/g,"<br>")+'</dd></div>';
    }).join("")+'</dl></div>';
  }).join("");
}
function pruefung(id){
  const e=examById(id);
  if(!e){ app.innerHTML='<div class="page-head"><h1>Diese Prüfung gibt es nicht</h1><p class="sub"><a href="#pruefungen">Alle Prüfungen ansehen</a></p></div>'; return; }
  setNav("pruefungen"); setzeFach(e);
  const goals=goalsOf(e.id), infos=((window.__EXAM_INFOS&&window.__EXAM_INFOS[e.id])||[]).concat(S.infos[e.id]||[]);
  app.innerHTML='<header class="kopf">'+zurueck("#pruefungen","Alle Prüfungen")+
      '<div><h1 class="gross">'+esc(e.subject)+'</h1><p class="kopf-info"><b>'+langesDatum(e.date,true)+', '+rest(e.date)+'</b>'+(e.theme?esc(e.theme):"Thema noch offen")+'</p>'+
      (goals.length?stand(goals)+'<div class="knoepfe">'+weiterKnopf(e)+'</div>':'<div class="luft"></div>')+'</div></header>'+
    (goals.length?zielGruppen(e,2):'<section class="section"><div class="leer"><h2>Noch keine Lernziele</h2><p>Weisst du schon, was drankommt? Schick es ein. Nach einer kurzen Kontrolle erscheint es hier für alle.</p><a class="btn btn-primary" href="#vorschlagen/'+esc(e.id)+'">Lernziele vorschlagen</a></div></section>')+
    (infos.length?'<section class="section"><h2>Infos zur Prüfung</h2>'+infosHTML(infos)+'</section>':'')+
    (goals.length?'<p class="nachsatz">Fehlt etwas? <a href="#vorschlagen/'+esc(e.id)+'">Etwas hinzufügen oder vorschlagen</a></p>':'');
}

/* ================= Lernziele ================= */
function lernziele(){
  setNav("lernziele");
  const exams=allExams(), mit=exams.filter(e=>goalsOf(e.id).length), ohne=exams.filter(e=>!goalsOf(e.id).length&&tageBis(e.date)>=0);
  app.innerHTML='<div class="page-head"><h1>Lernziele</h1><p class="sub">Zu jedem Lernziel gibt es eine Erklärung, Aufgaben mit immer neuen Zahlen und den ganzen Lösungsweg.</p></div>'+
    mit.map(e=>{ const g=goalsOf(e.id), n=g.filter(x=>goalDone(x.id)).length;
      return '<section class="section" data-fach="'+fach(e)+'"><h2>'+esc(e.subject)+'</h2><p class="sub">'+n+' von '+g.length+' verstanden, Prüfung am '+langesDatum(e.date)+'</p>'+zielGruppen(e,3)+'</section>'; }).join("")+
    (ohne.length?'<p class="nachsatz">Für '+esc(liste(ohne.map(e=>e.subject)))+' gibt es noch keine Lernziele. <a href="#vorschlagen">Lernziele vorschlagen</a></p>':'');
}
let ST=null;
function aufgabe(t,i,offen){
  const s=ST.state[i], lvl=t.level||"mittel", n={leicht:1,mittel:2,schwer:3}[lvl]||2;
  const q=satz(t.gen?s.q:esc(t.q)), tipp=satz(t.gen?s.hint:esc(t.hint||"")), sol=satz(t.gen?s.sol:(t.solution||""));
  return '<article class="task-card" data-ti="'+i+'"><div class="task-kopf"><h3>Aufgabe '+(i+1)+'</h3><span class="task-lvl"><span class="stufe s'+n+'" aria-hidden="true"><i></i><i></i><i></i></span>'+esc(lvl)+'</span>'+(t.gen&&!offen?'<button type="button" class="neu-knopf" data-akt="neu">'+ic("neu")+(t.frage?'Andere Frage':'Neue Zahlen')+'</button>':'')+'</div>'+
    '<div class="task-q">'+q+'</div>'+
    (offen?'':resHTML(t.gen?s:null)+'<div class="knoepfe">'+(sol?'<button type="button" class="btn btn-primary btn-sm" data-akt="sol" aria-expanded="false">Lösung anzeigen</button>':'')+
      (tipp?'<button type="button" class="btn btn-ghost btn-sm" data-akt="tipp" aria-expanded="false">Tipp</button>':'')+'</div>'+
      (tipp?'<div class="hint-box">'+tipp+'</div>':''))+
    (sol?'<div class="solution-box'+(offen?' open':'')+'">'+sol+'</div>':'')+'</article>';
}
function lernziel(examId,goalId,tab){
  const e=examById(examId), goals=e?goalsOf(e.id):[], i=goals.findIndex(g=>g.id===goalId), g=goals[i];
  if(!g){ app.innerHTML='<div class="page-head"><h1>Dieses Lernziel gibt es nicht</h1><p class="sub"><a href="#lernziele">Alle Lernziele ansehen</a></p></div>'; return; }
  setNav("lernziele"); setzeFach(e);
  const z=zerlege(g.title), tasks=g.tasks||[], vor=goals[i-1], nach=goals[i+1];
  ST={tasks:tasks,state:tasks.map(t=>t.gen?t.gen():null)};
  const reiter=[["erklaerung","Erklärung"],["aufgaben","Aufgaben"],["loesungen","Lösungen"]];
  app.innerHTML='<header class="kopf">'+zurueck("#pruefung/"+esc(e.id),e.subject)+
      '<div><h1>'+esc(z.titel)+'</h1><p class="ziel-meta">'+(z.nr?(/^D/.test(z.nr)?'Dynamik ':'Kinematik ')+esc(z.nr.replace(/^D/,""))+', ':'')+'Lernziel '+(i+1)+' von '+goals.length+'</p>'+
      '<div class="goal-tabs" role="tablist" aria-label="Teile des Lernziels">'+reiter.map((r,k)=>'<button type="button" class="goal-tab'+(k?'':' active')+'" role="tab" id="r-'+r[0]+'" aria-controls="tab-'+r[0]+'" aria-selected="'+(k?'false':'true')+'"'+(k?' tabindex="-1"':'')+' data-tab="'+r[0]+'">'+r[1]+'</button>').join("")+'</div></div></header>'+
    '<div class="panel" id="tab-erklaerung" role="tabpanel" aria-labelledby="r-erklaerung">'+videoHTML(g.video)+satz(g.explanation)+'</div>'+
    '<div class="panel hidden" id="tab-aufgaben" role="tabpanel" aria-labelledby="r-aufgaben"><h2 class="sr">Aufgaben</h2><p class="sub">Rechne zuerst selbst. Mit «Neue Zahlen» kommt dieselbe Aufgabe mit anderen Werten.</p>'+
      (tasks.length?tasks.map((t,k)=>aufgabe(t,k,false)).join(""):'<p>Zu diesem Lernziel gibt es noch keine Aufgaben.</p>')+'</div>'+
    '<div class="panel hidden" id="tab-loesungen" role="tabpanel" aria-labelledby="r-loesungen"><h2 class="sr">Lösungen</h2><p class="sub">Der ganze Rechenweg, Schritt für Schritt. An der Prüfung muss er auch sichtbar sein.</p>'+
      (tasks.length?tasks.map((t,k)=>aufgabe(t,k,true)).join(""):'<p>Zu diesem Lernziel gibt es noch keine Lösungen.</p>')+'</div>'+
    '<div class="fertig"><button type="button" class="btn btn-primary'+(goalDone(g.id)?' ist':'')+'" id="markDone" aria-pressed="'+goalDone(g.id)+'">'+ic("haken")+'<span>'+(goalDone(g.id)?'Verstanden':'Als verstanden markieren')+'</span></button>'+
      '<nav class="blaettern" aria-label="Weitere Lernziele">'+
      (vor?'<a class="vor" href="#lernziel/'+esc(e.id)+'/'+esc(vor.id)+'">'+ic("zurueck")+'<span><small>Vorheriges Lernziel</small><b>'+esc(zerlege(vor.title).titel)+'</b></span></a>':'')+
      (nach?'<a href="#lernziel/'+esc(e.id)+'/'+esc(nach.id)+'"><span><small>Nächstes Lernziel</small><b>'+esc(zerlege(nach.title).titel)+'</b></span>'+ic("weiter")+'</a>':'')+'</nav></div>';
  const tabs=[...app.querySelectorAll(".goal-tab")];
  function zeige(b,fokus){
    tabs.forEach(x=>{ const an=x===b; x.classList.toggle("active",an); x.setAttribute("aria-selected",String(an)); x.tabIndex=an?0:-1; document.getElementById("tab-"+x.dataset.tab).classList.toggle("hidden",!an); });
    if(fokus) b.focus();
  }
  tabs.forEach((b,k)=>{ b.onclick=()=>zeige(b); b.onkeydown=ev=>{ const s=ev.key==="ArrowRight"?1:ev.key==="ArrowLeft"?-1:0; if(s){ ev.preventDefault(); zeige(tabs[(k+s+3)%3],true); } }; });
  const start=tabs.find(b=>b.dataset.tab===tab); if(start) zeige(start);
  app.querySelectorAll("#tab-aufgaben [data-akt]").forEach(b=>b.onclick=function(){
    const karte=b.closest(".task-card"), k=+karte.dataset.ti, t=tasks[k];
    if(b.dataset.akt==="neu"){
      const s=ST.state[k]=t.gen();
      app.querySelectorAll('.task-card[data-ti="'+k+'"]').forEach(c=>{
        c.querySelector(".task-q").innerHTML=satz(s.q);
        const rf=c.querySelector("form.res"); if(rf) rf.outerHTML=resHTML(s);
        const h=c.querySelector(".hint-box"), l=c.querySelector(".solution-box"); if(h) h.innerHTML=satz(s.hint); if(l) l.innerHTML=satz(s.sol);
      });
      [["tipp",".hint-box","Tipp"],["sol",".solution-box","Lösung anzeigen"]].forEach(x=>{ const kn=karte.querySelector('[data-akt="'+x[0]+'"]'), k2=karte.querySelector(x[1]); if(k2) k2.classList.remove("open"); if(kn){ kn.textContent=x[2]; kn.setAttribute("aria-expanded","false"); } });
      return toast(t.frage?"Neue Frage.":"Neue Zahlen, neue Runde.");
    }
    const auf=karte.querySelector(b.dataset.akt==="sol"?".solution-box":".hint-box").classList.toggle("open");
    b.setAttribute("aria-expanded",String(auf));
    b.textContent=b.dataset.akt==="sol"?(auf?"Lösung verbergen":"Lösung anzeigen"):(auf?"Tipp verbergen":"Tipp");
  });
  document.getElementById("markDone").onclick=function(){
    const an=!goalDone(g.id); setGoalDone(g.id,an);
    this.classList.toggle("ist",an); this.setAttribute("aria-pressed",String(an)); this.querySelector("span").textContent=an?"Verstanden":"Als verstanden markieren";
    const n=goals.filter(x=>goalDone(x.id)).length;
    toast(an?(n===goals.length?"Alle "+n+" Lernziele verstanden. Stark!":n+" von "+goals.length+" verstanden."):"Markierung entfernt.");
  };
  /* Hintergrundmusik pausiert, solange das Video läuft */
  const vid=app.querySelector(".goal-video video"), mus=document.getElementById("bgMusic");
  if(vid&&mus){ let weiter=false;
    vid.addEventListener("play",()=>{ if(!mus.paused){ mus.pause(); weiter=true; } });
    ["pause","ended"].forEach(n=>vid.addEventListener(n,()=>{ if(weiter){ weiter=false; mus.play().catch(()=>{}); } }));
  }
}

/* ================= Formelsammlung ================= */
/* "s_B = v₀² / (2·a)" -> tiefgestellte Zeichen und richtiger Bruch */
function tief(s){ return esc(s).replace(/_([A-Za-z]+)/g,"<sub>$1</sub>"); }
function formelSatz(f){
  const m=/^(.*?=\s*)(.+?) \/ (.+)$/.exec(f), wort=/[A-Za-zÄÖÜäöü]{5,}/.test(f.replace(/_[A-Za-z]+/g,""));
  const bild=m?tief(m[1])+'<span class="bruch"><span>'+tief(m[2].replace(/^\((.*)\)$/,"$1"))+'</span><span>'+tief(m[3].replace(/^\((.*)\)$/,"$1"))+'</span></span>':tief(f);
  return '<div class="formel-satz'+(wort?' wort':'')+'">'+(m?'<span class="sr">'+esc(f)+'</span><span aria-hidden="true">'+bild+'</span>':bild)+'</div>';
}
function formeln(){
  setNav("formeln"); root.dataset.fach="physik";
  const teile=Object.entries(FORMELN);
  app.innerHTML='<header class="kopf"><div class="page-head"><h1>Formelsammlung</h1><p class="kopf-info">Alle Physikformeln für die Prüfung vom 6. Januar 2027</p>'+
      '<div class="sprung">'+teile.map(t=>'<button type="button" data-zu="f-'+t[0]+'">'+esc(t[1].name.replace(/ \(.*/,""))+'</button>').join("")+'<button type="button" data-zu="f-ablauf">Rechenweg</button></div></div></header>'+
    '<div class="regel"><b>An der Prüfung</b>Erlaubt ist eine handgeschriebene Formelsammlung mit Formeln, Zeichnungen und wenig Begleittext. Keine Aufgaben und keine Umformungen. Übe also, mit dieser Sammlung zu rechnen.</div>'+
    teile.map(t=>'<section class="gruppe" id="f-'+t[0]+'"><h2>'+esc(t[1].name)+'</h2><ul class="formeln">'+t[1].items.map(x=>'<li class="formel"><div>'+formelSatz(x.f)+'</div><h3>'+esc(x.d)+'</h3><p>'+tief(x.s)+(x.n?'<br><span class="tipp">'+tief(x.n)+'</span>':'')+'</p></li>').join("")+'</ul></section>').join("")+
    '<section class="gruppe" id="f-ablauf"><h2>So rechnest du an der Prüfung</h2><ol class="ablauf"><li><span>Formel algebraisch aufschreiben, so wie sie in deiner Sammlung steht.</span></li><li><span>Formel nach der gesuchten Grösse umlösen.</span></li><li><span>Werte einsetzen. Geschwindigkeiten vorher in m/s umrechnen (km/h ÷ 3.6).</span></li><li><span>Ausrechnen, Einheiten kontrollieren und das Resultat mit Einheit angeben.</span></li></ol>'+
    '<p class="nachsatz">Ohne sichtbaren Lösungsweg gibt es keine Teilpunkte. Lerne die Konzepte, nicht die Aufgaben auswendig.</p></section>';
  app.querySelectorAll("[data-zu]").forEach(b=>b.onclick=()=>document.getElementById(b.dataset.zu).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"}));
}

/* ================= Über, Benachrichtigungen, Vorschlagen ================= */
function ueber(){
  setNav("ueber");
  app.innerHTML='<div class="page-head"><h1>Über W4astudy</h1></div><div class="lesen">'+
    '<p>Hier stehen alle Prüfungen des 1. Semesters (Schuljahr 2026/27) an einem Ort, mit Countdown, Lernzielen, Erklärungen und Übungsaufgaben.</p>'+
    '<h2>So funktioniert es</h2><p>Die Startseite zeigt die nächste Prüfung. Jede Prüfung hat ihre eigene Seite mit Lernzielen, und zu jedem Lernziel gibt es eine Erklärung, Aufgaben und den Lösungsweg. Die Lösung siehst du erst, wenn du sie öffnest.</p>'+
    '<h2>Farben</h2><p>Jedes Fach hat seine eigene Farbe. Gelb zeigt immer, was gerade dran ist.</p>'+
    '<h2>Mitmachen</h2><p>Fehlt etwas? <a href="#vorschlagen">Schlag Lernziele, Infos vom Lehrer oder Prüfungsthemen vor.</a> Alles wird persönlich geprüft, bevor es für alle erscheint.</p>'+
    '<h2>Musik</h2><p>Die Stücke sind von '+[["holiznacc0/","HoliznaCC0"],["John_Bartmann/","John Bartmann"],["Komiku/","Komiku"],["Loyalty_Freak_Music/","Loyalty Freak Music"]].map(m=>'<a href="https://freemusicarchive.org/music/'+m[0]+'" target="_blank" rel="noopener">'+m[1]+'</a>').join(", ").replace(/, (?=[^,]*$)/," und ")+'. Sie haben ihre Musik für alle freigegeben. Danke!</p>'+
    '<h2>Datenschutz</h2><p>E-Mail-Adressen und Handynummern werden nur für die freiwilligen Benachrichtigungen verwendet, nie öffentlich gezeigt und nicht weitergegeben. Zum Abmelden genügt eine kurze E-Mail.</p>'+
    '<h2>Kontakt</h2><p>Fragen, Wünsche oder ein Fehler? Schreib an <a href="mailto:'+OWNER_EMAIL+'">'+OWNER_EMAIL+'</a>.</p></div>';
}
function putzen(){ /* gemeinsame Formularseiten: Pfeil und Emojis der alten Designs ersetzen */
  app.querySelectorAll(".backlink").forEach(a=>{ if(/^←/.test(a.textContent)) a.innerHTML=ic("zurueck")+esc(a.textContent.replace(/^←\s*/,"")); });
  app.querySelectorAll("option").forEach(o=>{ o.textContent=o.textContent.replace(/^[^\p{L}\p{N}]+/u,"").replace(" — ",", "); });
}
function benachrichtigungen(){ viewBenachrichtigungen(); putzen(); }
function vorschlagen(id){ viewVorschlagen(id); if(id&&examById(id)) setzeFach(examById(id)); putzen(); }

/* ================= Seitenwahl ================= */
const SEITEN={dashboard,pruefungen,pruefung,lernziele,lernziel,formeln,ueber,benachrichtigungen,vorschlagen};
let gezeichnet="";
function seite(p){
  gezeichnet=alsText(new Date());
  setzeFach(null);
  if(SEITEN[p[0]]) return SEITEN[p[0]](p[1],p[2],p[3]);
  if(p[0]==="hausaufgaben"||p[0]==="spiel"||p[0]==="kugelflug"||(p[0]==="probe"&&examById(p[1]))) return; /* zeichnet extras.js oder spiel.js */
  return dashboard();
}
/* offener Tab über Mitternacht: Tage und Kalender neu zeichnen */
function tagGewechselt(){ if(!document.hidden&&gezeichnet&&gezeichnet!==alsText(new Date())&&/^#?(dashboard|pruefung|$)/.test(location.hash)) route(); }
document.addEventListener("visibilitychange",tagGewechselt);
setInterval(tagGewechselt,60000);

/* ================= Menü, Reiterleiste, Mehr ================= */
const NAV=[["dashboard","Start","start"],["pruefungen","Prüfungen","blatt"],["lernziele","Lernziele","flagge"],["hausaufgaben","Hausaufgaben","stift"],
  ["formeln","Formelsammlung","wurzel"],["spiel","Spiel","spiel"],["benachrichtigungen","Benachrichtigungen","glocke"],["ueber","Über W4astudy","info"]];
function navDanach(name){ const m=document.getElementById("mehrBtn"); if(m) m.classList.toggle("active",NAV.slice(4).some(n=>n[0]===name)); }
function farbeDanach(){
  const t=root.dataset.theme||"light", m=document.querySelector('meta[name="theme-color"]');
  document.querySelectorAll("#mehr [data-farbe]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.farbe===t)));
  if(m) m.content={light:"#FFFFFF",dark:"#121A2B",bunt:"#FFF1F8"}[t]||"#FFFFFF";
}
document.addEventListener("DOMContentLoaded",function(){
  const nav=document.getElementById("mainnav"), tools=document.querySelector(".top-tools"), mus=document.getElementById("musicBtn"), musik=document.querySelectorAll(".music-dock,.musik-zeile");
  app.removeAttribute("aria-live");
  NAV.forEach(n=>{ const a=nav.querySelector('[data-nav="'+n[0]+'"]'); if(a){ a.innerHTML=ic(n[2])+"<span>"+n[1]+"</span>"; nav.appendChild(a); } });

  const bar=document.createElement("nav"); bar.id="tabbar"; bar.setAttribute("aria-label","Menü");
  bar.innerHTML=NAV.slice(0,4).map(n=>'<a href="#'+n[0]+'" data-nav="'+n[0]+'"><span class="fleck">'+ic(n[2])+'</span>'+n[1]+'</a>').join("")+
    '<button type="button" id="mehrBtn" aria-haspopup="dialog"><span class="fleck">'+ic("mehr")+'</span>Mehr</button>';
  document.body.appendChild(bar);

  const mehr=document.createElement("dialog"); mehr.id="mehr"; mehr.setAttribute("aria-labelledby","mehrTitel");
  mehr.innerHTML='<div class="mehr-kopf"><h2 id="mehrTitel" tabindex="-1" autofocus>Mehr</h2><button type="button" data-zu aria-label="Schliessen">'+ic("zu")+'</button></div>'+
    '<ul class="mehr-links">'+NAV.slice(4).map(n=>'<li><a href="#'+n[0]+'" data-nav="'+n[0]+'">'+ic(n[2])+n[1]+'</a></li>').join("")+'</ul>'+
    '<div class="regler"><span>Farben</span><span class="wahl" role="group" aria-label="Farben">'+[["light","Hell"],["dark","Dunkel"],["bunt","Bunt"]].map(f=>'<button type="button" data-farbe="'+f[0]+'">'+f[1]+'</button>').join("")+'</span></div>'+
    '<div class="regler" id="musikOrt"><span>Musik</span></div>';
  document.body.appendChild(mehr);
  const zu=()=>{ if(mehr.open) mehr.close(); };
  document.getElementById("mehrBtn").onclick=()=>{ if(mehr.showModal) mehr.showModal(); else mehr.setAttribute("open",""); };
  mehr.addEventListener("click",ev=>{ if(ev.target===mehr||ev.target.closest("a,[data-zu]")) zu(); const f=ev.target.closest("[data-farbe]"); if(f&&window.w4aFarbe) window.w4aFarbe(f.dataset.farbe); });

  /* Musik: am Computer in der Seitenleiste, am Handy unter "Mehr", dazu ein Knopf in der Kopfzeile */
  mus.innerHTML=ic("play","aus")+ic("pause","an");
  const schnell=document.createElement("button"); schnell.type="button"; schnell.className="musik-kurz"; schnell.innerHTML=ic("note");
  schnell.onclick=()=>mus.click(); tools.insertBefore(schnell,tools.lastElementChild);
  const ton=()=>["aria-pressed","aria-label","title"].forEach(n=>schnell.setAttribute(n,mus.getAttribute(n)));
  new MutationObserver(ton).observe(mus,{attributes:true}); ton();
  const breit=matchMedia("(min-width:900px)"), platz=()=>{ (breit.matches?tools:document.getElementById("musikOrt")).append(...musik); if(breit.matches) zu(); };
  if(breit.addEventListener) breit.addEventListener("change",platz); platz();

  farbeDanach();
  setNav(root.dataset.seite||"");
  if(/^#?(dashboard)?$/.test(location.hash)) dashboard(); /* Hausaufgaben stehen erst nach extras.js bereit */
  window.addEventListener("hashchange",()=>{ zu(); const h=app.querySelector("h1"); if(h){ h.tabIndex=-1; h.focus({preventScroll:true}); } });
});

window.W4A_NEU={seite,ic,fach,setzeFach,blatt,zurueck,navDanach,farbeDanach,langesDatum,satz,rest};
})();
