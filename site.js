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
  // Selective, bounded text animation; accessible and honors reduced motion.
  function scramble(el){
    if(reduce.matches)return;
    if(el.dataset.revealed)return;
    el.dataset.revealed="1";
    const text=el.textContent;if(!text.trim())return;
    const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const start=performance.now(),duration=480;
    function step(now){
      const progress=Math.min(1,(now-start)/duration);
      if(progress>=1||reduce.matches){el.textContent=text;return;}
      const resolved=Math.floor(text.length*progress);
      el.textContent=Array.from(text,(c,i)=>i<resolved||!/[A-Z0-9]/i.test(c)?c:chars[Math.floor(Math.random()*chars.length)]).join("");
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if(!reduce.matches&&"IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{for(const x of entries){if(x.isIntersecting){observer.unobserve(x.target);scramble(x.target);}}},{threshold:.35});
    document.querySelectorAll("[data-scramble]").forEach(el=>observer.observe(el));
  }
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
