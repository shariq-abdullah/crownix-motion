"use strict";
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const clamp = (n,min=0,max=1) => Math.min(max,Math.max(n,min));
const less = matchMedia("(prefers-reduced-motion: reduce)");
const body = document.body;
const cover=$(".sculpture");
const movie = $(".object"), sculpt = $("#sculpt"), pauseButton = $(".motion");
const demo = $("#demo"), reel = $("#reel");
const supportsMp4 = !!movie.canPlayType('video/mp4; codecs="avc1.42E01E"');
const small = matchMedia("(max-width: 680px)").matches || navigator.connection?.saveData;
function asset(id) {
  return "art/" + id + (supportsMp4 ? (small ? "-sm.mp4" : ".mp4") : ".webm");
}
function playbackButton(button,title,playing) {
  const label = (playing ? "Pause " : "Play ") + title;
  $("use",button).setAttribute("href",playing ? "#pause" : "#play");
  button.setAttribute("aria-label",label);
  button.title=label;
}
// The loop is a pre-rendered 3D model. A drag steps through its turntable frames.
let moving=!less.matches, visible=false, drag=null, scene="knot", playId=0;
movie.muted=true;
function inPage(){return !document.hidden && !demo.open && !reel.open}
function runCover(){
  const id=++playId;
  body.classList.toggle("still",!moving);
  playbackButton(pauseButton,"motion",moving);
  if(!moving || !visible || !inPage() || drag){
    movie.pause();
    return;
  }
  if (!movie.getAttribute("src")) movie.src=asset(scene);
  movie.playbackRate=.79;
  movie.play().catch(err=>{
    if(id!==playId || err.name==="AbortError")return;
    moving=false;
    runCover();
  });
}
pauseButton.addEventListener("click",()=>{moving=!moving;runCover()});
less.addEventListener("change",()=>{moving=!less.matches;runCover()});
new IntersectionObserver(([v])=>{visible=v.isIntersecting;runCover()}).observe(cover);
function switchScene(btn) {
  const next=btn.dataset.object;
  if(scene===next)return;
  const old=movie.cloneNode(false);
  old.removeAttribute("src");
  old.removeAttribute("autoplay");
  sculpt.appendChild(old);
  scene=next;
  body.dataset.scene=scene;
  $$(".choices button").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
  sculpt.setAttribute("aria-label",btn.getAttribute("aria-label")+". Drag horizontally to turn.");
  movie.pause();
  movie.removeAttribute("src");
  movie.poster="art/"+scene+".webp";
  movie.load();
  if(moving&&!less.matches){
    old.animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(.78) rotate(-12deg)"}],{duration:380,fill:"both",easing:"ease-in"}).onfinish=()=>old.remove();
    movie.animate([{opacity:0,transform:"scale(.86) rotate(13deg)"},{opacity:1,transform:"none"}],{duration:650,easing:"cubic-bezier(.19,.74,.25,1)"});
  }else old.remove();
  runCover();
}
$$("[data-object]").forEach(btn=>btn.addEventListener("click",()=>switchScene(btn)));
sculpt.addEventListener("pointerdown",e=>{
  if(!e.isPrimary || e.button!==0)return;
  sculpt.setPointerCapture(e.pointerId);
  drag={start:e.clientX,time:movie.currentTime,id:e.pointerId};
  if(!movie.getAttribute("src")){movie.preload="auto";movie.src=asset(scene)}
  runCover();
});
sculpt.addEventListener("pointermove",e=>{
  if(!drag || drag.id!==e.pointerId || !movie.duration)return;
  const duration=movie.duration;
  let target=(drag.time+(e.clientX-drag.start)*duration/sculpt.clientWidth)%duration;
  movie.currentTime=(target+duration)%duration;
});
sculpt.addEventListener("lostpointercapture",()=>{drag=null;runCover()});
runCover();

// Service contours are drawn from closed parametric curves, one family per service.
const wire=$("#wire"), panels=$$(".industry-choices button");
let service=0, wireOn=false, time=0, lastFrame=0;
const paths=Array.from({length:34},()=>{
  const p=document.createElementNS("http://www.w3.org/2000/svg","path");
  p.setAttribute("fill","none");
  wire.appendChild(p);return p;
});
function contours(){
  paths.forEach((p,i)=>{
    const q=i/(paths.length-1),spin=q*2.9+time;
    let d="";
    for(let j=0;j<=88;j++){
      const a=j/88*2*Math.PI;
      const r=1+.085*Math.cos((service+2)*a+spin);
      const x=Math.cos(a)*r*(service===1?114:83);
      const y=Math.sin(a)*r*(service===2?34:70);
      const u=.7*Math.sin(spin)+q;
      const dx=250+236*(q-.5)+x*Math.cos(u)-y*Math.sin(u);
      const dy=150+39*Math.sin(q*5.5+time+service)+x*Math.sin(u)+y*Math.cos(u);
      d+=(j?"L":"M")+dx.toFixed(1)+" "+dy.toFixed(1);
    }
    p.setAttribute("d",d+"Z");
  });
}
new IntersectionObserver(([e])=>{wireOn=e.isIntersecting}).observe(wire);
function tick(t){
  if(wireOn && moving && inPage() && t-lastFrame>40){
    time+=Math.min(t-lastFrame,60)/1800;lastFrame=t;contours();
  }
  requestAnimationFrame(tick);
}
contours();requestAnimationFrame(tick);
const reveal=new IntersectionObserver(entries=>{
 for (let entry of entries) if(entry.isIntersecting) {
   if(moving && !less.matches)entry.target.animate([{transform:"translateY(38px)",opacity:.15},{transform:"translateY(0)",opacity:1}],{duration:850,easing:"cubic-bezier(.17,.84,.32,1)"});
   reveal.unobserve(entry.target);
 }
},{threshold:.06});
$$(".areas article,.projects article,.about .split,.queue,footer h2").forEach(el=>reveal.observe(el));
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
const card = key=>'<div class="mock-stage '+key+'">'+$(".project-view."+key).innerHTML.split('<span class="try">')[0]+'</div>';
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
// The carousel only advances while it is visible.
const features=[["city","Enterprise software","for the AI era.","We build custom applications and use AI and robotic process automation (RPA) to reduce repetitive work.","Explore services","#services","Software engineering","Software"],["automation","Automate your","daily operations.","Our UiPath bots move data between email, Excel and SAP, leaving approvals and exceptions with your team.","Explore RPA","services/rpa.html","RPA & automation","RPA"],["chip","Turn business data","into decisions.","We connect your data sources and build AI tools that find answers in documents, support tickets and reports.","Explore AI solutions","services/ai.html","AI & data","AI & data"]];
const hero=$("#home"), copy=$("#pitch"), primary=$("#primary"), advance=$("#carousel-motion");
const slides=$$(".photo",hero), tabs=$$(".segment",hero);
let selected=0, elapsed=0, active=!less.matches, onScreen=true, last=0;
function chooseSlide(i,manual=false){
 selected=i;elapsed=0;
 if(manual)active=false;
 const data=features[i];
 slides.forEach((el,k)=>el.classList.toggle("active",i===k));
 tabs.forEach((el,k)=>el.setAttribute("aria-pressed",String(i===k)));
 $("h1",copy).innerHTML=data[1]+"<br><span>"+data[2]+"</span>";
 $("p",copy).textContent=data[3];
 primary.textContent=data[4];primary.href=data[5];
 if(!less.matches)copy.animate([{transform:"translateY(20px)",opacity:.25},{transform:"translateY(0)",opacity:1}],{duration:680,easing:"cubic-bezier(.2,.78,.2,1)"});
 syncSlide();
}
function syncSlide(){
 playbackButton(advance,"slideshow",active);
 hero.classList.toggle("frozen",!active || !onScreen);
 hero.style.setProperty("--progress",active?String(elapsed/12000):"1");
}
function cycle(now){
 if(active && onScreen && inPage() && !$("#nav .trigger[aria-expanded=true]") && !$("#nav").classList.contains("open") && !$(".intro .cta:focus-within")){
  elapsed+=Math.min(now-last,90);
  if(elapsed>=12000)chooseSlide((selected+1)%slides.length);
  hero.style.setProperty("--progress",String(elapsed/12000));
 }
 last=now;requestAnimationFrame(cycle);
}
tabs.forEach((b,i)=>b.onclick=()=>chooseSlide(i,true));
advance.onclick=()=>{active=!active;syncSlide()};
less.addEventListener("change",()=>{active=!less.matches;syncSlide()});
new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;syncSlide()}).observe(hero);
syncSlide();requestAnimationFrame(cycle);
let touchStart;
hero.addEventListener("touchstart",e=>touchStart=e.touches[0],{passive:true});
hero.addEventListener("touchend",e=>{
 if(!touchStart)return;
 const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY;
 if(Math.abs(dx)>60 && Math.abs(dx)>1.6*Math.abs(dy))chooseSlide((selected+(dx>0?2:1))%3,true);
 touchStart=null;
},{passive:true});
const examples=[["finance","Finance & accounting","Check invoices before posting","Compare invoice records with purchase orders and send mismatches to a finance manager before they reach the accounting system.","invoice","Try the invoice demo"],["retail","Retail & e-commerce","Keep orders and stock in sync","Connect online orders with warehouse stock. When an item is unavailable, staff can spot the affected orders and offer a replacement before dispatch.","commerce","Explore e-commerce"],["agriculture","Agriculture","Compare costs across fields","Bring expenses and crop stages into a single view so farm managers can compare fields and decide which crop needs attention.","farm","Try SmartAgri"],["recruitment","Recruitment & HR","Match skills to vacancies","Compare the skills in a CV with role requirements and show the reasons behind each match so recruiters can make the final decision.","jobs","Try JobHunter AI"]];
function chooseIndustry(i){
 if(i<0)return;
 service=i;contours();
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
panels.forEach((p,i)=>p.onclick=()=>{chooseIndustry(i);history.replaceState(null,"","#"+p.id)});
$$('a[href^="#industry-"]').forEach(a=>a.addEventListener("click",()=>chooseIndustry(panels.findIndex(p=>"#"+p.id===a.hash))));
window.addEventListener("hashchange",industryAtHash);
industryAtHash();
