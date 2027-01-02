"use strict";
(()=>{
 const q=sel=>document.querySelector(sel);
 const mobile=q("#menu"), nav=q("#nav"), header=q("#top");
 const triggers=[...nav.querySelectorAll(".trigger")];
 const narrow=matchMedia("(max-width:930px)");
 function scrollState(){header.classList.toggle("solid",scrollY>40)}
 scrollState();
 addEventListener("scroll",scrollState,{passive:true});
 function dropdown(active){
   for(const b of triggers){
     const on=b===active;
     b.setAttribute("aria-expanded",String(on));
     document.getElementById(b.getAttribute("aria-controls")).hidden=!on;
   }
 }
 function menu(on){
   mobile.setAttribute("aria-expanded",String(on));
   mobile.setAttribute("aria-label",on?"Close navigation":"Open navigation");
   nav.classList.toggle("open",on);
   if(!on)dropdown(null);
   if(on)nav.scrollTop=0;
   for(const el of [q("main"),q("footer")])el.inert=on;
 }
 triggers.forEach(b=>b.onclick=()=>{
   dropdown(b.getAttribute("aria-expanded")==="true"?null:b);
   if(narrow.matches&&b.getAttribute("aria-expanded")==="true")nav.scrollTop=b.offsetTop-14;
 });
 mobile.onclick=()=>{
   const show=!nav.classList.contains("open");
   menu(show);
   if(show)triggers[0].focus({preventScroll:true});
 };
 document.addEventListener("click",e=>{if(!header.contains(e.target)||e.target.closest("a"))menu(false)});
 header.addEventListener("focusout",e=>{
   if(e.relatedTarget&&!header.contains(e.relatedTarget))menu(false);
 });
 document.addEventListener("keydown",e=>{
   if(e.key!=="Escape")return;
   const active=triggers.find(b=>b.getAttribute("aria-expanded")==="true");
   if(active){dropdown(null);active.focus()}
   else if(nav.classList.contains("open")){menu(false);mobile.focus()}
 });
 narrow.addEventListener("change",()=>menu(false));
 window.addEventListener("pageshow",()=>menu(false));

 // Search public services, industry examples and common business terms.
 const search=q("#search"), input=q("#keyword"), matches=q("#matches"), count=q("#result-count");
 const home=q("#home")?"":"../index.html";
 const keywords={
  rpa:"UiPath SAP bots finance invoices robotic process automation",
  ai:"machine learning artificial intelligence document extraction",
  data:"reports business intelligence analytics dashboards",
  integrations:"connect systems CRM ERP",
  strategy:"planning digital transformation consulting",
  commerce:"online store shopping shopify retail",
  qa:"testing quality assurance",
  mobile:"Android iOS mobile apps",
  web:"websites WordPress",
  software:"enterprise custom applications",
  design:"user experience interface product design",
  cloud:"infrastructure deployment"
 };
 const index=[...nav.querySelectorAll("a")].map(a=>{
   const key=a.pathname.split("/").pop().replace(".html","");
   if(a.hash==="#industries")return ["All industries",a.getAttribute("href"),
    "industry sectors healthcare manufacturing logistics education hospitality real estate public sector government utilities energy automotive transportation banking insurance telecommunications construction technology travel media food professional services nonprofit hospitals schools pharmaceuticals distribution"];
   return [a.textContent,a.getAttribute("href"),keywords[key]||""];
 });
 index.push(["Finance & accounting",home+"#industry-finance","invoice purchase order"],
            ["Retail & e-commerce",home+"#industry-retail","warehouse stock"],
            ["Agriculture",home+"#industry-agriculture","crops fields farming"],
            ["Recruitment & HR",home+"#industry-recruitment","hiring human resources"],
            ["Common questions",home+"#faq","cost estimate budget time pricing support"]);
 function filter(){
    const words=input.value.trim().toLowerCase().split(/\s+/);
    matches.replaceChildren();
    for(const [name,href,tags=""] of index){
      const searchText=(name+" "+tags).toLowerCase();
      if(!words.every(w=>searchText.includes(w)))continue;
      const link=document.createElement("a");
      link.href=href;link.textContent=name;
      link.onclick=()=>search.close();
      matches.append(link);
    }
    const n=matches.childElementCount;
    count.textContent=n?n+(n===1?" result":" results"):"No exact match. We serve all industries.";
    if(!n){
      const contact=document.createElement("a");
      contact.dataset.fallback="";contact.href="#inquiry";contact.textContent="Tell us about your industry";
      contact.onclick=()=>{search.close();selectIndustry()};
      matches.append(contact);
    }
    matches.scrollTop=0;
 }
 q("#find").onclick=()=>{menu(false);input.value="";filter();search.showModal();input.focus()};
 q("#search .close").onclick=()=>search.close();
 search.addEventListener("click",e=>{if(e.target===search&&e.clientY<search.getBoundingClientRect().top)search.close()});
 input.oninput=filter;
 input.onkeydown=e=>{if(e.key==="Enter"&&matches.childElementCount)matches.firstChild.click()};
 // Leave sending to the visitor in their chosen app.
 const topic=q("#topic"), message=q("#message"), industry=q("#industry-name");
 function prepare(){
   const byIndustry=q("#sector-option").selected;
   q("#industry-detail").hidden=!byIndustry;
   const subject=topic.value;
   const focus=topic.selectedIndex===0?"a project":byIndustry?"software for my industry":subject;
   const sector=byIndustry&&industry.value.trim()?"\nIndustry: "+industry.value.trim():"";
   const body="Hello Crownix Technologies,\n\nI’d like to discuss "+focus+"."+sector+"\n\n"+message.value.trim();
   q("#email").href="mailto:crownixtechnologies@gmail.com?subject="+encodeURIComponent(subject+" | Project inquiry")+"&body="+encodeURIComponent(body);
   q("#whatsapp").href="https://wa.me/923175972047?text="+encodeURIComponent(body);
 }
 topic.addEventListener("change",prepare);
 for(const field of [industry,message])field.addEventListener("input",prepare);
 window.addEventListener("pageshow",prepare);
 prepare();
 function selectIndustry(){
   q("#sector-option").selected=true;
   prepare();
 }
 q(".sector-contact")?.addEventListener("click",selectIndustry);
})();
