"use strict";
(()=>{
 const q=sel=>document.querySelector(sel);
 const mobile=q("#menu"), nav=q("#nav"), header=q("#top");
 const triggers=[...document.querySelectorAll(".trigger")];
 function dropdown(active){
   triggers.forEach(b=>{
      const on=b===active;
      b.setAttribute("aria-expanded",String(on));
      document.getElementById(b.getAttribute("aria-controls")).hidden=!on;
   });
 }
 function menu(on){
   mobile.setAttribute("aria-expanded",String(on));
   mobile.setAttribute("aria-label",on?"Close navigation":"Open navigation");
   nav.classList.toggle("open",on);
   if(!on)dropdown(null);
 }
 triggers.forEach(b=>b.onclick=()=>dropdown(b.getAttribute("aria-expanded")==="true"?null:b));
 mobile.onclick=()=>menu(!nav.classList.contains("open"));
 document.addEventListener("click",e=>{if(!header.contains(e.target)||e.target.closest("a"))menu(false)});
 header.addEventListener("focusout",e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))menu(false)});
 document.addEventListener("keydown",e=>{
  if(e.key!=="Escape")return;
  const active=triggers.find(b=>b.getAttribute("aria-expanded")==="true");
  if(active){dropdown(null);active.focus()}
  else if(nav.classList.contains("open")){menu(false);mobile.focus()}
 });
 matchMedia("(max-width:860px)").addEventListener("change",()=>menu(false));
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
