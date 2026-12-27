const offices = [
  {id:1,name:"MeeSeva Center — Hanamkonda",area:"Near Hanamkonda bus station",distance:1.2,waiting:6,avg:7,services:["Aadhaar","Certificates"],crowd:"Low"},
  {id:2,name:"MeeSeva Center — Warangal",area:"Warangal city center",distance:2.4,waiting:11,avg:6,services:["Certificates","Government schemes"],crowd:"Moderate"},
  {id:3,name:"MeeSeva Center — Kazipet",area:"Kazipet railway road",distance:3.8,waiting:5,avg:7,services:["Aadhaar","Certificates"],crowd:"Low"},
  {id:4,name:"GWMC Citizen Service Center",area:"Greater Warangal Municipal Office",distance:2.1,waiting:8,avg:5,services:["Municipal services","Payments"],crowd:"Moderate"},
  {id:5,name:"Tahsildar Office — Hanamkonda",area:"Hanamkonda mandal office",distance:1.7,waiting:16,avg:8,services:["Revenue services","Certificates"],crowd:"Busy"},
  {id:6,name:"RTO Office — Warangal",area:"Regional Transport Office",distance:5.2,waiting:20,avg:9,services:["Driving licence","Vehicle services"],crowd:"Busy"}
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let activePage="overview", tokenFilter="all", sortShortest=true;
let tokens=JSON.parse(localStorage.getItem("qs_tokens")||"[]");
let notices=JSON.parse(localStorage.getItem("qs_notices")||"[]");
let nextToken=Number(localStorage.getItem("qs_next")||128);
let serving=Number(localStorage.getItem("qs_serving")||120);
let completed=Number(localStorage.getItem("qs_completed")||8);
// Per-office demo queue counts are persisted so queue positions remain consistent after refresh.
let queueCounts=JSON.parse(localStorage.getItem("qs_queueCounts")||"null") || Object.fromEntries(offices.map(o=>[o.id,o.waiting]));
let profile=JSON.parse(localStorage.getItem("qs_profile")||'{"name":"Pooja","email":"pooja@example.com","phone":""}');
let toastTimer;
// Browser-only version: all demo data is stored in localStorage.
// It works by opening index.html directly; Node.js/backend is not required.
function save(){
  localStorage.setItem("qs_tokens",JSON.stringify(tokens));
  localStorage.setItem("qs_notices",JSON.stringify(notices));
  localStorage.setItem("qs_next",nextToken);
  localStorage.setItem("qs_serving",serving);
  localStorage.setItem("qs_completed",completed);
  localStorage.setItem("qs_profile",JSON.stringify(profile));
  localStorage.setItem("qs_queueCounts",JSON.stringify(queueCounts));
}
// Keep other QueueShare tabs in the same browser profile updated.
window.addEventListener("storage",e=>{
  if(!e.key || e.key.startsWith("qs_")){
    tokens=JSON.parse(localStorage.getItem("qs_tokens")||"[]");
    notices=JSON.parse(localStorage.getItem("qs_notices")||"[]");
    nextToken=Number(localStorage.getItem("qs_next")||128);
    serving=Number(localStorage.getItem("qs_serving")||120);
    completed=Number(localStorage.getItem("qs_completed")||8);
    queueCounts=JSON.parse(localStorage.getItem("qs_queueCounts")||"null") || Object.fromEntries(offices.map(o=>[o.id,o.waiting]));
    profile=JSON.parse(localStorage.getItem("qs_profile")||'{"name":"Pooja","email":"pooja@example.com","phone":""}');
    renderAll();
  }
});

function showToast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function crowdClass(c){return c==="Low"?"low":c==="Moderate"?"moderate":"busy"}
function crowdColor(c){return c==="Low"?"green":c==="Moderate"?"yellow":"red"}
function eta(o){return queueCounts[o.id]*o.avg}
function activeAtOffice(officeId){return tokens.filter(t=>t.status==="Active"&&Number(t.officeId||1)===Number(officeId)).sort((a,b)=>a.createdAt-b.createdAt)}
function peopleAhead(t){const officeId=Number(t.officeId);return Math.max(0,Number(queueCounts[officeId]||0)+activeAtOffice(officeId).filter(x=>x.id!==t.id&&x.createdAt<t.createdAt).length)}
function refreshLiveQueue(){tokens.forEach(t=>{if(t.status==="Active"){t.ahead=peopleAhead(t);const o=offices.find(x=>x.id===Number(t.officeId));t.wait=t.ahead*(o?.avg||7)}})}
function renderRecommendation(){const o=[...offices].sort((a,b)=>eta(a)-eta(b))[0];$("#recommendCard").innerHTML=`<div class="office-icon">⌂</div><div class="recommend-info"><span class="crowd-status"><i></i>${o.crowd} crowd</span><h3>${o.name}</h3><p>${o.area} · ${o.distance} km away</p><div class="recommend-meta"><div class="meta-item">People waiting<strong>${o.waiting} people</strong></div><div class="meta-item">Estimated wait<strong>~${eta(o)} min</strong></div></div></div><div class="recommend-action"><button data-book="${o.id}">Get a token →</button><small>Best match right now</small></div>`}
function renderStats(){refreshLiveQueue();const active=tokens.filter(t=>t.status==="Active"||t.status==="Serving").length;$("#tokenBadge").textContent=active;$("#totalTokens").textContent=tokens.length;$("#completedTokens").textContent=tokens.filter(t=>t.status==="Completed").length;$("#savedTime").innerHTML=`${tokens.reduce((sum,t)=>sum+(t.saved||0),0)} <small>min</small>`;$("#staffWaiting").textContent=Math.max(0,queueCounts[1]||0)+activeAtOffice(1).length;$("#staffCompleted").textContent=completed;$("#servingNow").textContent="Q"+serving}
function renderOffices(){let q=($("#officeSearch")?.value||"").toLowerCase();let list=offices.filter(o=>(o.name+" "+o.area+" "+o.services.join(" ")).toLowerCase().includes(q));if(sortShortest)list.sort((a,b)=>eta(a)-eta(b));$("#officeGrid").innerHTML=list.map(o=>`<article class="office-card"><div class="office-card-head"><div class="office-icon">⌂</div><div><h3>${o.name}</h3><p>${o.area} · ${o.distance} km away</p></div></div><span class="crowd-status" style="background:${o.crowd==="Low"?"#eaf9f2":o.crowd==="Moderate"?"#fff7e8":"#fff0ee"};color:${o.crowd==="Low"?"#2ca87c":o.crowd==="Moderate"?"#c99435":"#d7796d"}"><i></i>${o.crowd} crowd</span><div class="office-card-bottom"><div class="office-stats"><span>WAITING<strong>${o.waiting}</strong></span><span>EST. WAIT<strong>~${eta(o)} min</strong></span></div><button class="primary-btn" data-book="${o.id}">Get token →</button></div></article>`).join("")||`<div class="empty-state"><strong>No offices found</strong>Try another office name or area.</div>`}
function renderTokens(){refreshLiveQueue();let list=tokens.filter(t=>tokenFilter==="all"||(tokenFilter==="active"&&(t.status==="Active"||t.status==="Serving"))||t.status.toLowerCase()===tokenFilter);$("#tokenList").innerHTML=list.length?list.map(t=>`<article class="token-card"><div class="token-square">Q${t.number}</div><div class="token-main"><h3>${t.office}</h3><p>${t.service} · ${t.date}</p><span class="token-status status-${t.status.toLowerCase()}">${t.status}</span>${(t.status==="Active"||t.status==="Serving")?`<div class="live-queue-line"><strong>${t.status==="Serving"?"Now being served":(t.ahead===0?"You are next":t.ahead+" people ahead of you")}</strong><span>Live demo queue · Q${serving} serving</span></div>`:""}</div><div class="token-side"><strong>~${t.wait} min</strong><small>estimated wait</small>${(t.status==="Active"||t.status==="Serving")?`<button class="text-btn cancel-token" data-cancel="${t.id}">Cancel</button>`:""}</div></article>`).join(""):`<div class="empty-state"><strong>No tokens here yet</strong>${tokenFilter==="all"?"Generate a token to get started.":"No "+tokenFilter+" tokens to show."}</div>`}
function renderNotices(){if(!notices.length)notices=[{title:"Welcome to QueueShare",message:"Your service updates and token alerts will appear here.",time:"Just now"}];$("#notificationList").innerHTML=notices.map(n=>`<article class="notification-item"><div class="notice-icon">✦</div><div><h3>${n.title}</h3><p>${n.message}</p><small>${n.time||"Just now"}</small></div></article>`).join("")}
function addNotice(title,message){notices.unshift({title,message,time:"Just now"});save()}
let selectedOfficeForBooking=null;
function bookToken(id){
  const o=offices.find(x=>x.id===Number(id));
  if(!o)return;
  selectedOfficeForBooking=o;
  $("#serviceSelect").value="";
  $("#serviceNote").value="";
  $("#serviceModal").classList.add("open");
}
function confirmServiceBooking(service,detail){
  const o=selectedOfficeForBooking;
  if(!o)return;
  const number=nextToken++;
  const chosenService=detail?`${service} — ${detail}`:service;
  const createdAt=Date.now();const t={id:createdAt,createdAt,number,officeId:o.id,office:o.name,service:chosenService,date:new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}),wait:eta(o),ahead:queueCounts[o.id],status:"Active",saved:Math.max(0,Math.round((offices.reduce((s,x)=>s+eta(x),0)/offices.length)-eta(o)))};
  tokens.unshift(t);
  refreshLiveQueue();
  addNotice("Token Q"+number+" confirmed",`Your ${service} token at ${o.name} is confirmed. About ${t.wait} minutes of waiting time is estimated.`);
  save();renderAll();
  $("#serviceModal").classList.remove("open");
  $("#modalToken").textContent="Q"+number;
  $("#modalOffice").textContent=o.name;
  $("#modalWait").textContent="~"+t.wait+" min estimated wait";
  $("#modalPeople").textContent=t.ahead===0?"You are next":""+t.ahead+" people ahead";
  $("#tokenModal").classList.add("open");
}
function navigate(page){activePage=page;$$(".page").forEach(p=>p.classList.remove("active"));$("#"+page+"Page").classList.add("active");$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#crumbTitle").textContent=({overview:"Overview",mytokens:"My tokens",offices:"Find an office",alerts:"Notifications",profile:"My profile",staff:"Staff portal"})[page];if(page==="offices")renderOffices();if(page==="mytokens")renderTokens();if(page==="alerts")renderNotices();if(page==="profile")fillProfile();window.scrollTo({top:0,behavior:"smooth"})}
function renderStaffQueue(){
  const officeId=1;const waitingTokens=activeAtOffice(officeId);
  const sampleCount=Math.max(0,Number(queueCounts[officeId]||0));
  const rows=waitingTokens.map((t,i)=>({number:t.number,ahead:sampleCount+i,status:t.status}));
  for(let i=0;i<sampleCount;i++)rows.push({number:null,ahead:i,status:"Waiting"});
  const box=$("#staffWaitingList");if(!box)return;
  box.innerHTML=rows.length?rows.map(r=>`<div class="staff-wait-row"><div><strong>${r.number?"Q"+r.number:"Walk-in #"+(r.ahead+1)}</strong><small>${r.ahead===0?"Next in line":r.ahead+" people ahead"}</small></div><span class="queue-state">${r.status}</span></div>`).join(""):`<div class="staff-empty">No people are currently waiting.</div>`;
}
function renderAll(){refreshLiveQueue();renderStats();renderRecommendation();renderOffices();renderTokens();renderNotices();renderStaffQueue();$("#welcomeName").textContent=profile.name.split(" ")[0];$("#sideUser").textContent=profile.name.split(" ")[0];$("#topUser").textContent=profile.name.split(" ")[0];$("#profileInitial").textContent=profile.name.charAt(0).toUpperCase();$("#profileName").textContent=profile.name;$("#profileEmail").textContent=profile.email}
function fillProfile(){$("#nameInput").value=profile.name;$("#emailInput").value=profile.email;$("#phoneInput").value=profile.phone||""}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.goto)));
$("#findOfficeBtn").onclick=()=>navigate("offices");$("#exploreBtn").onclick=()=>navigate("offices");$("#newTokenBtn").onclick=()=>navigate("offices");
$("#topAlerts").onclick=()=>navigate("alerts");$("#helpBtn").onclick=()=>showToast("Help center is coming soon in this demo.");
$("#officeSearch").addEventListener("input",renderOffices);$("#sortBtn").onclick=()=>{sortShortest=!sortShortest;$("#sortBtn").innerHTML=sortShortest?"↕ <span>Shortest wait</span>":"↕ <span>Office distance</span>";if(!sortShortest)offices.sort((a,b)=>a.distance-b.distance);renderOffices()};
$$(".filter-chip").forEach(b=>b.onclick=()=>{tokenFilter=b.dataset.filter;$$(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderTokens()});
document.addEventListener("click",e=>{const book=e.target.closest("[data-book]");if(book)bookToken(book.dataset.book);const cancel=e.target.closest("[data-cancel]");if(cancel){const t=tokens.find(x=>x.id===Number(cancel.dataset.cancel));if(t){t.status="Cancelled";addNotice("Token cancelled",`Token Q${t.number} has been cancelled.`);save();renderAll();showToast("Token cancelled.")}}});
$("#closeServiceModal").onclick=()=>$("#serviceModal").classList.remove("open");
$("#serviceModal").addEventListener("click",e=>{if(e.target===$("#serviceModal"))$("#serviceModal").classList.remove("open")});
$("#serviceForm").onsubmit=e=>{e.preventDefault();const service=$("#serviceSelect").value;const detail=$("#serviceNote").value.trim();if(!service){showToast("Please choose a service first.");return}confirmServiceBooking(service,detail)};
$("#closeModal").onclick=()=>$("#tokenModal").classList.remove("open");$("#modalDone").onclick=()=>{$("#tokenModal").classList.remove("open");navigate("mytokens")};$("#tokenModal").addEventListener("click",e=>{if(e.target===$("#tokenModal"))$("#tokenModal").classList.remove("open")});
$("#profileForm").onsubmit=e=>{e.preventDefault();profile={name:$("#nameInput").value.trim(),email:$("#emailInput").value.trim(),phone:$("#phoneInput").value.trim()};if(profile.phone&&!/^\d{10}$/.test(profile.phone)){showToast("Please enter a valid 10-digit phone number.");return}save();renderAll();$("#profileMessage").textContent="Changes saved";showToast("Profile updated successfully.");setTimeout(()=>$("#profileMessage").textContent="",2500)};
$("#callNext").onclick=()=>{
  const officeId=1;const next=activeAtOffice(officeId)[0];
  if(next){next.status="Serving";serving=next.number;addNotice("Your turn is here",`Token Q${next.number} is now being served at MeeSeva Hanamkonda.`);$("#staffNote").textContent=`Token Q${next.number} called. Select Start serving or Complete current.`;}
  else if((queueCounts[officeId]||0)>0){queueCounts[officeId]--;serving++;$("#staffNote").textContent=`Walk-in Q${serving} called. ${queueCounts[officeId]} sample people remain waiting.`;addNotice("Queue moved forward",`A walk-in customer was called at MeeSeva Hanamkonda. ${queueCounts[officeId]} remain in the sample queue.`);}
  else {showToast("No waiting people in this demo queue.");return;}
  save();renderAll();renderNotices();showToast("Next token called.");
};
$("#startServing").onclick=()=>{const current=tokens.find(t=>t.status==="Serving"&&Number(t.officeId)===1);if(!current){showToast("Call a token first.");return;}$("#staffNote").textContent=`Staff is now serving token Q${current.number}.`;addNotice("Service started",`Service has started for token Q${current.number}.`);save();renderAll();renderNotices();showToast(`Started serving Q${current.number}.`)};
$("#completeCurrent").onclick=()=>{
  const current=tokens.find(t=>t.status==="Serving"&&Number(t.officeId)===1);
  if(current){current.status="Completed";completed++;addNotice("Service completed",`Token Q${current.number} has been completed at MeeSeva Hanamkonda.`);$("#staffNote").textContent=`Token Q${current.number} completed. Call next to move the queue.`;showToast(`Token Q${current.number} completed.`);}
  else if((queueCounts[1]||0)>0){queueCounts[1]--;completed++;serving++;addNotice("Service completed","A sample walk-in service has been completed.");$("#staffNote").textContent="Sample walk-in completed. Queue count updated.";showToast("Sample service completed.");}
  else {showToast("There is no current token to complete.");return;}
  save();renderAll();renderNotices();
};
$("#resetQueue").onclick=()=>{queueCounts=Object.fromEntries(offices.map(o=>[o.id,o.waiting]));serving=120;completed=8;tokens=tokens.filter(t=>t.status!=="Serving");tokens.forEach(t=>{if(t.status==="Active")t.ahead=queueCounts[Number(t.officeId)]||0});addNotice("Demo queue reset","The Hanamkonda demo queue has been reset.");save();renderAll();$("#staffNote").textContent="Demo queue reset to starting sample counts.";showToast("Demo queue reset.")};
$("#clearAlerts").onclick=()=>{notices=[];save();renderNotices();showToast("Notifications marked as read.")};
renderAll();fillProfile();