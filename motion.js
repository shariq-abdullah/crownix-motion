"use strict";
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const clamp = (n,min=0,max=1) => Math.min(max,Math.max(n,min));
const less = matchMedia("(prefers-reduced-motion: reduce)");
const portrait = matchMedia("(max-aspect-ratio: 4/5)");
const demo = $("#demo"), reel = $("#reel");
const saveData = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType||"");
let moving=!less.matches;
function asset(id){return "art/"+id+"-sm.mp4"}
function playbackButton(button,title,playing) {
 const label=(playing?"Pause ":"Play ")+title;
 $("use",button).setAttribute("href",playing?"#pause":"#play");
 button.setAttribute("aria-label",label);
 button.title=label;
}

const features=[
 ["Software built<br>around the way<br>you work","We build custom applications and automate workflows with AI and UiPath.","Explore services","#services"],
 ["From inbox<br>to SAP without<br>retyping","UiPath bots check invoices against purchase orders and flag exceptions for your team.","Explore RPA","services/rpa.html"],
 ["Find answers<br>in your business<br>data","Give your team an AI assistant that finds answers in company documents and cites its sources.","Explore AI","services/ai.html"]
];
const hero=$("#home"), movie=$(".visual video"), copy=$("#pitch"),primary=$("#primary"),advance=$("#carousel-motion");
const slides=$$(".visual",hero), tabs=$$(".segment",hero);
let selected=0,elapsed=0,active=moving&&!saveData,visible=false,last=0,loop=0;
function present(){
 return visible&&!document.hidden&&!$("dialog[open]")&&!$("#nav.open")&&!$("#nav .trigger[aria-expanded=true]");
}
function runCover(){
 const run=present()&&active;
 hero.classList.toggle("frozen",!run);
 if(run&&selected===0){
   const source=portrait.matches?"art/portrait.mp4":"art/aperture.mp4";
   if(movie.getAttribute("src")!==source){
     movie.classList.remove("ready");
     movie.muted=true;movie.src=source;
   }
   if(movie.paused)movie.play().catch(()=>{/* Keep the matching still on autoplay restrictions. */});
 }else movie.pause();
 if(run&&!loop){last=performance.now();loop=requestAnimationFrame(cycle)}
 if(!run&&loop){cancelAnimationFrame(loop);loop=0}
}
movie.addEventListener("playing",()=>movie.classList.add("ready"));
movie.addEventListener("error",()=>movie.classList.remove("ready"));
function syncSlide(){
 playbackButton(advance,"slideshow",active);
 hero.style.setProperty("--progress",active?String(elapsed/12000):"1");
 runCover();
}
function chooseSlide(i,manual=false){
 selected=(i+slides.length)%slides.length;elapsed=0;
 if(manual)active=false;
 const [headline,message,cta,url]=features[selected];
 slides.forEach((el,k)=>el.classList.toggle("active",selected===k));
 tabs.forEach((el,k)=>el.setAttribute("aria-pressed",String(selected===k)));
 $("h1",copy).innerHTML=headline+'<span>.</span>';
 $("p",copy).textContent=message;
 $("span",primary).textContent=cta;primary.href=url;
 if(manual)$("#announcement").textContent=headline.replaceAll("<br>"," ")+". "+message;
 if(moving)copy.animate([{transform:"translateY(14px)",opacity:.16},{transform:"none",opacity:1}],{duration:570,easing:"cubic-bezier(.22,.66,.25,1)"});
 syncSlide();
}
function cycle(now){
 if(!primary.matches(":focus-visible,:hover")){
    elapsed+=Math.min(now-last,100);
    if(elapsed>=12000)chooseSlide(selected+1);
    hero.style.setProperty("--progress",String(elapsed/12000));
 }
 last=now;loop=requestAnimationFrame(cycle);
}
tabs.forEach((b,i)=>b.onclick=()=>chooseSlide(i,true));
$("#prev").onclick=()=>chooseSlide(selected-1,true);
$("#next").onclick=()=>chooseSlide(selected+1,true);
advance.onclick=()=>{active=!active;syncSlide()};
portrait.addEventListener("change",runCover);
less.addEventListener("change",()=>{moving=!less.matches;active=moving&&!saveData;syncSlide()});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;runCover()}).observe(hero);
const overlays=new MutationObserver(runCover);
for(const el of $$("dialog,#nav,.trigger"))overlays.observe(el,{attributes:true,attributeFilter:["open","class","aria-expanded"]});
syncSlide();
let touchStart;
hero.addEventListener("touchstart",e=>{
 touchStart=e.touches.length===1&&!e.target.closest("button,a")?e.touches[0]:null;
},{passive:true});
hero.addEventListener("touchend",e=>{
 if(!touchStart)return;
 const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY;
 if(Math.abs(dx)>48 && Math.abs(dx)>1.6*Math.abs(dy))chooseSlide(selected+(dx>0?-1:1),true);
 touchStart=null;
},{passive:true});
hero.addEventListener("touchcancel",()=>touchStart=null);
hero.addEventListener("keydown",e=>{
 if(["ArrowLeft","ArrowRight"].includes(e.key)){
   e.preventDefault();chooseSlide(selected+(e.key==="ArrowLeft"?-1:1),true);
 }
});
const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
   if(moving)entry.target.animate([{transform:"translateY(18px)",opacity:.4},{transform:"none",opacity:1}],{duration:610,easing:"cubic-bezier(.21,.71,.28,1)"});
   reveal.unobserve(entry.target);
 }
},{threshold:.04});
$$(".story,.service-grid article,.about,.industry-body,.queue").forEach(el=>reveal.observe(el));
// Sample previews never collect personal or farm information.
const jobExamples=[
 ["Product designer",["Figma","Prototyping","UX"]],
 ["Frontend developer",["React","TypeScript","CSS"]],
 ["Automation developer",["UiPath","Excel","APIs"]]
];
const fields=[
 ["North","Wheat","8 acres","Flowering",48400],
 ["East","Maize","5 acres","Seedling",17300],
 ["South","Chickpea","4 acres","Pod fill",12800]
];
const preview=$(".demo-content");
function example(kind){
 const jobs=kind==="jobs";
 const labels=jobs?["Design","Frontend","Automation"]:fields.map(f=>f[0]);
 preview.dataset.kind=kind;
 preview.innerHTML='<h2 id="demo-title">'+(jobs?"JobHunter AI":"SmartAgri")+'</h2><p>'+
  (jobs?"Choose a sample CV to see which role best fits its skills.":"Choose a field to see its crop, growth stage and recorded costs.")+
  '</p><fieldset><legend>'+(jobs?"Sample CV":"Field")+'</legend>'+labels.map((title,i)=>
  '<label><input type="radio" name="choice" value="'+i+'" '+(i===0?'checked':'')+'><span>'+title+'</span></label>').join("")+
  '</fieldset><div class="result" aria-live="polite"></div><small>Interactive preview with sample data.</small>';
 const result=$(".result",preview);
 function select(){
   const idx=Number($("input:checked",preview).value);
   if(jobs){
     const [title,skills]=jobExamples[idx];
     result.innerHTML='<h3>'+title+'</h3><p>Remote · Full time</p><dl><dt>Required skills matched</dt><dd>'+skills.length+' of 3</dd></dl><p>'+skills.join(" · ")+'</p>';
   }else{
     const [name,crop,area,stage,cost]=fields[idx];
     result.innerHTML='<h3>'+name+' field</h3><dl><dt>Crop</dt><dd>'+crop+'</dd><dt>Area</dt><dd>'+area+'</dd><dt>Growth stage</dt><dd>'+stage+'</dd><dt>Costs to date</dt><dd>PKR '+cost.toLocaleString("en-US")+'</dd></dl>';
   }
   if(moving) result.animate([{transform:"translateY(6px)",opacity:.6},{transform:"none",opacity:1}],{duration:280});
 }
 $("fieldset",preview).onchange=select;
 select();
 demo.showModal();
 runCover();
}
$$("[data-project]").forEach(button=>button.onclick=()=>example(button.dataset.project));
for(const dialog of [demo,reel]){
 $(".close",dialog).onclick=()=>dialog.close();
 dialog.addEventListener("click",evt=>{if(evt.target===dialog)dialog.close()});
 dialog.addEventListener("close",runCover);
}

// Silent 24-second typographic film. All cuts share one seekable clock.
const controls=$("#toggle-reel"), progress=$("#scrubber"), clock=$("#clock"), chapters=$("#chapters");
let playing=false, position=0, start=0, raf=0, lastCut=-1;
const duration=24;
const card = key=>'<div class="mock-stage '+key+'">'+$("#reel-"+key).innerHTML+'</div>';
const film=[
 [0,"hero-cut","<h2>Software<br><em>in motion.</em></h2>","knot"],
 [3.5,"product-cut","<h2>Find a role <em>that fits.</em></h2>"+card("jobs")],
 [8,"product-cut","<h2>Follow each <em>field.</em></h2>"+card("farm")],
 [12.5,"workflow",'<h2>RPA <em>in action.</em></h2><div class="process"><span>Invoice</span><i></i><span>Read</span><i></i><span>Record</span></div>'],
 [16.5,"hero-cut","<h2>Built in<br><em>Islamabad.</em></h2>","ember"],
 [20.5,"brand-cut",'<svg><use href="#mark"/></svg><h2>Crownix</h2><p>Technologies</p>']
];
film.forEach(([s,style,html,id])=>{
 const el=document.createElement("div");
 el.hidden=true;
 el.className="scene "+style;
 el.innerHTML=(id?'<video muted playsinline loop disablepictureinpicture poster="art/'+id+'.webp" data-id="'+id+'"></video>':'')+html;
 chapters.append(el);
});
const cuts=$$(".scene");
function stamp(sec){return "00:"+String(Math.floor(sec)).padStart(2,"0")}
function frame(seek=false){
 const idx=film.findLastIndex(row=>row[0]<=position);
 const el=cuts[idx], vid=$("video",el);
 const t=position-film[idx][0], fraction=t/((film[idx+1]?.[0]||duration)-film[idx][0]);
 if(lastCut!==idx){
   if(lastCut>=0){cuts[lastCut].hidden=true;$("video",cuts[lastCut])?.pause()}
   el.hidden=false;lastCut=idx;seek=true;
 }
 if(vid){
   if(!vid.getAttribute("src")){vid.muted=true;vid.src=asset(vid.dataset.id)}
   if(seek)vid.currentTime=t;
   if(playing && vid.paused)vid.play().catch(()=>{});
   if(!playing)vid.pause();
   vid.style.transform="scale("+(1.1+.58*fraction)+") rotate("+(fraction*13)+"deg)";
 }
 const ring=$(".ring",el);
 if(ring){ring.style.animation="none";ring.style.strokeDashoffset=80*Math.pow(1-clamp(t/2.4),3)}
 const heading=$("h2",el);
 const factor=1-Math.pow(1-clamp(t/.67),4);
 heading.style.transform="translateY("+(1-factor)*7+"vh) scale("+(.90+factor*.1+fraction*.036)+")";
 heading.style.opacity=.18+factor*.82;
 const mock=$(".mock-stage",el);
 if(mock)mock.style.transform="translate("+Math.pow(1-clamp(t/.92),3)*70+"vw,"+Math.sin(fraction*Math.PI*2)*1.5+"vh) rotate("+(8-15*fraction)+"deg)";
 $$(".process span,.process i",el).forEach((v,i)=>{
   const f=1-Math.pow(1-clamp((t-.35-i*.41)/.65),3);
   v.style.opacity=f;v.style.transform="translateY("+(1-f)*34+"px)";
 });
 progress.value=position;
 progress.style.setProperty("--seek",position/duration*100+"%");
 progress.setAttribute("aria-valuetext",stamp(position)+" of 00:24");
 clock.textContent=stamp(position)+" / 00:24";
}
function animateReel(t){
 if(!playing)return;
 position=clamp((t-start)/1000,0,duration);
 if(position>=duration){play(false);return}
 frame();
 raf=requestAnimationFrame(animateReel);
}
function play(on){
 cancelAnimationFrame(raf);
 if(on && position>=duration)position=0;
 playing=on;playbackButton(controls,"showreel",on);
 if(!on && position>=duration){controls.title="Replay showreel";controls.setAttribute("aria-label","Replay showreel")}
 start=performance.now()-position*1000;
 frame(true);
 if(on)raf=requestAnimationFrame(animateReel);
}
function seek(sec){position=clamp(sec,0,duration);start=performance.now()-position*1000;frame(true)}
progress.oninput=()=>seek(Number(progress.value));
controls.onclick=()=>play(!playing);
chapters.onclick=()=>play(!playing);
$("#watch").onclick=()=>{
 position=0;reel.showModal();runCover();play(true);
};
reel.addEventListener("keydown",evt=>{
 if(evt.code==="Space" && !evt.target.closest("button")){evt.preventDefault();play(!playing)}
 if(evt.target!==progress && (evt.key==="ArrowLeft"||evt.key==="ArrowRight")){
   evt.preventDefault();seek(position+(evt.key==="ArrowRight"?2:-2))
 }
});
reel.addEventListener("close",()=>play(false));
document.addEventListener("visibilitychange",()=>{
 if(document.hidden && playing)play(false);
 runCover();
});

const panels=$$(".industry-choices button");
const examples=[["finance","Finance & accounting","Check invoices before posting","Compare invoice records with purchase orders and send mismatches to a finance manager before they reach the accounting system.","invoice","Try the invoice demo"],["retail","Retail & e-commerce","Keep orders and stock in sync","Connect online orders with warehouse stock. When an item is unavailable, staff can spot the affected orders and offer a replacement before dispatch.","commerce","Explore e-commerce"],["agriculture","Agriculture","Compare costs across fields","Bring expenses and crop stages into a single view so farm managers can compare fields and decide which crop needs attention.","farm","Try SmartAgri"],["recruitment","Recruitment & HR","Match skills to vacancies","Compare the skills in a CV with role requirements and show the reasons behind each match so recruiters can make the final decision.","jobs","Try JobHunter AI"]];
function chooseIndustry(i){
 if(i<0||i>=panels.length)return;
 $("#sector-photo").src="art/"+["city","chip","harvest","developer"][i]+".webp";
 panels.forEach((p,j)=>p.setAttribute("aria-pressed",String(i===j)));
 const [,,heading,details,target,action]=examples[i];
 const root=$("#usecase");
 $("h3",root).textContent=heading;
 $("p",root).textContent=details;
 const demoAction=target==="jobs"||target==="farm";
 const link=document.createElement(demoAction?"button":"a");
 link.textContent=action;
 link.className="text-link";
 if(demoAction){link.onclick=()=>example(target);link.setAttribute("aria-haspopup","dialog")}
 else link.href=target==="invoice"?"#invoice":"services/"+target+".html";
 $(".text-link",root).replaceWith(link);
 if(moving)root.animate([{opacity:.3,transform:"translateX(9px)"},{opacity:1,transform:"none"}],{duration:370});
}
function industryAtHash(){chooseIndustry(panels.findIndex(p=>"#"+p.id===location.hash))}
panels.forEach((p,i)=>p.onclick=()=>{
 chooseIndustry(i);history.replaceState(null,"","#"+p.id);
 if(innerWidth<=760&&$("#usecase").getBoundingClientRect().bottom>innerHeight) {
   $(".industry-choices").scrollIntoView({block:"start"});
 }
});
$$('a[href^="#industry-"]').forEach(a=>a.addEventListener("click",()=>chooseIndustry(panels.findIndex(p=>"#"+p.id===a.hash))));
window.addEventListener("hashchange",industryAtHash);
industryAtHash();

function projectAtHash(){
 if(demo.open||reel.open)return;
 if(location.hash==="#jobhunter"||location.hash==="#smartagri")example(location.hash==="#jobhunter"?"jobs":"farm");
 if(location.hash==="#showreel")$("#watch").click();
}
for(const dialog of [reel,demo])dialog.addEventListener("close",()=>{
 if(["#jobhunter","#smartagri","#showreel"].includes(location.hash))history.replaceState(null,"",location.pathname+location.search);
});
addEventListener("hashchange",projectAtHash);
projectAtHash();
