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
    if(byId("years-metric"))byId("years-metric").textContent=b.years+"+";
    if(byId("company-age-clock"))byId("company-age-clock").textContent=clocks[0].timeFormat.format(now)+" PT";
    if(byId("copyright-year"))byId("copyright-year").textContent="2027";
    if(byId("fiscal-year"))byId("fiscal-year").textContent="FY"+b.fy;
  }
  time();setInterval(time,1000);
  // BOARHOG V1.6 — subtle word-sized overlays, using the personal site's staggered
  // decoding effect. Original text stays in the layout and accessibility tree.
  // No timers or DOM rewriting persist after an effect completes.
  const glyphs="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const animations=new Map();
  const hasScrambled=new WeakSet();
  const isGlyph=c=>/[A-Za-z0-9]/.test(c);
  const randomGlyph=()=>glyphs[(Math.random()*glyphs.length)|0];

  function decodeText(el,duration=1050){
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
        visual.textContent=word;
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
      if(now-last>=70){
        last=now;
        // Only a small moving window of glyphs changes, leaving the title legible.
        const progress=Math.max(0,Math.min(1,elapsed/duration));
        const total=pieces.reduce((sum,p)=>sum+p.word.length,0);
        const position=progress*(total+5)-2;
        let startIndex=0;
        for(const piece of pieces){
          const {word,visual,wrap}=piece;
          const offset=startIndex;
          startIndex+=word.length;
          if(position>startIndex+2){wrap.classList.add("bh-decode-resolved");continue;}
          visual.textContent=Array.from(word,(c,j)=>isGlyph(c)&&Math.abs(offset+j-position)<2.4?randomGlyph():c).join("");
        }
      }
      state.frame=requestAnimationFrame(paint);
    }
    state.frame=requestAnimationFrame(paint);
  }

  // Static headings and labels only. Clocks and body copy,
  // links' destinations, menu state, and the careers control remain functional.
  const introSelector=".hero h1";
  const revealSelector="main h1:not(.hero h1), #capabilities h2, #experience h2, #careers h2, #leadership h2, #contact h2, #resources-heading, #partners-heading, #community-heading, #newsletters h2";
  const getTargets=selector=>Array.from(document.querySelectorAll(selector));
  function revealOnce(el,duration){
    if(hasScrambled.has(el)||reduce.matches||document.hidden||!el.getClientRects().length)return;
    hasScrambled.add(el);decodeText(el,duration);
  }
  function startDecrypt(){
    if(reduce.matches)return;
    for(const el of getTargets(introSelector))revealOnce(el,1800);
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{
        for(const entry of entries)if(entry.isIntersecting&&!reduce.matches&&!document.hidden){
          revealOnce(entry.target,entry.target.matches("h1")?1800:1050);observer.unobserve(entry.target);
        }
      },{threshold:.22});
      for(const el of getTargets(revealSelector))observer.observe(el);
    }else for(const el of getTargets(revealSelector))revealOnce(el,1050);
  }
  // Stop promptly when a tab goes to the background, or the visitor changes
  // accessibility preferences mid-animation. All original text is restored.
  const stopDecoding=()=>{for(const state of [...animations.values()])state.finish();};
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopDecoding();});
  reduce.addEventListener?.("change",()=>{if(reduce.matches)stopDecoding();});
  startDecrypt();
  const progress=byId("scroll-progress"),hero=document.querySelector(".hero"),photo=document.querySelector(".hero-photo");
  const homeNav=document.body.dataset.page==="home"?Array.from(nav?.querySelectorAll("a[href^='index.html#']")||[]).map(a=>({a,section:byId(a.getAttribute("href").split("#")[1])})).filter(x=>x.section):[];
  function updateActiveNav(){
    if(!homeNav.length)return;
    const header=document.querySelector(".site-header");
    const line=(header?.getBoundingClientRect().height||76)+65;
    let active=null;
    for(const pair of homeNav)if(pair.section.getBoundingClientRect().top<=line)active=pair;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-4&&scrollY>0)active=homeNav[homeNav.length-1];
    for(const pair of homeNav){if(pair===active)pair.a.setAttribute("aria-current","location");else pair.a.removeAttribute("aria-current");}
  }
  let queued=false;
  function scrollUpdate(){
    queued=false;
    updateActiveNav();
    const header=document.querySelector(".site-header");
    if(header)document.documentElement.style.setProperty("--progress-top",header.getBoundingClientRect().height+"px");
    const max=document.documentElement.scrollHeight-innerHeight;
    if(progress)progress.style.transform="scaleX("+Math.max(0,Math.min(1,max>0?scrollY/max:0))+")";
    if(photo&&hero&&!reduce.matches&&innerWidth>870){
      photo.style.transform="translateY("+Math.max(0,Math.min(45,scrollY*.075))+"px) scale(1.04)";
    }
  }
  addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(scrollUpdate);}},{passive:true});addEventListener("resize",scrollUpdate,{passive:true});scrollUpdate();
  // Copy exact public contracting identifiers without outbound services.
  function legacyCopy(value){
    const active=document.activeElement, field=document.createElement("textarea");
    field.value=value;field.readOnly=true;field.className="copy-fallback";
    document.body.append(field);field.select();field.setSelectionRange(0,field.value.length);
    let ok=false;
    try{ok=document.execCommand("copy");}catch{}
    field.remove();active?.focus({preventScroll:true});return ok;
  }
  const copyTimers=new WeakMap();
  document.querySelectorAll("[data-copy]").forEach(button=>button.addEventListener("click",async()=>{
    const value=button.dataset.copy,label=button.querySelector(".copy-label"),status=byId("copy-status");
    let ok=false;
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);ok=true;}}catch{}
    if(!ok)ok=legacyCopy(value);
    clearTimeout(copyTimers.get(button));
    label.textContent=ok?"Copied":"Unavailable";
    button.classList.toggle("copied",ok);
    if(status)status.textContent=ok?value+" copied to clipboard.":"Clipboard unavailable. Select and copy "+value+" manually.";
    copyTimers.set(button,setTimeout(()=>{label.textContent="Copy";button.classList.remove("copied");},2200));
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
      const view=document.createElement("a");view.className="button";view.href=entry.file;view.target="_blank";view.rel="noopener";view.textContent="Preview PDF ↗";
      const download=document.createElement("a");download.className="button button-primary";download.href=entry.file;download.download="";download.textContent="Download PDF ↓";
      actions.append(view,download);body.append(date,title);if(entry.description)body.append(description);body.append(actions);article.append(body);newsletters.append(article);
    }
  }
})();
