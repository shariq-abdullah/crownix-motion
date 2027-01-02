"use strict";
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const less = matchMedia("(prefers-reduced-motion: reduce)");
const portrait = matchMedia("(max-aspect-ratio: 4/5)");
const saveData = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType||"");
let moving=!less.matches;
function playbackButton(button,title,playing) {
 const label=(playing?"Pause ":"Play ")+title;
 $("use",button).setAttribute("href",playing?"#pause":"#play");
 button.setAttribute("aria-label",label);
 button.title=label;
}

const features=[
 ["Software built<br>around the way<br>you work","Crownix builds web and mobile applications, connects business systems and automates workflows with UiPath and AI.","Explore services","#services"],
 ["Automation for<br>everyday<br>operations","Connect email, Excel and SAP with UiPath robots that handle routine steps and flag exceptions for your team.","Explore RPA","services/rpa.html"],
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
$$(".service-grid article,.about,.industry-body").forEach(el=>reveal.observe(el));
document.addEventListener("visibilitychange",runCover);

const panels=$$(".industry-choices button");
const examples=[
 ["Check invoices before posting","Match invoices to purchase orders and flag differences for a finance manager to review before posting to SAP.","rpa","Explore RPA services"],
 ["Keep orders and stock in sync","Connect your store to the warehouse so staff can offer a replacement before an out-of-stock order ships.","commerce","Explore e-commerce"],
 ["Compare costs across fields","See spending and crop stages side by side to decide which fields need attention first.","data","Explore data analytics"],
 ["Coordinate interviews","Connect your hiring platform and calendars so recruiters can schedule interviews, update candidates and avoid double bookings.","integrations","Explore system integration"]
];
function chooseIndustry(i){
 if(i<0||i>=panels.length)return;
 const thumb=$("img",panels[i]), photo=$("#sector-photo");
 photo.src=thumb.src;
 photo.alt=thumb.dataset.description;
 $("#industries").dataset.sector=panels[i].id.slice("industry-".length);
 panels.forEach((p,j)=>p.setAttribute("aria-pressed",String(i===j)));
 const [heading,details,target,action]=examples[i];
 const root=$("#usecase");
 $("h3",root).textContent=heading;
 $("p",root).textContent=details;
 const link=$(".text-link",root);
 link.textContent=action;
 link.href="services/"+target+".html";
 if(moving){
   photo.animate([{opacity:.55},{opacity:1}],{duration:360});
   root.animate([{opacity:.3,transform:"translateX(9px)"},{opacity:1,transform:"none"}],{duration:370});
 }
}
// Older bookmarks still reach the closest published service or industry.
const destinations=new Map([
 ["#work","#services"],["#showreel","#home"],["#invoice","#industry-finance"],
 ["#jobhunter","#industry-recruitment"],["#smartagri","#industry-agriculture"]
]);
function openSection(){
 const target=destinations.get(location.hash);
 if(target)history.replaceState(null,"",target);
 const i=panels.findIndex(button=>"#"+button.id===location.hash);
 if(i>=0)chooseIndustry(i);
 if(target||i>=0)$(i>=0?"#industries":target).scrollIntoView({block:"start",behavior:"instant"});
}
panels.forEach((button,i)=>button.onclick=()=>{
 chooseIndustry(i);
 history.replaceState(null,"","#"+button.id);
 if(innerWidth<=760&&$("#usecase").getBoundingClientRect().bottom>innerHeight){
   $(".industry-choices").scrollIntoView({block:"start"});
 }
});
window.addEventListener("hashchange",openSection);
openSection();
