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

 // Search the local catalogue, including the project previews.
 const search=q("#search"), input=q("#keyword"), matches=q("#matches"), count=q("#result-count");
 const home=q("#home")?"":"../index.html";
 const index=[...nav.querySelectorAll("a")].map(a=>[a.textContent,a.getAttribute("href")]);
 index.push(["From inbox to SAP",home+"#invoice","invoice finance automation UiPath RPA"],
            ["JobHunter AI",home+"#jobhunter","jobs resume CV recruitment"],
            ["SmartAgri",home+"#smartagri","crop farm agriculture"],
            ["Crownix showreel",home+"#showreel","video film"]);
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
    count.textContent=n?n+(n===1?" result":" results"):"No matches. Try a service or a project name.";
    matches.scrollTop=0;
 }
 q("#find").onclick=()=>{menu(false);input.value="";filter();search.showModal();input.focus()};
 q("#search .close").onclick=()=>search.close();
 search.addEventListener("click",e=>{if(e.target===search&&e.clientY<search.getBoundingClientRect().top)search.close()});
 input.oninput=filter;
 input.onkeydown=e=>{if(e.key==="Enter"&&matches.childElementCount)matches.firstChild.click()};
 // Leave sending to the visitor in their chosen app.
 const topic=q("#topic"), message=q("#message");
 function prepare(){
   const subject=topic.value;
   const body="Hello Crownix Technologies,\n\nI’d like to discuss "+(topic.selectedIndex===0?"a project":subject)+".\n\n"+message.value.trim();
   q("#email").href="mailto:crownixtechnologies@gmail.com?subject="+encodeURIComponent(subject+" | Project inquiry")+"&body="+encodeURIComponent(body);
   q("#whatsapp").href="https://wa.me/923175972047?text="+encodeURIComponent(body);
 }
 topic.addEventListener("change",prepare);message.addEventListener("input",prepare);prepare();
 const run=q("#run");
 if(run){
   const rows=[...document.querySelectorAll(".status")];
   const report=q("#report");
   const delay=()=>new Promise(resolve=>setTimeout(resolve,matchMedia("(prefers-reduced-motion: reduce)").matches?0:670));
   function status(cell,key,copy){cell.dataset.job=key;cell.textContent=copy}
   run.onclick=async()=>{
    run.disabled=true;run.textContent="Running…";
    rows.forEach(row=>status(row,"wait","Queued"));
    for(const cell of rows){
      const tr=cell.closest("tr");
      report.textContent="Checking "+tr.cells[0].textContent;
      status(cell,"read","Checking");
      await delay();
      if(/^PO-\d+$/.test(tr.cells[1].textContent))status(cell,"ready","Ready for SAP");
      else status(cell,"check","Needs review");
    }
    report.textContent="2 ready for SAP. 1 missing a purchase order.";
    run.textContent="Run again";run.disabled=false;
   };
 }
})();
