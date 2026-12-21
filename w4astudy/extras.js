/* Dunkelmodus und Probeprüfung */
(function(){
  const root=document.documentElement;
  const btn=document.createElement("button");
  btn.className="theme-btn"; btn.type="button";
  const modes=["light","dark","bunt"], look={light:["☀️","Hell"],dark:["🌙","Dunkel"],bunt:["🌈","Bunt"]};
  function paint(){ const m=look[root.dataset.theme]||look.light; btn.textContent=m[0]; btn.title="Modus: "+m[1]+" (tippen zum Wechseln)"; btn.setAttribute("aria-label",btn.title); }
  btn.onclick=function(){
    root.dataset.theme=modes[(modes.indexOf(root.dataset.theme)+1)%modes.length];
    try{ localStorage.setItem("w4a_theme",root.dataset.theme); }catch(e){}
    paint(); toast("Modus: "+(look[root.dataset.theme])[1]);
  };
  paint();
  document.body.appendChild(btn);

  const box=document.getElementById("app");
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function make(t){
    if(t.gen){ const g=t.gen(); return {q:g.q,sol:g.sol}; }
    return {q:esc(t.q),sol:t.solution||""};
  }
  /* pro Lernziel reihum eine Aufgabe, höchstens 10 */
  function pickTasks(id){
    const pools=shuffle(goalsOf(id).map(g=>shuffle((g.tasks||[]).slice())));
    const out=[];
    while(out.length<10 && pools.some(p=>p.length)){
      pools.forEach(p=>{ if(out.length<10 && p.length){ const x=make(p.pop()); if(x.sol) out.push(x); } });
    }
    return out;
  }
  function exam(id){
    const e=examById(id); if(!e) return;
    const list=pickTasks(id), res={};
    box.innerHTML='<a class="backlink" href="#pruefung/'+esc(id)+'">← Zurück zu '+esc(e.subject)+'</a>'+
      '<div class="page-head"><h1>Probeprüfung '+esc(e.subject)+'</h1>'+
      '<p class="sub">Löse jede Aufgabe auf Papier, öffne dann die Lösung und bewerte dich ehrlich.</p></div>'+
      list.map((t,i)=>'<div class="task-card" data-i="'+i+'"><div class="task-q">Aufgabe '+(i+1)+': '+t.q+'</div>'+
        '<button class="btn btn-primary btn-sm" data-a="sol">Lösung anzeigen</button>'+
        '<div class="solution-box">'+t.sol+'<div class="grade"><button class="btn btn-line btn-sm" data-a="1">✅ Richtig</button>'+
        '<button class="btn btn-line btn-sm" data-a="0">❌ Falsch</button></div></div></div>').join("")+
      '<div class="stat probe-score" role="status"></div><button class="btn btn-ghost" data-a="new">Neue Probeprüfung</button>';
    const score=box.querySelector(".probe-score");
    function update(){
      const n=Object.keys(res).length, r=Object.values(res).reduce((a,b)=>a+b,0);
      score.textContent=n<list.length ? n+" von "+list.length+" Aufgaben bewertet" : "Ergebnis: "+r+" von "+list.length+" richtig ("+Math.round(r/list.length*100)+" %)";
    }
    update();
    box.querySelectorAll("[data-a]").forEach(b=>b.onclick=function(){
      const a=b.dataset.a;
      if(a==="new") return exam(id);
      const card=b.closest(".task-card");
      if(a==="sol"){ card.querySelector(".solution-box").classList.add("open"); b.hidden=true; return; }
      res[card.dataset.i]=Number(a);
      card.querySelectorAll(".grade button").forEach(x=>x.classList.toggle("chosen",x===b));
      update();
    });
    window.scrollTo(0,0);
  }
  function hook(){
    const p=location.hash.slice(1).split("/");
    if(p[0]==="probe") return exam(p[1]);
    if(p[0]==="pruefung" && goalsOf(p[1]).some(g=>(g.tasks||[]).length)){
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

/* Lernserie: ein Tag zählt, sobald eine Lösung geöffnet wird */
(function(){
  const chip=document.createElement("div");
  chip.className="streak"; chip.setAttribute("role","status");
  document.body.appendChild(chip);
  function day(offset){ const d=new Date(); d.setDate(d.getDate()+offset); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
  function load(){ try{ return JSON.parse(localStorage.getItem("w4a_streak"))||{}; }catch(e){ return {}; } }
  function paint(){
    const s=load(), alive=s.last===day(0)||s.last===day(-1), n=alive?s.count:0;
    chip.textContent="🔥 "+n;
    chip.title="Lernserie: "+n+(n===1?" Tag":" Tage")+(s.last===day(0)?" (heute erledigt)":" (öffne heute eine Lösung)");
    chip.setAttribute("aria-label",chip.title);
    chip.classList.toggle("done",s.last===day(0));
  }
  document.addEventListener("click",function(ev){
    const b=ev.target.closest("button");
    if(!b || !/Lösung anzeigen/.test(b.textContent)) return;
    const s=load();
    if(s.last!==day(0)){
      const n=s.last===day(-1)?s.count+1:1;
      try{ localStorage.setItem("w4a_streak",JSON.stringify({last:day(0),count:n})); }catch(e){}
      paint(); toast("🔥 Lernserie: "+n+(n===1?" Tag":" Tage"));
    }
  },true);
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
        admin().catch(e=>toast(e.message==="code"?"Der Code ist falsch.":"Laden hat nicht geklappt."));
      };
    };
    loadPublic();
  }
  function view(){
    setNav("hausaufgaben");
    const list=load().sort((a,b)=>a.done-b.done || (a.date||"9999").localeCompare(b.date||"9999"));
    box.innerHTML='<div class="page-head"><h1>Hausaufgaben</h1><p class="sub">Was du machen musst und deine Lösung dazu. Gespeichert wird nur auf diesem Gerät.</p></div>'+
      (list.length?list.map(h=>'<div class="task-card hw'+(h.done?' hw-done':'')+'" data-id="'+h.id+'">'+
        '<b>'+esc(h.subject)+'</b> · '+(h.done?"erledigt":due(h.date))+'<div class="hw-text">'+esc(h.task)+'</div>'+
        '<div class="field"><label for="s'+h.id+'">Meine Lösung</label><textarea id="s'+h.id+'" rows="4">'+esc(h.solution)+'</textarea></div>'+
        '<div class="hw-photos">'+(h.photos||[]).map((p,i)=>'<span class="hw-photo"><img src="'+p+'" alt="Foto '+(i+1)+' zur Lösung"><button type="button" class="btn btn-line btn-sm" data-rm="'+i+'" aria-label="Foto '+(i+1)+' entfernen">✕</button></span>').join("")+'</div>'+
        ((h.photos||[]).length<MAXPHOTOS?'<label class="btn btn-line btn-sm hw-add">📷 Foto anhängen<input type="file" accept="image/*" multiple hidden></label> ':'')+
        '<button class="btn btn-primary btn-sm" data-a="post">Lösung einsenden</button> '+
        '<button class="btn btn-line btn-sm" data-a="done">'+(h.done?"Wieder offen":"✅ Erledigt")+'</button></div>').join("")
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

/* Musikauswahl */
(function(){
  const mus=document.getElementById("bgMusic"), sel=document.createElement("select");
  sel.className="music-select"; sel.setAttribute("aria-label","Musik wählen");
  [["musik.mp3","Ruhig"],["musik-froh.mp3","Fröhlich"],["musik-regen.mp3","Regen"]].forEach(([v,t])=>sel.add(new Option("♪ "+t,v)));
  try{ const v=localStorage.getItem("w4a_track"); if(v){ sel.value=v; mus.src=sel.value||"musik.mp3"; } }catch(e){}
  sel.onchange=function(){
    const playing=!mus.paused;
    mus.src=sel.value;
    if(playing) mus.play().catch(()=>{});
    try{ localStorage.setItem("w4a_track",sel.value); }catch(e){}
  };
  document.body.appendChild(sel);
})();

/* Spiel: Formel-Flug. Tippen lässt die Kugel steigen, man fliegt durch die Lücke mit der richtigen Formel. */
(function(){
  const box=document.getElementById("app"), nav=document.getElementById("mainnav");
  const link=document.createElement("a");
  link.href="#spiel"; link.dataset.nav="spiel"; link.textContent="Spiel";
  nav.appendChild(link);
  const F=[["Geschwindigkeit","v = s / t"],["Beschleunigung","a = Δv / Δt"],
    ["Weg aus der Ruhe","s = ½·a·t²"],["Geschwindigkeit aus der Ruhe","v = a · t"],
    ["Kraft","F = m · a"],["Gewichtskraft","F = m · g"],["Reibungskraft","F = μ · F_N"],
    ["Federkraft","F = D · s"],["Dichte","ρ = m / V"],["Druck","p = F / A"],["Arbeit","W = F · s"],
    ["Leistung","P = W / t"],["Kinetische Energie","E = ½·m·v²"],["Lageenergie","E = m · g · h"]];
  const W=400, H=600, GAP=128, WALL=64, R=13;
  let raf=0, run=null;
  function best(){ try{ return Number(localStorage.getItem("w4a_flug"))||0; }catch(e){ return 0; } }
  function color(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||"#111"; }
  function stop(){ cancelAnimationFrame(raf); raf=0; run=null; }

  function view(){
    stop(); setNav("spiel");
    box.innerHTML='<div class="page-head"><h1>Formel-Flug</h1><p class="sub">Tippe auf das Spielfeld oder drücke die Leertaste, damit die Kugel steigt. Flieg durch die Lücke mit der passenden Formel.</p></div>'+
      '<div class="fly-hud"><span class="fly-q" id="fq" aria-live="polite">Bereit?</span><span class="fly-s" id="fs">0</span></div>'+
      '<div class="fly-stage"><canvas id="fc" aria-label="Spielfeld Formel-Flug"></canvas>'+
      '<div class="fly-over" id="fo"><p class="fly-big">Formel-Flug</p><p>Rekord: <b>'+best()+'</b></p><button class="btn btn-primary" id="fstart">Spielen</button></div></div>';
    const cv=document.getElementById("fc"), ctx=cv.getContext("2d");
    const dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr);
    draw(ctx,{y:H/2,gates:[],t:0});
    document.getElementById("fstart").onclick=()=>start(ctx);
    const flap=ev=>{ if(run && run.alive){ ev.preventDefault(); run.vy=-6.4; run.started=true; } };
    cv.addEventListener("pointerdown",flap);
    cv.onkeydown=null;
  }
  document.addEventListener("keydown",ev=>{
    if(location.hash!=="#spiel") return;
    if(ev.code==="Space"||ev.code==="ArrowUp"){
      if(run && run.alive){ ev.preventDefault(); run.vy=-6.4; run.started=true; }
      else if(ev.code==="Space" && document.activeElement && document.activeElement.id==="fstart"){ /* Knopf übernimmt */ }
    }
  });

  function makeGate(x,speedLevel){
    const ask=F[Math.floor(Math.random()*F.length)];
    let wrong=F[Math.floor(Math.random()*F.length)];
    while(wrong===ask) wrong=F[Math.floor(Math.random()*F.length)];
    const mid=Math.max(70,110-speedLevel*4);
    const top=40+Math.random()*(H-2*GAP-mid-80);
    const gaps=[[top,top+GAP],[top+GAP+mid,top+2*GAP+mid]];
    const okIdx=Math.random()<.5?0:1;
    return {x,ask,gaps,okIdx,labels:okIdx===0?[ask[1],wrong[1]]:[wrong[1],ask[1]],done:false};
  }

  function start(ctx){
    document.getElementById("fo").hidden=true;
    document.querySelector(".fly-stage").scrollIntoView({block:"end",behavior:"smooth"});
    run={y:H/2,vy:0,started:false,gates:[makeGate(W+40,0),makeGate(W+40+300,0)],score:0,alive:true,speed:2.1,t:0,last:performance.now()};
    document.getElementById("fs").textContent="0";
    const loop=now=>{
      if(!run || !document.getElementById("fc")) return stop();
      const k=Math.min((now-run.last)/16.67,3); run.last=now; run.t+=k;
      step(k); draw(ctx,run);
      if(run.alive) raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
    document.getElementById("fc").focus?.();
  }

  function step(k){
    const r=run, px=110;
    if(!r.started){ r.y=H/2+Math.sin(r.t/9)*7; document.getElementById("fq").textContent="Tippe zum Losfliegen"; return; }
    r.vy=Math.min(r.vy+0.36*k,9); r.y+=r.vy*k;
    r.gates.forEach(g=>g.x-=r.speed*k);
    if(r.gates[0].x<-WALL-10){ r.gates.shift(); }
    const lastG=r.gates[r.gates.length-1];
    if(lastG.x<W-300+40) r.gates.push(makeGate(lastG.x+300,r.score));
    const next=r.gates.find(g=>!g.done);
    if(next) document.getElementById("fq").textContent=next.ask[0]+"?";
    if(r.y<R||r.y>H-R) return end("Du hast den Rand berührt.");
    for(const g of r.gates){
      if(g.done) continue;
      if(px+R>g.x && px-R<g.x+WALL){
        const inGap=g.gaps.findIndex(([a,b])=>r.y-R>a && r.y+R<b);
        if(inGap<0) return end("Du bist gegen die Wand geflogen.",g);
        if(inGap!==g.okIdx) return end("Falsche Formel!",g);
      }
      if(px-R>g.x+WALL){
        g.done=true; r.score++; r.speed=Math.min(2.1+r.score*0.08,4.2);
        document.getElementById("fs").textContent=r.score;
      }
    }
  }

  function end(why,g){
    run.alive=false; cancelAnimationFrame(raf);
    const rec=run.score>best();
    if(rec){ try{ localStorage.setItem("w4a_flug",run.score); }catch(e){} }
    const o=document.getElementById("fo"); o.hidden=false;
    o.innerHTML='<p class="fly-big">'+why+'</p>'+(g?'<p>'+esc(g.ask[0])+': <b>'+esc(g.ask[1])+'</b></p>':'')+
      '<p>Punkte: <b>'+run.score+'</b>'+(rec?' 🎉 Neuer Rekord!':' · Rekord: '+best())+'</p><button class="btn btn-primary" id="fstart">Nochmals</button>';
    const ctx=document.getElementById("fc").getContext("2d");
    const b=document.getElementById("fstart"); b.onclick=()=>start(ctx); b.focus();
  }

  function draw(ctx,r){
    const ink=color("--ink"), line=color("--line"), paper=color("--paper"), acc=color("--blue");
    ctx.fillStyle=paper; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=line; ctx.lineWidth=1;
    for(let x=(-(r.t*0.6)%40);x<W;x+=40){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    ctx.font="600 15px system-ui,sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
    (r.gates||[]).forEach(g=>{
      ctx.fillStyle=ink;
      let y=0;
      g.gaps.forEach(([a,b])=>{ ctx.fillRect(g.x,y,WALL,a-y); y=b; });
      ctx.fillRect(g.x,y,WALL,H-y);
      g.gaps.forEach(([a,b],i)=>{
        const t=g.labels[i], w=ctx.measureText(t).width+18, cx=g.x+WALL/2, cy=(a+b)/2;
        ctx.fillStyle=paper; ctx.strokeStyle=ink; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.roundRect(cx-w/2,cy-15,w,30,8); ctx.fill(); ctx.stroke();
        ctx.fillStyle=ink; ctx.fillText(t,cx,cy+1);
      });
    });
    ctx.fillStyle=acc; ctx.beginPath(); ctx.arc(110,r.y,R,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=paper; ctx.beginPath(); ctx.arc(114,r.y-4,3.5,0,Math.PI*2); ctx.fill();
  }

  document.addEventListener("visibilitychange",()=>{ if(document.hidden && run && run.alive) end("Pause: Spiel beendet."); });
  function hook(){ const on=location.hash==="#spiel"; document.body.classList.toggle("on-game",on); if(on) view(); else stop(); }
  window.addEventListener("hashchange",hook);
  hook();
})();

/* Bedienelemente ordnen: Serie und Modus in die Kopfzeile, Musik als Leiste */
(function(){
  const bar=document.querySelector(".topbar-in"), tools=document.createElement("div");
  tools.className="top-tools";
  [".streak",".theme-btn"].forEach(q=>{ const el=document.querySelector(q); if(el) tools.appendChild(el); });
  if(bar) bar.appendChild(tools);
  const dock=document.createElement("div");
  dock.className="music-dock"; dock.setAttribute("role","group"); dock.setAttribute("aria-label","Musik");
  [".music-select","#musicBtn"].forEach(q=>{ const el=document.querySelector(q); if(el) dock.appendChild(el); });
  document.body.appendChild(dock);
})();
