(() => {
 "use strict";
 const byId=id=>document.getElementById(id);
 if(!byId("market"))return;
 const NAVY27="https://www.navy.mil/Press-Office/Press-Releases/display-pressreleases/Article/4464720/department-of-the-navy-releases-fy27-budget-request/";
 const DEFENSE="https://comptroller.war.gov/Portals/45/Documents/defbudget/FY2027/FY2027_Budget_Request_Overview_Book.pdf";
 const SEAPORT="https://files.gao.gov/reports/GAO-26-107889/index.html";
 const GSA="https://origin-www.gsa.gov/system/files/FY%202025%20GSA%20Annual%20Performance%20Report%20%28APR%29%2005-13-26.pdf";
 const FED="https://files.gao.gov/reports/GAO-26-108615/index.html";
 // Values are billions of USD, rounded as published. Types describe the reported measure.
 // Update with verified public sources only. No Boarhog-specific financial figures.
 const market={
 navy:{name:"Department of the Navy",note:"Includes Navy and Marine Corps. Budget requests are not enacted amounts or contract obligations.",points:[
  {year:2024,value:255.8,type:"President's budget request",source:"https://www.secnav.navy.mil/fmc/fmb/Documents/24pres/Budget_Highlights_Book.pdf"},
  {year:2025,value:257.6,type:"President's budget request",source:"https://www.secnav.navy.mil/fmc/fmb/Documents/25pres/Highlights_Book.pdf"},
  {year:2026,value:292.2,type:"Combined discretionary & mandatory request",source:"https://www.secnav.navy.mil/fmc/fmb/Documents/26pres/Highlights_Book.pdf"},
  {year:2027,value:377.5,type:"President's budget request",source:NAVY27}
 ]},
 defense:{name:"Department of Defense / War",note:"FY25 actuals, FY26 enacted and FY27 request from the FY27 overview. Includes discretionary, mandatory and supplemental amounts as reported; not contract awards.",points:[
  {year:2025,value:861.9,type:"Budget actuals",source:DEFENSE},
  {year:2026,value:1009.1,type:"Enacted budget",source:DEFENSE},
  {year:2027,value:1450,type:"President's budget request",source:DEFENSE}
 ]},
 seaport:{name:"NAVSEA professional support services",note:"GAO reported about $21B obligated on NAVSEA professional-support task orders FY2019–FY2024. NAVSEA subset; not total Navy SeaPort ceiling, annual expenditure or Boarhog awards.",aggregate:true,points:[
  {year:2024,period:"FY19–24",value:21,type:"Approximate cumulative task-order obligations",source:SEAPORT}
 ]},
 gsa:{name:"GSA Multiple Award Schedule",note:"Government-wide MAS sales reported in GSA's annual performance report; not Boarhog sales.",points:[
  {year:2021,value:39.75,type:"MAS sales",source:GSA},
  {year:2022,value:40.96,type:"MAS sales",source:GSA},
  {year:2023,value:45.52,type:"MAS sales",source:GSA},
  {year:2024,value:51.50,type:"MAS sales",source:GSA},
  {year:2025,value:52.53,type:"MAS sales",source:GSA}
 ]},
 federal:{name:"Federal contracts",note:"Nominal government-wide contract obligations from GAO Table 1, USAspending data as of April 2026. Excludes grant obligations and leases.",points:[
  {year:2024,value:756.18,type:"Contract obligations",source:FED},
  {year:2025,value:792.77,type:"Contract obligations",source:FED}
 ]}
 };
 const tabs=[...document.querySelectorAll(".market-tab")],chart=byId("market-chart"),amount=byId("market-amount");
 const check=byId("scenario-enable"),range=byId("scenario-rate"),rateLabel=byId("scenario-value"),scenario=byId("scenario-control"),table=byId("market-table");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 let category="navy",currentIndex=market.navy.points.length-1,shown=377.5,animation=0;
 const fmt=v=>"$"+v.toLocaleString("en-US",{maximumFractionDigits:2,minimumFractionDigits:0})+"B";
 const period=p=>p.period||"FY"+p.year;
 function animate(value,animateIt=true){
  cancelAnimationFrame(animation);
  if(!animateIt||reduced.matches){shown=value;amount.textContent=fmt(value);return;}
  const start=performance.now(),from=shown;
  const step=now=>{const p=Math.min(1,(now-start)/740);shown=from+(value-from)*(1-Math.pow(1-p,3));amount.textContent=fmt(shown);if(p<1)animation=requestAnimationFrame(step);else{shown=value;amount.textContent=fmt(value);}};
  animation=requestAnimationFrame(step);
 }
 function getPoints(){
  const m=market[category],points=m.points.slice();
  const rate=Number(range.value)/100;
  if(check.checked&&!m.aggregate){
   const b=points.at(-1);
   for(let i=1;i<=3;i++)points.push({year:b.year+i,value:Math.round(b.value*Math.pow(1+rate,i)*100)/100,type:"Illustrative scenario (not official)",source:b.source,scenario:true});
  }
  return points;
 }
 function render(animateIt=true){
  const m=market[category],points=getPoints();
  currentIndex=Math.max(0,Math.min(currentIndex,points.length-1));
  const selected=points[currentIndex];
  byId("metric-title").textContent=m.name+" · "+period(selected);
  byId("metric-type").textContent=selected.type;
  byId("metric-note").textContent=selected.scenario?"Hypothetical annual change from the latest published baseline. Not government projections or company revenue.":m.note;
  const source=byId("market-source");source.href=selected.source;source.textContent=selected.scenario?"Published baseline source ↗":"Official source ↗";
  animate(selected.value,animateIt);chart.replaceChildren();table.replaceChildren();
  const max=Math.max(...points.map(p=>p.value));
  for(let i=0;i<points.length;i++){
   const p=points[i],button=document.createElement("button");button.type="button";button.className="chart-bar"+(p.scenario?" scenario":"");
   button.setAttribute("aria-label",period(p)+": "+fmt(p.value)+", "+p.type);button.setAttribute("aria-pressed",String(i===currentIndex));button.title=period(p)+" "+fmt(p.value);
   const v=document.createElement("span");v.className="bar-amount";v.textContent=fmt(p.value);
   const bar=document.createElement("span");bar.className="bar";bar.style.height=(Math.max(5,p.value/max*102))+"px";bar.setAttribute("aria-hidden","true");
   const y=document.createElement("span");y.className="bar-year";y.textContent=(p.period||"FY"+String(p.year).slice(2))+(p.scenario?"*":"");
   button.append(v,bar,y);button.addEventListener("click",()=>{currentIndex=i;render();chart.children[i]?.focus({preventScroll:true});});chart.append(button);
   const tr=document.createElement("tr");for(const s of [period(p),fmt(p.value),p.type]){const td=document.createElement("td");td.textContent=s;tr.append(td);}table.append(tr);
  }
 }
 tabs.forEach(b=>b.addEventListener("click",()=>{
   category=b.dataset.metric;if(!market[category])return;
   tabs.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
   currentIndex=market[category].points.length-1;check.checked=false;range.disabled=true;scenario.hidden=!!market[category].aggregate;scenario.open=false;render();
 }));
 check.addEventListener("change",()=>{range.disabled=!check.checked;currentIndex=check.checked?getPoints().length-1:market[category].points.length-1;render();});
 range.addEventListener("input",()=>{const r=Number(range.value);rateLabel.textContent=(r>=0?"+":"")+r.toFixed(1)+"%";if(check.checked){currentIndex=getPoints().length-1;render(false);}});
 render(false);
})();
