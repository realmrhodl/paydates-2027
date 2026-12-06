/* Paydates — beheeromgeving: gedeelde shell (zijbalk, topbalk met zoeken en accountmenu, kruimelpad) en helpers.
   Data via PDX.db() (assets/pdx.js). */
(function(){
'use strict';
const P=window.PDX; const {db,save,esc,fmtD,fmtDT,eur,toast}=P;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const qs=k=>new URLSearchParams(location.search).get(k);
const PAGE=document.body.dataset.page||'index';
const me=P.requireLogin({admin:true,base:'../',next:'admin/'+location.pathname.split('/').pop()+location.search}); if(!me)return;
const ADMIN_ONLY=['bv','betalingen','instellingen'];
const audit=(a,t,dt)=>P.audit(a,t,dt);
const uById=id=>db().users.find(u=>u.id===id);
const roleB=r=>`<span class="pdx-badge ${r==='admin'?'bad':r==='moderator'?'warn':r==='bedrijf'?'pd':r==='adverteerder'?'ok':''}">${esc(r)}</span>`;
const stB=s=>`<span class="pdx-badge ${s==='actief'?'ok':s==='onbevestigd'?'warn':'bad'}">${esc(s)}</span>`;
const kycB=k=>`<span class="pdx-badge ${k==='goedgekeurd'?'ok':k==='ingediend'?'warn':k==='afgewezen'?'bad':''}">${esc(k)}</span>`;
const adB=s=>`<span class="pdx-badge ${s==='live'?'ok':s==='wacht'?'warn':s==='afgekeurd'||s==='verlopen'?'bad':''}">${esc(s)}</span>`;
function modal(title,html,onOk,okText){
  const m=document.createElement('div');m.className='pdx-modal';m.innerHTML=`<div><div class="pdx-card-h" style="border-radius:.6rem .6rem 0 0"><span>${title}</span><button class="pdx-btn sm" data-x>✕</button></div><div class="pdx-card-b">${html}</div>${onOk?`<div class="pdx-card-b pdx-row" style="justify-content:flex-end;border-top:1px solid #eef1f7"><button class="pdx-btn" data-x>Annuleren</button><button class="pdx-btn pd" data-ok>${okText||'Opslaan'}</button></div>`:''}</div>`;
  document.body.appendChild(m);const close=()=>m.remove();m.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);m.onclick=e=>{if(e.target===m)close()};
  const ok=m.querySelector('[data-ok]');if(ok)ok.onclick=()=>{if(onOk(m)!==false)close();};return m;}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
const csv=rows=>rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(';')).join('\n');

/* ---------- shell ---------- */
const TITLES={index:['Overzicht','Dashboard'],gebruikers:['Gebruikers','Alle gebruikers'],gebruiker:['Gebruikers','Gebruiker'],kyc:['Gebruikers','Verificaties'],advertenties:['Advertenties','Moderatie'],categorieen:['Advertenties','Categorieën'],meldingen:['Advertenties','Meldingen'],reviews:['Advertenties','Reviews'],seksclubs:['Seksclubs','Seksclubs-beheer'],claims:['Seksclubs','Claims'],content:['Content','Content & menu'],polls:['Content','Community polls'],cams:['Content','Cams'],support:['Communicatie','Support'],forum:['Communicatie','Forum moderatie'],email:['Communicatie','E-mail'],bv:['Business','BV & eigendom'],betalingen:['Business','Betalingen'],instellingen:['Systeem','Instellingen'],audit:['Systeem','Auditlog'],gap:['Systeem','Roadmap']};
function shell(){
  const d=db();
  const cnt={ads:d.ads.filter(a=>a.status==='wacht').length,kyc:d.kyc.filter(k=>k.status==='ingediend').length,claims:d.claims.filter(c=>c.status==='nieuw').length,rep:(d.reports||[]).filter(r=>r.status==='nieuw').length,sup:(d.support||[]).filter(t=>t.status==='open').length,rev:(d.reviews||[]).filter(r=>r.status==='wacht').length,forum:((d.forum&&d.forum.reports)||[]).filter(r=>r.status==='open').length};
  const nav=[['Overzicht'],['index','fa-gauge','Dashboard'],['Gebruikers'],['gebruikers','fa-users','Gebruikers'],['kyc','fa-id-card','Verificaties',cnt.kyc],['Advertenties'],['advertenties','fa-rectangle-ad','Moderatie',cnt.ads],['meldingen','fa-flag','Meldingen',cnt.rep],['reviews','fa-star','Reviews',cnt.rev],['categorieen','fa-tags','Categorieën'],['Seksclubs'],['seksclubs','fa-building','Seksclubs-beheer'],['claims','fa-hand','Claims',cnt.claims],['Content'],['content','fa-bars-staggered','Content & menu'],['polls','fa-square-poll-horizontal','Community polls'],['cams','fa-video','Cams'],['Communicatie'],['support','fa-life-ring','Support',cnt.sup],['forum','fa-comments','Forum moderatie',cnt.forum],['email','fa-envelope','E-mail'],['Business'],['betalingen','fa-credit-card','Betalingen'],['bv','fa-scale-balanced','BV & eigendom'],['Systeem'],['instellingen','fa-sliders','Instellingen'],['audit','fa-clock-rotate-left','Auditlog']];
  const t=TITLES[PAGE]||TITLES.index; const ini=String(me.name||me.username||'?').trim().slice(0,1).toUpperCase();
  document.body.innerHTML=`<div class="adm"><div class="adm-scrim" id="admScrim" hidden></div><aside class="adm-side" id="admSide" aria-label="Beheermenu"><div class="adm-side-top"><a href="index.html" class="adm-brand"><img src="../img/header-logo.png" alt=""><span>Paydates<small>BEHEER</small></span></a><button class="adm-x" id="admClose" aria-label="Menu sluiten"><i class="fa fa-xmark"></i></button></div>
   ${nav.map(n=>n.length===1?`<div class="adm-sec">${n[0]}</div>`:`<a href="${n[0]}.html" class="${PAGE===n[0]||(PAGE==='gebruiker'&&n[0]==='gebruikers')?'on':''}"><i class="fa ${n[1]}"></i>${n[2]}${n[3]?`<span class="cnt">${n[3]}</span>`:''}</a>`).join('')}
   <div class="adm-sec">Site</div><a href="../index.html" target="_blank" rel="noopener"><i class="fa fa-arrow-up-right-from-square"></i>Naar Paydates.nl</a></aside>
   <div style="min-width:0"><header class="adm-top"><button class="adm-ico burger" id="burger" aria-label="Menu openen" aria-controls="admSide" aria-expanded="false"><i class="fa fa-bars"></i></button>
    <div class="adm-search" role="search"><i class="fa fa-magnifying-glass"></i><input id="admQ" type="search" placeholder="Zoek gebruiker, advertentie of #PD-nummer" autocomplete="off" aria-label="Zoeken in beheer"><div class="adm-sres" id="admRes" hidden></div></div>
    <div class="adm-acc"><button class="adm-accbtn" id="accBtn" aria-haspopup="menu" aria-expanded="false"><span class="adm-av">${esc(ini)}</span><span class="adm-accn">${esc(me.name||me.username)}<small>${esc(me.role)}</small></span><i class="fa fa-chevron-down"></i></button>
     <div class="adm-menu" id="accMenu" role="menu" hidden><div class="adm-menu-h"><b>${esc(me.name||me.username)}</b><span>${esc(me.email)}</span></div><a role="menuitem" href="../index.html" target="_blank" rel="noopener"><i class="fa fa-globe"></i>Naar de site</a><a role="menuitem" href="audit.html"><i class="fa fa-clock-rotate-left"></i>Mijn activiteit</a>${me.role==='admin'?'<a role="menuitem" href="instellingen.html"><i class="fa fa-sliders"></i>Instellingen</a>':''}<button role="menuitem" id="logout"><i class="fa fa-right-from-bracket"></i>Uitloggen</button></div></div></header>
   <nav class="adm-crumbs" aria-label="Kruimelpad"><a href="index.html">Beheer</a><i class="fa fa-chevron-right"></i><span>${esc(t[0])}</span>${t[0]!==t[1]?`<i class="fa fa-chevron-right"></i><b>${esc(t[1])}</b>`:''}</nav>
   <main class="adm-main" id="adm"></main></div></div>`;
  document.title=t[1]+' · Beheer · Paydates.nl';
  $('#logout').onclick=()=>{P.logout();location.href='../login.html';};
  const side=$('#admSide'),scrim=$('#admScrim'),bg=$('#burger');
  const setNav=o=>{side.classList.toggle('open',o);scrim.hidden=!o;bg.setAttribute('aria-expanded',o);document.body.classList.toggle('adm-noscroll',o);};
  bg.onclick=()=>setNav(true);$('#admClose').onclick=()=>setNav(false);scrim.onclick=()=>setNav(false);
  const ab=$('#accBtn'),am=$('#accMenu');ab.onclick=e=>{e.stopPropagation();const o=am.hidden;am.hidden=!o;ab.setAttribute('aria-expanded',o);};
  document.addEventListener('click',e=>{if(!e.target.closest('.adm-acc')){am.hidden=true;ab.setAttribute('aria-expanded','false');}if(!e.target.closest('.adm-search'))$('#admRes').hidden=true;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){am.hidden=true;$('#admRes').hidden=true;setNav(false);}if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)){e.preventDefault();$('#admQ').focus();}});
  const q=$('#admQ'),res=$('#admRes');
  q.oninput=()=>{const v=q.value.trim().toLowerCase();if(v.length<2){res.hidden=true;return;}const D=db();
    const us=D.users.filter(u=>[u.username,u.email,u.name,refId(u.id)].join(' ').toLowerCase().includes(v)).slice(0,5).map(u=>`<a href="gebruiker.html?id=${encodeURIComponent(u.id)}"><i class="fa fa-user"></i><span><b>${esc(u.username)}</b><small>${esc(u.email)} · ${esc(u.role)}</small></span></a>`);
    const as=D.ads.filter(a=>a.status!=='verwijderd'&&[a.title,a.city,refId(a.id)].join(' ').toLowerCase().includes(v)).slice(0,5).map(a=>`<a href="advertenties.html?tab=all&q=${encodeURIComponent(a.title)}"><i class="fa fa-rectangle-ad"></i><span><b>${esc(a.title)}</b><small>${esc(a.city||'—')} · ${esc(a.status)}</small></span></a>`);
    const ks=D.kyc.filter(k=>refId(k.id).toLowerCase().includes(v)).slice(0,3).map(k=>`<a href="kyc.html?id=${encodeURIComponent(k.id)}"><i class="fa fa-id-card"></i><span><b class="pd-id">${refId(k.id)}</b><small>Verificatie · ${esc(k.status)}</small></span></a>`);
    res.innerHTML=(us.length?'<div class="adm-sres-h">Gebruikers</div>'+us.join(''):'')+(ks.length?'<div class="adm-sres-h">Verificaties</div>'+ks.join(''):'')+(as.length?'<div class="adm-sres-h">Advertenties</div>'+as.join(''):'')||`<div class="adm-sres-e">Geen resultaten voor “${esc(q.value.trim())}”.</div>`;res.hidden=false;};
  q.onkeydown=e=>{if(e.key==='Enter'){const f=res.querySelector('a');if(f)location.href=f.href;}};
}
/* referentienummer voor weergave: #PD-xxxx (afgeleid van de interne id) */
function refId(id){let h=0;String(id).split('').forEach(c=>{h=(h*31+c.charCodeAt(0))>>>0;});return '#PD-'+String(1000+h%9000);}
const main=()=>$('#adm');
const head=(t,sub,right)=>`<div class="pdx-between"><div><h1 class="adm-h1">${t}</h1>${sub?`<p class="pdx-sub">${sub}</p>`:''}</div><div class="pdx-row">${right||''}</div></div>`;
const kpi=(l,n,s)=>`<div class="pdx-card pdx-card-b pdx-kpi"><div class="l">${l}</div><div class="n">${n}</div>${s?`<div class="s">${s}</div>`:''}</div>`;
window.PDXA={P,$,$$,qs,me,refId,modal,dl,csv,audit,uById,roleB,stB,kycB,adB,main,head,kpi,shell,PAGE,ADMIN_ONLY,R:{}};
})();
