(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const content = window.BOARHOG_CONTENT || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  document.body.classList.add("js-ready");
  const menu = document.querySelector(".menu-toggle");
  const nav = byId("site-nav");
  function closeMenu() {nav?.classList.remove("open"); menu?.setAttribute("aria-expanded","false"); if(menu)menu.textContent="MENU +";}
  menu?.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));menu.textContent=open?"CLOSE −":"MENU +";
  });
  nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav?.classList.contains("open")){closeMenu();menu?.focus();}});
  // Same-site browser storage only; no analytics or outbound tracking.
  let returning=false;
  try {returning=localStorage.getItem("boarhog.visited")==="1";localStorage.setItem("boarhog.visited","1");}catch{}
  const status=byId("visitor-status");if(status)status.textContent=returning?"RETURNING VISITOR":"SESSION ACTIVE";
  const clocks=[
    ["pacific-clock","pacific-date","America/Los_Angeles"],
    ["eastern-clock","eastern-date","America/New_York"]
  ].map(([id,dateId,zone])=>({el:byId(id),date:byId(dateId),timeFormat:new Intl.DateTimeFormat("en-US",{timeZone:zone,hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),dateFormat:new Intl.DateTimeFormat("en-US",{timeZone:zone,month:"short",day:"numeric",year:"numeric",timeZoneName:"short"})}));
  const pacDate=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"numeric",day:"numeric"});
  function businessAge(now) {
    const parts=Object.fromEntries(pacDate.formatToParts(now).filter(p=>p.type!=="literal").map(p=>[p.type,Number(p.value)]));
    let years=parts.year-2012;
    if(parts.month<5||(parts.month===5&&parts.day<25))years--;
    const since=Date.UTC(2012+years,4,25);
    const days=Math.max(0,Math.floor((Date.UTC(parts.year,parts.month-1,parts.day)-since)/86400000));
    return {years:Math.max(0,years),days,fy:parts.year+(parts.month>=10?1:0),year:parts.year};
  }
  function time() {
    const now=new Date();
    for(const t of clocks){if(t.el)t.el.textContent=t.timeFormat.format(now);if(t.date)t.date.textContent=t.dateFormat.format(now);}
    const b=businessAge(now);
    if(byId("company-age"))byId("company-age").textContent=b.years+"Y "+String(b.days).padStart(3,"0")+"D";
    if(byId("company-age-clock"))byId("company-age-clock").textContent=clocks[0].timeFormat.format(now)+" PT";
    if(byId("copyright-year"))byId("copyright-year").textContent=b.year;
    if(byId("fiscal-year"))byId("fiscal-year").textContent="FY"+b.fy;
  }
  time();setInterval(time,1000);
  // BOARHOG V1.5 — word-sized overlays, using the personal site's staggered
  // decoding effect. Original text stays in the layout and accessibility tree.
  // No timers or DOM rewriting persist after an effect completes.
  const finePointer=matchMedia("(hover: hover) and (pointer: fine)");
  const glyphs="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const animations=new Map();
  const hasScrambled=new WeakSet();
  const isGlyph=c=>/[A-Za-z0-9]/.test(c);
  const randomGlyph=()=>glyphs[(Math.random()*glyphs.length)|0];

  function decodeText(el,duration=880,hover=false){
    if(reduce.matches||document.hidden||animations.has(el)||!el.getClientRects().length)return;
    // Do not overlap an animation on an ancestor/descendant.
    for(const owner of animations.keys())if(owner.contains(el)||el.contains(owner))return;
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()){
      const n=walker.currentNode;
      if(n.nodeValue.trim()&&/[A-Za-z0-9]/.test(n.nodeValue)&&
        !n.parentElement.closest('[aria-hidden="true"],.bh-decode-run,script,style'))nodes.push(n);
    }
    const replacements=[],pieces=[];
    for(const node of nodes){
      // One wrapper per text run preserves flex items (the nav, linked buttons,
      // and brand) and preserves spaces, nested emphasis and explicit line breaks.
      const run=document.createElement("span");
      run.className="bh-decode-run";
      for(const word of node.nodeValue.split(/(\s+)/)){
        if(!word)continue;
        if(!/[A-Za-z0-9]/.test(word)){run.append(word);continue;}
        const wrap=document.createElement("span"),original=document.createElement("span"),visual=document.createElement("span");
        wrap.className="bh-decode-word";
        original.className="bh-decode-original";original.textContent=word;
        visual.className="bh-decode-visual";visual.setAttribute("aria-hidden","true");
        visual.textContent=Array.from(word,c=>isGlyph(c)?randomGlyph():c).join("");
        wrap.append(original,visual);run.append(wrap);pieces.push({word,wrap,visual});
      }
      if(run.childNodes.length){node.replaceWith(run);replacements.push({run,node});}
    }
    if(!pieces.length)return;
    const state={frame:0,replacements};
    animations.set(el,state);
    const start=performance.now();
    let last=-Infinity;
    function finish(){
      if(state.frame)cancelAnimationFrame(state.frame);
      replacements.forEach(({run,node})=>{if(run.parentNode)run.replaceWith(node);});
      animations.delete(el);
    }
    state.finish=finish;
    function paint(now){
      const elapsed=now-start;
      if(elapsed>=duration||reduce.matches||document.hidden||!el.isConnected){finish();return;}
      if(now-last>=52){
        last=now;
        // A short per-word stagger, as on joeybulger.com. A hover is quick;
        // on scroll the longer left-to-right resolution feels more deliberate.
        const progress=Math.max(0,elapsed/duration);
        const count=Math.max(1,pieces.length-1);
        for(let i=0;i<pieces.length;i++){
          const {word,visual,wrap}=pieces[i];
          const amount=Math.max(0,Math.min(1,progress*1.25-(i/count)*.22));
          const resolved=Math.floor(word.length*amount);
          if(resolved>=word.length){wrap.classList.add("bh-decode-resolved");continue;}
          visual.textContent=Array.from(word,(c,j)=>isGlyph(c)&&j>=resolved?randomGlyph():c).join("");
        }
      }
      state.frame=requestAnimationFrame(paint);
    }
    state.frame=requestAnimationFrame(paint);
  }

  // Static headings and labels only. Dynamic market figures, clocks, body copy,
  // links' destinations, menu state, and the careers control remain functional.
  const introSelector="header .wordmark, header nav a, .hero h1, .hero .eyebrow, .hero .lead";
  const revealSelector="main h1:not(.hero h1), main h2, main h3, main .eyebrow:not(.hero .eyebrow), main .cap-category, main .section-head .lead";
  const hoverSelector="header .wordmark, header nav a, main .button, main h1, main h2, main h3, main .eyebrow, main .cap-category";
  const getTargets=selector=>Array.from(document.querySelectorAll(selector));
  function revealOnce(el,duration){
    if(hasScrambled.has(el)||reduce.matches||document.hidden||!el.getClientRects().length)return;
    hasScrambled.add(el);decodeText(el,duration);
  }
  function startDecrypt(){
    if(reduce.matches)return;
    for(const el of getTargets(introSelector)){
      const duration=el.matches("header nav a")?720:el.matches(".hero h1, .hero .lead")?1450:880;
      revealOnce(el,duration);
    }
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{
        for(const entry of entries)if(entry.isIntersecting&&!reduce.matches&&!document.hidden){
          revealOnce(entry.target,880);observer.unobserve(entry.target);
        }
      },{threshold:.22});
      for(const el of getTargets(revealSelector))observer.observe(el);
    }else for(const el of getTargets(revealSelector))revealOnce(el,880);
    for(const el of getTargets(hoverSelector)){
      el.addEventListener("pointerenter",()=>{if(finePointer.matches)decodeText(el,el.matches("header nav a, main .button")?360:520,true);});
      if(el.matches("header a, main .button"))el.addEventListener("focus",()=>decodeText(el,360,true));
    }
    // The mobile navigation may be hidden at load, so animate when opened.
    menu?.addEventListener("click",()=>{
      if(nav?.classList.contains("open"))for(const el of nav.querySelectorAll("a"))revealOnce(el,720);
    });
  }
  // Stop promptly when a tab goes to the background, or the visitor changes
  // accessibility preferences mid-animation. All original text is restored.
  const stopDecoding=()=>{for(const state of [...animations.values()])state.finish();};
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopDecoding();});
  reduce.addEventListener?.("change",()=>{if(reduce.matches)stopDecoding();});
  startDecrypt();
  const progress=byId("scroll-progress"),hero=document.querySelector(".hero"),photo=document.querySelector(".hero-photo");
  let queued=false;
  function scrollUpdate(){
    queued=false;
    const max=document.documentElement.scrollHeight-innerHeight;
    if(progress)progress.style.transform="scaleX("+Math.max(0,Math.min(1,max>0?scrollY/max:0))+")";
    if(photo&&hero&&!reduce.matches&&innerWidth>870){
      photo.style.transform="translateY("+Math.max(0,Math.min(45,scrollY*.075))+"px) scale(1.04)";
    }
  }
  addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(scrollUpdate);}},{passive:true});addEventListener("resize",scrollUpdate,{passive:true});scrollUpdate();
  document.querySelectorAll(".exp-filter").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll(".exp-filter").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    document.querySelectorAll(".experience-item").forEach(x=>{x.hidden=b.dataset.filter!=="all"&&x.dataset.platform!==b.dataset.filter;});
  }));
  // Permit only same-directory, plain filenames in editable public-content fields.
  const safeFile=(name,extensions)=>typeof name==="string"&&/^[a-zA-Z0-9][a-zA-Z0-9._ -]*$/.test(name)&&!name.includes("..")&&extensions.some(e=>name.toLowerCase().endsWith(e));
  document.querySelectorAll("[data-portrait]").forEach(panel=>{
    const key=panel.dataset.portrait, file=content.portraits?.[key];
    if(!safeFile(file,[".jpg",".jpeg",".webp",".png"]))return;
    const previous=panel.querySelector("img");
    if(previous?.getAttribute("src")===file)return;
    const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.alt=panel.parentElement.querySelector("h3")?.textContent||"Leadership portrait";
    img.addEventListener("load",()=>{previous?.remove();panel.querySelector(".initials")?.setAttribute("hidden","");panel.querySelector(".portrait-note")?.setAttribute("hidden","");});
    img.addEventListener("error",()=>img.remove());img.src=file;panel.append(img);
  });
  document.querySelectorAll("[data-document]").forEach(panel=>{
    const data=content.documents?.[panel.dataset.document];if(!data)return;
    if(data.title&&panel.querySelector("[data-document-title]"))panel.querySelector("[data-document-title]").textContent=data.title;
    if(data.description&&panel.querySelector("[data-document-description]"))panel.querySelector("[data-document-description]").textContent=data.description;
    if(!safeFile(data.file,[".pdf"]))return;
    const a=panel.querySelector("[data-document-link]");a.href=data.file;a.hidden=false;panel.querySelector("[data-document-status]").hidden=true;
  });
  // Public bulletin and newsletter listings are rendered as text, not HTML.
  const bulletin=byId("bulletin-list");
  if(bulletin&&Array.isArray(content.bulletin)&&content.bulletin.length){
    bulletin.replaceChildren();
    for(const entry of content.bulletin.slice(0,30)){
      if(!entry||!entry.title)continue;
      const article=document.createElement("article");article.className="bulletin";
      const date=document.createElement("p");date.className="micro";date.textContent=entry.date||"";
      const title=document.createElement("h3");title.textContent=entry.title;
      const body=document.createElement("p");body.textContent=entry.body||"";
      article.append(date,title,body);bulletin.append(article);
    }
  }
  const newsletters=byId("newsletter-list");
  if(newsletters&&Array.isArray(content.newsletters)&&content.newsletters.some(x=>safeFile(x?.file,[".pdf"]))){
    newsletters.replaceChildren();
    for(const entry of content.newsletters.slice(0,36)){
      if(!safeFile(entry?.file,[".pdf"]))continue;
      const article=document.createElement("article");article.className="newsletter-card";
      const titleText=entry.title||"Associate newsletter";
      if(safeFile(entry.cover,[".jpg",".jpeg",".webp",".png"])){
        const coverLink=document.createElement("a");coverLink.className="newsletter-cover";coverLink.href=entry.file;coverLink.target="_blank";coverLink.rel="noopener";coverLink.setAttribute("aria-label","View "+titleText+" (PDF)");
        const image=document.createElement("img");image.loading="lazy";image.decoding="async";image.alt=titleText+" cover";image.src=entry.cover;coverLink.append(image);article.append(coverLink);
      }
      const body=document.createElement("div");body.className="newsletter-body";
      const date=document.createElement("p");date.className="micro";
      date.textContent=(entry.date||"")+(Number.isInteger(entry.pages)&&entry.pages>0?" · "+entry.pages+" pages":"");
      const title=document.createElement("h3");title.textContent=titleText;
      const description=document.createElement("p");description.textContent=entry.description||"";
      const actions=document.createElement("div");actions.className="actions";
      const view=document.createElement("a");view.className="button";view.href=entry.file;view.target="_blank";view.rel="noopener";view.textContent="View PDF ↗";
      const download=document.createElement("a");download.className="button button-primary";download.href=entry.file;download.download="";download.textContent="Download ↓";
      actions.append(view,download);body.append(date,title);if(entry.description)body.append(description);body.append(actions);article.append(body);newsletters.append(article);
    }
  }
})();
