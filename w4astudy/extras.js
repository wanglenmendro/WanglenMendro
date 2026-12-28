/* Im Design "Neu" stehen Symbole aus neu.js statt Emojis */
const W4N=window.W4A_NEU||null, emo=t=>W4N?"":t;

/* Dunkelmodus und Probeprüfung */
(function(){
  const root=document.documentElement;
  const btn=document.createElement("button");
  btn.className="theme-btn"; btn.type="button";
  const modes=["light","dark","bunt"], look={light:["☀️","Hell"],dark:["🌙","Dunkel"],bunt:["🌈","Bunt"]};
  function paint(){ const m=look[root.dataset.theme]||look.light; if(W4N) btn.innerHTML=W4N.ic({light:"sonne",dark:"mond",bunt:"palette"}[root.dataset.theme]||"sonne"); else btn.textContent=m[0]; btn.title="Modus: "+m[1]+" (tippen zum Wechseln)"; btn.setAttribute("aria-label",btn.title); }
  window.w4aFarbe=function(t){
    root.dataset.theme=t;
    try{ localStorage.setItem("w4a_theme",t); }catch(e){}
    paint(); if(W4N) W4N.farbeDanach();
  };
  btn.onclick=function(){
    window.w4aFarbe(modes[(modes.indexOf(root.dataset.theme)+1)%modes.length]);
    toast("Modus: "+(look[root.dataset.theme])[1]);
  };
  paint();
  document.body.appendChild(btn);

  const box=document.getElementById("app");
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function make(t,g){
    const m={ziel:g.id,titel:g.title,x:[]};
    if(t.gen){ const a=t.gen(); return Object.assign(m,{q:a.q,sol:a.sol,r:a.r||null,tipp:/g ≈ 10/.test(a.q)}); }
    return Object.assign(m,{q:esc(t.q),sol:t.solution||"",r:null});
  }
  /* pro Lernziel reihum eine Aufgabe, höchstens 10 */
  function pickTasks(id){
    const pools=shuffle(goalsOf(id).map(g=>shuffle((g.tasks||[]).map(t=>[t,g]))));
    const out=[];
    while(out.length<10 && pools.some(p=>p.length)){
      pools.forEach(p=>{ if(out.length<10 && p.length){ const x=make(...p.pop()); if(x.sol) out.push(x); } });
    }
    return out;
  }
  /* Der Stand bleibt gespeichert, damit ein Neuladen die Prüfung nicht löscht */
  const DAUER=40*60;
  let P=null, takt=0, zuletzt=0;
  function merken(){ if(P) try{ localStorage.setItem("w4a_probe",JSON.stringify(P)); }catch(e){} }
  function holen(id){ try{ const x=JSON.parse(localStorage.getItem("w4a_probe")); return x&&x.id===id&&Array.isArray(x.list)&&x.list.length?x:null; }catch(e){ return null; } }
  function verlauf(){ try{ return JSON.parse(localStorage.getItem("w4a_probe_log"))||[]; }catch(e){ return []; } }
  function mmss(n){ return String(Math.floor(n/60)).padStart(2,"0")+":"+String(Math.floor(n%60)).padStart(2,"0"); }
  function anhalten(){ clearInterval(takt); takt=0; }
  addEventListener("pagehide",merken);
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) merken(); });
  function exam(id,neu){
    anhalten();
    const e=examById(id); if(!e) return;
    P=(!neu&&holen(id))||{id:id,list:pickTasks(id),rest:DAUER,fertig:false};
    const list=P.list, text=W4N?W4N.satz:t=>t;
    if(W4N){ setNav("pruefungen"); W4N.setzeFach(e); }
    if(!list.length){ location.hash="#pruefung/"+id; return; }
    box.innerHTML='<header class="kopf">'+(W4N?W4N.zurueck("#pruefung/"+esc(id),e.subject):'<a class="backlink" href="#pruefung/'+esc(id)+'">← Zurück zu '+esc(e.subject)+'</a>')+
      '<div class="page-head"><h1>Probeprüfung '+esc(e.subject)+'</h1>'+
      '<p class="sub">'+list.length+' Aufgaben, 40 Minuten. Rechne auf Papier und trag deine Resultate ein. Die Lösungswege siehst du nach dem Abgeben.</p></div></header>'+
      '<div class="probe-uhr"><span class="sr">Verbleibende Zeit </span><b></b><span class="probe-stand"></span></div>'+
      '<div class="probe-ergebnis" tabindex="-1" hidden></div>'+
      list.map((t,i)=>'<div class="task-card" data-i="'+i+'">'+(W4N?'<div class="task-kopf"><h2>Aufgabe '+(i+1)+'</h2></div><div class="task-q">'+text(t.q)+'</div>':'<div class="task-q">Aufgabe '+(i+1)+': '+t.q+'</div>')+
        (t.r?resFelder(t.r):'<p class="probe-papier">Schreib deine Antwort auf Papier. Nach dem Abgeben vergleichst du sie mit der Lösung.</p>')+
        '<div class="solution-box">'+text(t.sol)+'<div class="grade" role="group" aria-label="Aufgabe '+(i+1)+' bewerten"><button type="button" class="btn btn-line btn-sm" data-n="1">'+emo("✅ ")+'Richtig</button>'+
        '<button type="button" class="btn btn-line btn-sm" data-n="0">'+emo("❌ ")+'Falsch</button></div></div></div>').join("")+
      '<div class="knoepfe probe-ende"><button type="button" class="btn btn-primary" data-a="ab">Abgeben</button><button type="button" class="btn btn-ghost" data-a="neu">Neue Probeprüfung</button></div>';
    const uhr=box.querySelector(".probe-uhr"), zeit=uhr.querySelector("b"), stand=uhr.querySelector(".probe-stand"), erg=box.querySelector(".probe-ergebnis"), ab=box.querySelector('[data-a="ab"]');
    const karten=[...box.querySelectorAll(".task-card")];
    function malen(){
      zeit.textContent=P.rest>0?mmss(P.rest):"Zeit um";
      uhr.classList.toggle("knapp",P.rest<=300);
      const mit=list.filter(t=>t.r), n=mit.filter(t=>t.r.every((x,k)=>(t.x[k]||"").trim())).length;
      stand.textContent=n+" von "+mit.length+" ausgefüllt";
    }
    function ergebnis(){
      const offen=list.filter(t=>t.note===undefined).length, r=list.reduce((a,t)=>a+(t.note||0),0), n=list.length;
      if(offen){ erg.innerHTML='<p class="probe-score">'+r+' von '+(n-offen)+' richtig</p><p>'+(offen===1?'Eine Aufgabe musst':offen+' Aufgaben musst')+' du noch selbst bewerten: Vergleich deine Antwort mit der Lösung.</p>'; return; }
      const schwach=[...new Map(list.filter(t=>!t.note).map(t=>[t.ziel,t.titel])).entries()];
      if(!P.gezaehlt){ P.gezaehlt=true; const l=verlauf(); l.push({id:id,d:Date.now(),r:r,n:n}); try{ localStorage.setItem("w4a_probe_log",JSON.stringify(l.slice(-20))); }catch(x){} }
      else { const l=verlauf(), z=l.filter(x=>x.id===id).pop(); if(z){ z.r=r; z.n=n; try{ localStorage.setItem("w4a_probe_log",JSON.stringify(l)); }catch(x){} } }
      merken();
      const vor=verlauf().filter(x=>x.id===id).slice(0,-1).pop();
      erg.innerHTML='<p class="probe-score">'+r+' von '+n+' richtig</p><p>Das wäre etwa die Note '+(r/n*5+1).toFixed(1)+', wenn jede Aufgabe gleich viel zählt.'+(vor?' Letztes Mal: '+vor.r+' von '+vor.n+'.':'')+'</p>'+
        (schwach.length?'<h2>Schau dir das nochmals an</h2><ul>'+schwach.map(z=>'<li><a href="#lernziel/'+esc(id)+'/'+esc(z[0])+'">'+esc(z[1])+'</a></li>').join("")+'</ul>':'<p>Alles richtig. Du bist bereit.</p>');
    }
    function noten(){ karten.forEach((c,i)=>c.querySelectorAll("[data-n]").forEach(b=>{ const an=list[i].note===Number(b.dataset.n); b.classList.toggle("chosen",an); b.setAttribute("aria-pressed",String(an)); })); }
    function auswerten(){
      karten.forEach((c,i)=>{
        const f=c.querySelector(".res-felder"), t=list[i];
        if(f){ const w=resWerte(f,t.tipp); if(t.note===undefined) t.note=w.richtig===w.von?1:0; f.querySelectorAll(".res-feld").forEach(x=>{ const da=x.querySelector("input:checked,input[type=text]"); x.querySelectorAll("input").forEach(y=>{ if(y.type==="radio") y.disabled=true; else y.readOnly=true; }); if(!da||!da.value) x.classList.add("nein"); }); }
        const h=c.querySelector(".probe-papier"); if(h) h.hidden=true;
        c.querySelector(".solution-box").classList.add("open");
      });
      ab.hidden=true; uhr.hidden=true; erg.hidden=false; noten(); ergebnis(); merken();
    }
    karten.forEach((c,i)=>{
      c.querySelectorAll(".res-felder input").forEach(f=>{ const k=+f.dataset.k; if(f.type==="radio") f.checked=f.value===list[i].x[k]; else f.value=list[i].x[k]||""; f.oninput=()=>{ list[i].x[k]=f.value; malen(); merken(); }; });
      c.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ list[i].note=Number(b.dataset.n); noten(); ergebnis(); merken(); });
    });
    ab.onclick=function(){
      const leer=list.filter(t=>t.r&&!t.r.every((x,k)=>(t.x[k]||"").trim())).length;
      if(leer&&P.rest>0&&ab.dataset.sure!=="1"){ ab.dataset.sure="1"; ab.textContent="Trotzdem abgeben"; return toast(leer===1?"Bei einer Aufgabe fehlt noch ein Resultat.":"Bei "+leer+" Aufgaben fehlt noch ein Resultat."); }
      anhalten(); P.fertig=true; auswerten();
      document.dispatchEvent(new CustomEvent("w4a-richtig",{detail:{probe:id,n:list.filter(t=>t.note).length}}));
      window.scrollTo(0,0); erg.focus({preventScroll:true});
    };
    const nb=box.querySelector('[data-a="neu"]');
    nb.onclick=function(){
      if(!P.fertig&&list.some(t=>t.x.some(v=>v))&&nb.dataset.sure!=="1"){ nb.dataset.sure="1"; nb.textContent="Sicher? Eingaben gehen verloren"; return; }
      exam(id,true);
    };
    malen();
    if(P.fertig) auswerten();
    else {
      zuletzt=Date.now(); merken();
      takt=setInterval(()=>{
        const jetzt=Date.now(), vorher=P.rest; P.rest=Math.max(0,P.rest-(jetzt-zuletzt)/1000); zuletzt=jetzt;
        if(vorher>0&&P.rest<=0) toast("Die 40 Minuten sind um. Gib ab oder rechne in Ruhe fertig.");
        malen();
      },1000);
    }
    window.scrollTo(0,0);
  }
  function hook(){
    const p=location.hash.slice(1).split("/");
    if(takt){ merken(); anhalten(); }
    if(p[0]==="probe") return exam(p[1]);
    P=null;
    if(!W4N && p[0]==="pruefung" && goalsOf(p[1]).some(g=>(g.tasks||[]).length)){
      const a=document.createElement("a");
      a.className="btn btn-primary probe-start"; a.href="#probe/"+p[1]; a.textContent="📝 Probeprüfung starten";
      a.classList.add("btn-sm");
      const lz=[...box.querySelectorAll(".section-head")].find(h=>/Lernziele/.test(h.textContent));
      const head=box.querySelector(".page-head");
      if(lz) lz.appendChild(a); else if(head) head.after(a); else box.prepend(a);
    }
  }
  window.addEventListener("hashchange",hook);
  hook();
})();

/* Lernserie: ein Tag zählt, sobald eine Lösung geöffnet oder ein Resultat richtig ist */
(function(){
  const chip=document.createElement("div");
  chip.className="streak"; chip.setAttribute("role","status");
  document.body.appendChild(chip);
  function day(offset){ const d=new Date(); d.setDate(d.getDate()+offset); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
  function load(){ try{ return JSON.parse(localStorage.getItem("w4a_streak"))||{}; }catch(e){ return {}; } }
  function paint(){
    const s=load(), alive=s.last===day(0)||s.last===day(-1), n=alive?s.count:0;
    if(W4N) chip.innerHTML=W4N.ic("flamme")+n; else chip.textContent="🔥 "+n;
    chip.title="Lernserie: "+n+(n===1?" Tag":" Tage")+(s.last===day(0)?" (heute erledigt)":" (löse heute eine Aufgabe)");
    chip.setAttribute("aria-label",chip.title);
    chip.classList.toggle("done",s.last===day(0));
  }
  document.addEventListener("click",function(ev){
    const b=ev.target.closest("button");
    if(b && /Lösung anzeigen/.test(b.textContent)) zaehlen();
  },true);
  document.addEventListener("w4a-richtig",zaehlen);
  function zaehlen(){
    const s=load();
    if(s.last!==day(0)){
      const n=s.last===day(-1)?s.count+1:1;
      try{ localStorage.setItem("w4a_streak",JSON.stringify({last:day(0),count:n})); }catch(e){}
      paint(); toast(emo("🔥 ")+"Lernserie: "+n+(n===1?" Tag":" Tage"));
    }
  }
  chip.onclick=function(){ toast(chip.title); };
  paint();
})();

/* Hausaufgaben: Aufgabe, Abgabedatum und eigene Lösung */
(function(){
  const box=document.getElementById("app");
  const link=document.createElement("a");
  link.href="#hausaufgaben"; link.dataset.nav="hausaufgaben"; link.textContent="Hausaufgaben";
  const nav=document.getElementById("mainnav");
  nav.insertBefore(link,nav.children[1]);
  function load(){ try{ return JSON.parse(localStorage.getItem("w4a_homework"))||[]; }catch(e){ return []; } }
  function save(l){ try{ localStorage.setItem("w4a_homework",JSON.stringify(l)); }catch(e){ toast("Speichern hat nicht geklappt."); } }
  /* vorgegebene Einträge: werden pro Gerät nur einmal hinzugefügt */
  try{
    if(!localStorage.getItem("w4a_seed_en0107")){
      save(load().concat({id:1,subject:"Englisch",task:"Read up to page 26 and finish the handout",date:"2027-01-07",solution:"",done:false}));
      localStorage.setItem("w4a_seed_en0107","1");
    }
  }catch(e){}
  if(!load().some(h=>h.id===1)) save(load().concat({id:1,subject:"Englisch",task:"Read up to page 26 and finish the handout",date:"2027-01-07",solution:"",done:false}));
  function due(d){
    if(!d) return "ohne Datum";
    const t=new Date(); t.setHours(0,0,0,0);
    const n=Math.round((new Date(d+"T00:00:00")-t)/86400000);
    return n<0?"überfällig":n===0?"heute":n===1?"morgen":"in "+n+" Tagen";
  }
  /* Geteilte Lösungen: Einsenden ohne Code, Prüfen nur mit Code (Kontrolle im Google-Script) */
  let adminCode="";
  function send(data){ return fetch(GAS_URL,{method:"POST",body:new URLSearchParams(data)}).then(r=>r.text()); }
  const MAXPHOTOS=3;
  /* Foto verkleinern (max. 1000 px, JPEG), damit es in den Speicher und per Mail passt */
  function shrink(file){
    return new Promise((ok,fail)=>{
      const img=new Image(), url=URL.createObjectURL(file);
      img.onload=function(){
        const k=Math.min(1,1000/Math.max(img.width,img.height)), c=document.createElement("canvas");
        c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
        c.getContext("2d").drawImage(img,0,0,c.width,c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg",0.7));
      };
      img.onerror=function(){ URL.revokeObjectURL(url); fail(); };
      img.src=url;
    });
  }
  function post(h,b){
    const photos=h.photos||[];
    if(!h.solution.trim() && !photos.length) return toast("Schreib zuerst deine Lösung oder häng ein Foto an.");
    b.disabled=true;
    const data={action:"submit",subject:h.subject,task:h.task,solution:h.solution.trim()||"(siehe Foto)"};
    photos.forEach((p,i)=>{ data["photo"+(i+1)]=p.split(",")[1]; });
    send(data).then(t=>{
      if(t!=="pending") throw new Error(t);
    }).then(()=>{
      toast(photos.length?"Eingesendet. Lösung und Fotos werden zuerst kontrolliert.":"Eingesendet. Die Lösung wird zuerst kontrolliert.");
    }).catch(e=>{ b.disabled=false; toast(e.message==="ok"?"Das Google-Script ist noch die alte Version.":photos.length?"Einsenden mit Foto hat nicht geklappt. Versuch es ohne Foto oder später nochmals.":"Einsenden hat nicht geklappt."); });
  }
  function imgs(x){
    return (x.photos||[]).filter(id=>/^[\w-]+$/.test(id)).map((id,i)=>'<span class="sol-photo"><img class="sol-img" loading="lazy" alt="Foto '+(i+1)+' zur Lösung" src="https://drive.google.com/thumbnail?id='+id+'&sz=w1000" data-alt="https://lh3.googleusercontent.com/d/'+id+'=w1000" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=\'\'}else{this.replaceWith(Object.assign(document.createElement(\'p\'),{textContent:\'Foto konnte nicht geladen werden.\'}))}">'+(x.status==="pending"||x.admin?'<button type="button" class="btn btn-line btn-sm" data-rmp="'+i+'">✕ Foto löschen</button>':'')+'</span>').join("");
  }
  function shared(){
    const out=document.createElement("section");
    out.className="shared";
    out.innerHTML='<h2>Gepostete Lösungen</h2><p class="hw-note">Eingesendete Lösungen werden zuerst kontrolliert, bevor sie veröffentlicht werden.</p><div class="sol-list">Lädt …</div><button class="btn btn-ghost btn-sm sol-admin">Lösungen prüfen</button><div class="sol-check"></div>';
    box.appendChild(out);
    const list=out.querySelector(".sol-list"), check=out.querySelector(".sol-check");
    function loadPublic(){
      fetch(GAS_URL+"?t="+Date.now()).then(r=>r.json()).then(l=>{
        list.innerHTML=l.length?l.map(x=>'<div class="task-card"><b>'+esc(x.subject)+'</b> · '+esc(x.task)+'<div class="hw-text">'+esc(x.solution)+'</div>'+imgs(x)+'</div>').join(""):'<p>Noch keine Lösung veröffentlicht.</p>';
      }).catch(()=>{ list.textContent="Die Lösungen konnten nicht geladen werden."; });
    }
    function admin(data){
      return send(Object.assign({action:"admin",code:adminCode},data||{})).then(t=>{
        if(t==="code"){ adminCode=""; throw new Error("code"); }
        if(t==="locked"){ adminCode=""; throw new Error("locked"); }
        const l=JSON.parse(t);
        check.innerHTML=l.length?l.map(x=>'<div class="task-card" data-key="'+esc(x.key)+'"><b>'+esc(x.subject)+'</b> · '+esc(x.task)+' · '+(x.status==="pending"?"wartet auf Prüfung":"veröffentlicht")+
          '<textarea rows="4" aria-label="Lösung bearbeiten">'+esc(x.solution)+'</textarea>'+imgs(Object.assign({},x,{admin:true}))+'<br>'+
          '<button class="btn btn-primary btn-sm" data-do="accept">'+(x.status==="pending"?"Akzeptieren":"Änderung speichern")+'</button> '+
          '<button class="btn btn-danger btn-sm" data-do="reject">'+(x.status==="pending"?"Ablehnen":"Löschen")+'</button></div>').join(""):'<p>Nichts zu prüfen.</p>';
        check.querySelectorAll("[data-rmp]").forEach(b=>b.onclick=function(){
          if(b.dataset.sure!=="1"){ b.dataset.sure="1"; b.textContent="Sicher?"; return; }
          b.disabled=true;
          admin({do:"rmphoto",key:b.closest("[data-key]").dataset.key,index:b.dataset.rmp})
            .then(loadPublic).catch(()=>{ b.disabled=false; toast("Das hat nicht geklappt."); });
        });
        check.querySelectorAll("[data-do]").forEach(b=>b.onclick=function(){
          const card=b.closest("[data-key]");
          if(b.dataset.do==="reject" && b.dataset.sure!=="1"){ b.dataset.sure="1"; b.textContent="Sicher?"; return; }
          b.disabled=true;
          admin({do:b.dataset.do,key:card.dataset.key,solution:card.querySelector("textarea").value})
            .then(loadPublic).catch(()=>{ b.disabled=false; toast("Das hat nicht geklappt."); });
        });
      });
    }
    out.querySelector(".sol-admin").onclick=function(){
      if(adminCode) return admin().catch(()=>toast("Laden hat nicht geklappt."));
      check.innerHTML='<form><input type="password" aria-label="Code" placeholder="Code" required> <button class="btn btn-primary btn-sm">Öffnen</button></form>';
      check.querySelector("form").onsubmit=function(ev){
        ev.preventDefault(); adminCode=check.querySelector("input").value;
        admin().catch(e=>toast(e.message==="code"?"Der Code ist falsch.":e.message==="locked"?"Zu viele falsche Codes. Versuch es in einer Stunde nochmals.":"Laden hat nicht geklappt."));
      };
    };
    loadPublic();
  }
  function view(){
    setNav("hausaufgaben");
    const list=load().sort((a,b)=>a.done-b.done || (a.date||"9999").localeCompare(b.date||"9999"));
    box.innerHTML='<div class="page-head"><h1>Hausaufgaben</h1><p class="sub">Was du machen musst und deine Lösung dazu. Gespeichert wird nur auf diesem Gerät.</p></div>'+
      (list.length?list.map(h=>'<div class="task-card hw'+(h.done?' hw-done':'')+'" data-id="'+h.id+'"'+(W4N?' data-fach="'+W4N.fach(h)+'"':'')+'>'+
        (W4N?'<div class="hw-kopf">'+(h.date?W4N.blatt(h.date,true):'')+'<div><h2>'+esc(h.subject)+'</h2><p>'+(h.done?"erledigt":h.date?W4N.rest(h.date).replace("vorbei","überfällig")+", "+W4N.langesDatum(h.date):"ohne Datum")+'</p></div></div>':'<b>'+esc(h.subject)+'</b> · '+(h.done?"erledigt":due(h.date)))+'<div class="hw-text">'+esc(h.task)+'</div>'+
        '<div class="field"><label for="s'+h.id+'">Meine Lösung</label><textarea id="s'+h.id+'" rows="4">'+esc(h.solution)+'</textarea></div>'+
        '<div class="hw-photos">'+(h.photos||[]).map((p,i)=>'<span class="hw-photo"><img src="'+p+'" alt="Foto '+(i+1)+' zur Lösung"><button type="button" class="btn btn-line btn-sm" data-rm="'+i+'" aria-label="Foto '+(i+1)+' entfernen">✕</button></span>').join("")+'</div>'+
        '<div class="knoepfe">'+((h.photos||[]).length<MAXPHOTOS?'<label class="btn btn-line btn-sm hw-add">'+emo("📷 ")+'Foto anhängen<input type="file" accept="image/*" multiple hidden></label> ':'')+
        '<button class="btn btn-primary btn-sm" data-a="post">Lösung einsenden</button> '+
        '<button class="btn btn-line btn-sm" data-a="done">'+(h.done?"Wieder offen":emo("✅ ")+"Erledigt")+'</button></div></div>').join("")
        :'<p>Noch keine Hausaufgaben eingetragen.</p>');
    box.querySelectorAll(".hw").forEach(card=>{
      const id=Number(card.dataset.id);
      card.querySelector("textarea").oninput=function(){
        const l=load(), h=l.find(x=>x.id===id); h.solution=this.value; save(l);
      };
      const inp=card.querySelector('input[type=file]');
      if(inp) inp.onchange=async function(){
        const l=load(), h=l.find(x=>x.id===id); h.photos=h.photos||[];
        const files=[...inp.files].slice(0,MAXPHOTOS-h.photos.length);
        for(const f of files){ try{ h.photos.push(await shrink(f)); }catch(e){ toast("Dieses Bild konnte nicht gelesen werden."); } }
        try{ localStorage.setItem("w4a_homework",JSON.stringify(l)); }catch(e){ h.photos.length=Math.max(0,h.photos.length-files.length); return toast("Der Speicher ist voll. Entferne alte Fotos."); }
        view();
      };
      card.querySelectorAll("[data-rm]").forEach(b=>b.onclick=function(){
        const l=load(), h=l.find(x=>x.id===id); h.photos.splice(Number(b.dataset.rm),1); save(l); view();
      });
      card.querySelectorAll("[data-a]").forEach(b=>b.onclick=function(){
        let l=load();
        if(b.dataset.a==="post") return post(l.find(x=>x.id===id),b);
        const h=l.find(x=>x.id===id); h.done=!h.done;
        save(l); view();
      });
    });
    shared();
  }
  function hook(){ if(location.hash==="#hausaufgaben") view(); }
  window.addEventListener("hashchange",hook);
  hook();
})();

/* Spiel: Kugelflug. Tippen lässt die Kugel steigen; durch die Lücken fliegen, Sterne einsammeln. */
(function(){
  const box=document.getElementById("app"), nav=document.getElementById("mainnav");
  const link=document.createElement("a");
  link.href="#spiel"; link.dataset.nav="spiel"; link.textContent="Spiel";
  nav.appendChild(link);
  const W=400, H=600, WALL=64, R=13, PX=110, SPACING=260;
  let raf=0, run=null;
  function best(){ try{ return Number(localStorage.getItem("w4a_kugel"))||0; }catch(e){ return 0; } }
  function color(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||"#111"; }
  function stop(){ cancelAnimationFrame(raf); raf=0; run=null; }
  function flap(){ if(run && run.alive){ run.vy=-6.4; run.started=true; } }

  function view(){
    stop(); setNav("spiel");
    box.innerHTML='<div class="page-head"><h1>Kugelflug</h1><p class="sub">Tippe auf das Spielfeld oder drücke die Leertaste, damit die Kugel steigt. Flieg durch die Lücken und sammle Sterne.</p></div>'+
      '<div class="fly-hud"><span class="fly-q" id="fq" aria-live="polite">Rekord: '+best()+'</span><span class="fly-s" id="fs">0</span></div>'+
      '<div class="fly-stage"><canvas id="fc" aria-label="Spielfeld Kugelflug"></canvas>'+
      '<div class="fly-over" id="fo"><p class="fly-big">Kugelflug</p><p>Rekord: <b>'+best()+'</b></p><button class="btn btn-primary" id="fstart">Spielen</button></div></div>';
    const cv=document.getElementById("fc"), ctx=cv.getContext("2d");
    const dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr);
    draw(ctx,{y:H/2,gates:[],t:0,sparks:[]});
    document.getElementById("fstart").onclick=()=>start(ctx);
    cv.addEventListener("pointerdown",ev=>{ if(run && run.alive){ ev.preventDefault(); flap(); } });
  }
  document.addEventListener("keydown",ev=>{
    if(location.hash!=="#spiel" || !run || !run.alive) return;
    if(ev.code==="Space"||ev.code==="ArrowUp"){ ev.preventDefault(); flap(); }
  });

  function makeGate(x,score){
    const gap=Math.max(118,170-score*3);
    const top=50+Math.random()*(H-gap-100);
    const star=Math.random()<.45 ? {x:x+WALL+SPACING/2-20, y:60+Math.random()*(H-120), got:false} : null;
    return {x,top,gap,done:false,star};
  }

  function start(ctx){
    document.getElementById("fo").hidden=true;
    document.querySelector(".fly-stage").scrollIntoView({block:"end",behavior:"smooth"});
    run={y:H/2,vy:0,started:false,gates:[makeGate(W+60,0)],score:0,alive:true,speed:2.2,t:0,sparks:[],last:performance.now()};
    document.getElementById("fs").textContent="0";
    document.getElementById("fq").textContent="Tippe zum Losfliegen";
    const loop=now=>{
      if(!run || !document.getElementById("fc")) return stop();
      const k=Math.min((now-run.last)/16.67,3); run.last=now; run.t+=k;
      step(k); draw(ctx,run);
      if(run.alive) raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
  }

  function addScore(n){ run.score+=n; document.getElementById("fs").textContent=run.score; }

  function step(k){
    const r=run;
    r.sparks=r.sparks.filter(s=>(s.life-=k)>0);
    r.sparks.forEach(s=>{ s.x+=s.vx*k; s.y+=s.vy*k; });
    if(!r.started){ r.y=H/2+Math.sin(r.t/9)*7; return; }
    document.getElementById("fq").textContent="Rekord: "+best();
    r.vy=Math.min(r.vy+0.36*k,9); r.y+=r.vy*k;
    r.gates.forEach(g=>{ g.x-=r.speed*k; if(g.star) g.star.x-=r.speed*k; });
    if(r.gates[0].x<-WALL-SPACING) r.gates.shift();
    const lastG=r.gates[r.gates.length-1];
    if(lastG.x<W-SPACING+60) r.gates.push(makeGate(lastG.x+SPACING,r.score));
    if(r.y<R||r.y>H-R) return end();
    for(const g of r.gates){
      if(PX+R>g.x && PX-R<g.x+WALL && (r.y-R<g.top || r.y+R>g.top+g.gap)) return end();
      if(!g.done && PX-R>g.x+WALL){ g.done=true; addScore(1); r.speed=Math.min(2.2+r.score*0.07,4.6); }
      const s=g.star;
      if(s && !s.got && Math.hypot(s.x-PX,s.y-r.y)<R+14){
        s.got=true; addScore(2);
        for(let i=0;i<10;i++) r.sparks.push({x:s.x,y:s.y,vx:Math.cos(i*.63)*2.4,vy:Math.sin(i*.63)*2.4,life:22});
      }
    }
  }

  function end(){
    run.alive=false; cancelAnimationFrame(raf);
    const rec=run.score>best();
    if(rec){ try{ localStorage.setItem("w4a_kugel",run.score); }catch(e){} }
    const o=document.getElementById("fo"); o.hidden=false;
    o.innerHTML='<p class="fly-big">'+(rec?emo("🎉 ")+"Neuer Rekord!":"Game Over")+'</p><p>Punkte: <b>'+run.score+'</b>'+(rec?'':' · Rekord: '+best())+'</p><button class="btn btn-primary" id="fstart">Nochmals</button>';
    document.getElementById("fq").textContent="Rekord: "+best();
    const ctx=document.getElementById("fc").getContext("2d");
    const b=document.getElementById("fstart"); b.onclick=()=>start(ctx); b.focus();
  }

  function starPath(ctx,x,y,ro,ri){
    ctx.beginPath();
    for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?ri:ro; ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); }
    ctx.closePath();
  }

  function draw(ctx,r){
    const ink=color("--ink"), line=color("--line"), paper=color("--paper"), acc=color("--blue");
    ctx.fillStyle=paper; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=line; ctx.lineWidth=1;
    for(let x=(-(r.t*0.6)%40);x<W;x+=40){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    (r.gates||[]).forEach(g=>{
      ctx.fillStyle=ink;
      ctx.fillRect(g.x,0,WALL,g.top); ctx.fillRect(g.x,g.top+g.gap,WALL,H-g.top-g.gap);
      if(g.star && !g.star.got){ ctx.fillStyle="#F5B400"; starPath(ctx,g.star.x,g.star.y+Math.sin(r.t/10)*3,13,6); ctx.fill(); }
    });
    ctx.fillStyle="#F5B400";
    (r.sparks||[]).forEach(s=>{ ctx.globalAlpha=s.life/22; ctx.fillRect(s.x-2,s.y-2,4,4); });
    ctx.globalAlpha=1;
    ctx.fillStyle=acc; ctx.beginPath(); ctx.arc(PX,r.y,R,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=paper; ctx.beginPath(); ctx.arc(PX+4,r.y-4,3.5,0,Math.PI*2); ctx.fill();
  }

  document.addEventListener("visibilitychange",()=>{ if(document.hidden && run && run.alive && run.started) end(); });
  function hook(){ const on=location.hash==="#spiel"; document.body.classList.toggle("on-game",on); if(on) view(); else stop(); }
  window.addEventListener("hashchange",hook);
  hook();
})();

/* Bedienelemente ordnen: Serie und Modus in die Kopfzeile */
(function(){
  const bar=document.querySelector(".topbar-in"), tools=document.createElement("div");
  tools.className="top-tools";
  [".streak",".theme-btn"].forEach(q=>{ const el=document.querySelector(q); if(el) tools.appendChild(el); });
  if(bar) bar.appendChild(tools);
})();

/* Design-Umschalter: Neu / Klassisch / Ruhig (Ruhig blendet Emojis aus) */
(function(){
  const root=document.documentElement, sw=document.getElementById("designSwitch");
  const EMO=/[\u{1F300}-\u{1FAFF}\u2600-\u2712\u2716-\u27BF\u2B50\uFE0F]/gu, NAMES={light:"Hell",dark:"Dunkel",bunt:"Bunt"};
  let busy=false;
  function strip(){
    if(root.dataset.design!=="ruhig"||busy) return; busy=true;
    if(!/^#spiel/.test(location.hash)){
      const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      let n; while((n=w.nextNode())){
        const p=n.parentNode; if(!p||/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName)) continue;
        if(EMO.test(n.nodeValue)){ EMO.lastIndex=0; n.nodeValue=n.nodeValue.replace(EMO,"").replace(/^\s+/,"").replace(/\s{2,}/g," "); }
        EMO.lastIndex=0;
      }
    }
    const tb=document.querySelector(".theme-btn"); if(tb&&tb.textContent!==NAMES[root.dataset.theme||"light"]) tb.textContent=NAMES[root.dataset.theme||"light"];
    const st=document.querySelector(".streak"); if(st){ const m=st.textContent.match(/^\s*(\d+)\s*$/); if(m) st.textContent="Serie "+m[1]; }
    const mb=document.querySelector("#musicBtn span"); if(mb&&mb.textContent!=="Musik") mb.textContent="Musik";
    busy=false;
  }
  function apply(d){
    try{ localStorage.setItem("w4a_design2",d); }catch(e){}
    location.reload();
  }
  sw&&sw.addEventListener("click",e=>{ const b=e.target.closest("button"); if(b) apply(b.dataset.d); });
  sw&&sw.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.d===(root.dataset.design||"klassisch"))));
  new MutationObserver(strip).observe(document.body,{childList:true,subtree:true,characterData:true});
  strip();
})();

/* Seitenleiste ein-/ausklappen */
(function(){
  const b=document.createElement("button"); b.type="button"; b.className="side-toggle"; b.setAttribute("aria-controls","topbar");
  const bar=document.querySelector(".topbar"); if(bar&&!bar.id) bar.id="topbar";
  function paint(){ const c=document.body.classList.contains("side-closed"); const t=c?"Menü einblenden":"Menü ausblenden"; if(W4N){ b.innerHTML=W4N.ic("leiste")+"<span>Menü</span>"; b.title=t; b.setAttribute("aria-label",t); } else b.textContent=t; b.setAttribute("aria-expanded",String(!c)); }
  try{ if(localStorage.getItem("w4a_side")==="zu") document.body.classList.add("side-closed"); }catch(e){}
  b.onclick=function(){ document.body.classList.toggle("side-closed"); try{ localStorage.setItem("w4a_side",document.body.classList.contains("side-closed")?"zu":"auf"); }catch(e){} paint(); };
  document.body.appendChild(b); paint();
})();
