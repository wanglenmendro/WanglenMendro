/* Dunkelmodus und Probeprüfung */
(function(){
  const root=document.documentElement;
  const btn=document.createElement("button");
  btn.className="theme-btn"; btn.type="button";
  function paint(){ const d=root.dataset.theme==="dark"; btn.textContent=d?"☀️":"🌙"; btn.setAttribute("aria-label",d?"Heller Modus":"Dunkelmodus"); }
  btn.onclick=function(){
    root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
    try{ localStorage.setItem("w4a_theme",root.dataset.theme); }catch(e){}
    paint();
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
      const head=box.querySelector(".page-head");
      if(head) head.after(a); else box.prepend(a);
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
