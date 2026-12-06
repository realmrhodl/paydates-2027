/* Paydates — ledenomgeving: inloggen/registreren, dashboard, wallet, berichten, advertentie-wizard,
   mijn advertenties, verificatie, bedrijf claimen, instellingen. Data via PDX.db() (assets/pdx.js). */
(function(){
'use strict';
const P=window.PDX; if(!P)return;
const {db,save,esc,fmtD,fmtDT,eur,toast,audit,session}=P;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const qs=k=>new URLSearchParams(location.search).get(k);
const PAGE=window.PDX_PAGE||location.pathname.split('/').pop().replace('.html','');
const homeFor=u=>P.isAdmin(u)?'admin/index.html':(u.role==='klant'?'account.html':'dashboard.html');
const kycBadge=k=>({geen:'<span class="pdx-badge">Niet gestart</span>',ingediend:'<span class="pdx-badge warn"><i class="fa fa-hourglass-half"></i> In behandeling</span>',goedgekeurd:'<span class="pdx-badge ok"><i class="fa fa-circle-check"></i> Geverifieerd</span>',afgewezen:'<span class="pdx-badge bad"><i class="fa fa-circle-xmark"></i> Afgewezen</span>'}[k]||k);
const adBadge=a=>a.status==='live'?'<span class="pdx-badge ok">Online</span>':a.status==='wacht'?'<span class="pdx-badge warn">Wacht op moderatie</span>':a.status==='gepauzeerd'?'<span class="pdx-badge">Gepauzeerd</span>':a.status==='afgekeurd'?'<span class="pdx-badge bad">Afgekeurd</span>':a.status==='verlopen'?'<span class="pdx-badge bad">Verlopen</span>':'<span class="pdx-badge">'+esc(a.status)+'</span>';
function me(){return session();}
function userMut(fn){const d=db();const u=d.users.find(x=>x.id===(me()||{}).id);if(!u)return null;const r=fn(u,d);save(d);return r;}
function ledger(u,delta,t){u.ledger=u.ledger||[];u.ledger.unshift({at:P.now(),delta,t,bal:u.credits});}
function spend(cost,label,adFn){
  return userMut((u,d)=>{if(u.credits<cost){toast('Onvoldoende credits ('+u.credits+' / '+cost+')');return false;}
    u.credits-=cost;ledger(u,-cost,label);if(adFn)adFn(d);d.audit.unshift({at:P.now(),actor:u.username,action:'credits',target:label,detail:'-'+cost+' cr'});return true;});
}

/* ---- header: ingelogd? ---- */
function header(){
  const u=me(); if(!u)return;
  $$('a[href="login.html"]').forEach(a=>{if(a.closest('form')||a.closest('[data-pdx-keep]'))return;const i=a.querySelector('i.fa-right-to-bracket');if(i){a.href=homeFor(u);i.className='fa fa-circle-user text-[14px] mb-0.5';if(a.lastChild&&a.lastChild.nodeType===3)a.lastChild.textContent='Account';}});
}

/* ---- accountmenu ---- */
function accBar(u,active){
  const unread=(()=>{try{const d=db();return d.mail.log.filter(m=>m.userId===u.id&&!m.read).length+((d.forum&&d.forum.notes)||[]).filter(n=>n.userId===u.id&&!n.read).length}catch(e){return 0}})();
  const items=[['dashboard','dashboard.html','fa-gauge','Dashboard'],['ads','mijn-advertenties.html','fa-rectangle-list','Mijn advertenties'],['new','advertentie-plaatsen.html','fa-plus','Nieuwe advertentie'],['wallet','wallet.html','fa-wallet','Wallet'],['msg','berichten.html','fa-envelope','Berichten'+(unread?` <span class="pdx-nav-n">${unread}</span>`:'')],['banners','banners.html','fa-rectangle-ad','Banners'],['kyc','kyc.html','fa-id-card','Verificatie'],['fav','favorieten.html','fa-heart','Favorieten'],['forum','forum.html?mijn=1','fa-comments','Mijn forum'],['set','account-instellingen.html','fa-gear','Instellingen']];
  if(u.role==='bedrijf')items.splice(6,0,['claim','bedrijf-claimen.html','fa-building','Bedrijf claimen']);
  if(P.isAdmin(u))items.push(['admin','admin/index.html','fa-user-shield','Adminpanel']);
  return `<nav class="pdx-card pdx-nav" aria-label="Accountmenu">${items.map(i=>`<a href="${i[1]}" class="${i[0]===active?'on':''}"><i class="fa ${i[2]}"></i>${i[3]}</a>`).join('')}<a href="#" data-logout><i class="fa fa-right-from-bracket"></i>Uitloggen</a></nav>`;
}
function bindLogout(){$$('[data-logout]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();P.logout();location.href='login.html';}));}
const demoNote='';/* leeg: geen meldingsbalk */

/* ================= LOGIN ================= */
function pageLogin(){
  const f=$('form[data-pd-form]');if(!f)return; const box=document.createElement('div');
  const next=P.safeNext(qs('next'),'');
  const u=me();
  const host=$('h1')&&$('h1').parentElement;
  if(u&&host){const n=document.createElement('div');n.className='pdx-demo';n.style.marginTop='12px';n.innerHTML=`<i class="fa fa-circle-user"></i><div>Je bent ingelogd als <b>${esc(u.username)}</b> (${esc(u.role)}). <a href="${homeFor(u)}" style="color:#7351c0;font-weight:600">Naar ${P.isAdmin(u)?'adminpanel':'dashboard'}</a> · <a href="#" data-logout style="color:#c92a2a">Uitloggen</a></div>`;host.insertBefore(n,host.querySelector('form'));bindLogout();}
  const err=document.createElement('div');err.className='pdx-badge bad';err.style.cssText='display:none;padding:8px 12px;border-radius:.4rem;font-size:13px';
  const btn=f.querySelector('button');btn.parentElement.insertBefore(err,btn);
  const note=f.querySelector('.fa-flask');if(note){const p=note.closest('p');if(p)p.remove();}
  function done(u){toast('Ingelogd als '+u.username);setTimeout(()=>location.href=next||homeFor(u),350);}
  function go(){const em=$('#em').value,pw=$('#pw').value;const r=P.login(em,pw);if(!r.ok){err.textContent=r.err;err.style.display='flex';return;}
    if(!r.user.twofa||!r.user.twofaSecret)return done(r.user);
    P.logout();err.style.display='none';let box=$('#pd2fa');if(!box){box=document.createElement('div');box.id='pd2fa';box.style.cssText='display:grid;gap:6px;margin:10px 0';box.innerHTML='<label class="pdx-lbl" for="pd2c">Code uit je authenticator-app</label><input class="pdx-in" id="pd2c" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6 cijfers">';btn.parentElement.insertBefore(box,err);}
    const c=$('#pd2c');c.focus();if(!/^\d{6}$/.test(c.value.trim()))return;
    totpCheck(r.user.twofaSecret,c.value.trim()).then(ok=>{if(!ok){err.textContent='Code klopt niet.';err.style.display='flex';return;}const r2=P.login(em,pw);if(r2.ok)done(r2.user);});}
  window.addEventListener('submit',e=>{if(e.target!==f)return;e.preventDefault();e.stopImmediatePropagation();if(!f.reportValidity())return;go();},true);
}

/* ================= REGISTER ================= */
function pageRegister(){
  const f=$('form[data-pd-form]'); if(!f)return;
  const err=document.createElement('div');err.className='pdx-badge bad';err.style.cssText='display:none;padding:8px 12px;border-radius:.4rem;font-size:13px';
  const btn=f.querySelector('button.btn-pd');btn.parentElement.insertBefore(err,btn);
  window.addEventListener('submit',e=>{if(e.target!==f)return;e.preventDefault();e.stopImmediatePropagation();if(!f.reportValidity())return;
    const type=$('#rtype').value||'klant';
    const bd=(f.querySelector('input[autocomplete=bday]')||{}).value||'';const m=bd.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if(m){const b=new Date(+m[3],+m[2]-1,+m[1]);const age=(Date.now()-b)/31557600000;const min=type==='klant'?18:21;if(!(age>=min)){err.textContent='Je moet minimaal '+min+' jaar zijn voor dit type account.';err.style.display='flex';return;}}
    const cbs=[...f.querySelectorAll('input[type=checkbox]:not([required]):not([name])')];
    const bedrijf=f.querySelector('[data-for="bedrijf"]');
    const r=P.register({type,username:f.querySelector('input[autocomplete=username]').value,email:f.querySelector('input[type=email]').value,pw:f.querySelector('input[type=password]').value,city:(f.querySelector('input[list=rc]')||{}).value,marketing:cbs.length?cbs[cbs.length-1].checked:false,company:bedrijf?bedrijf.querySelector('input').value:'',kvk:bedrijf?(bedrijf.querySelector('input[pattern]')||{}).value:''});
    if(!r.ok){err.textContent=r.err;err.style.display='flex';return;}
    f.querySelectorAll('[data-hide-on-ok]').forEach(x=>x.classList.add('hidden'));const ok=f.querySelector('[data-ok]');ok.classList.remove('hidden');
    ok.querySelector('p').innerHTML='Account aangemaakt. We sturen je een bevestigingsmail. Je wordt doorgestuurd…';
    const a=ok.querySelector('a');a.href=homeFor(r.user);a.textContent=r.user.role==='klant'?'Naar mijn account':'Naar mijn dashboard';
    setTimeout(()=>location.href=P.safeNext(qs('next'),homeFor(r.user)),1600);
  },true);
}

/* ================= WACHTWOORD VERGETEN ================= */
function pageReset(){
  const f=$('form[data-pd-form]'); if(!f)return;
  window.addEventListener('submit',e=>{if(e.target!==f||!f.checkValidity())return;const em=f.querySelector('input[type=email]').value.trim().toLowerCase();const u=db().users.find(x=>x.email.toLowerCase()===em);
    if(u){P.mailSim(u,'reset',{link:'https://paydates.nl/reset?token='+Math.random().toString(36).slice(2,14)});audit('password-reset',u.username,'Resetmail verstuurd (self-service)');}},true);
  const n=f.querySelector('.fa-flask');if(n){const p=n.closest('p');if(p)p.remove();}
}

/* ================= ACCOUNT (bestaand) ================= */
function pageAccount(){
  const u=P.requireLogin(); if(!u)return;
  const info=document.querySelector('.fa-circle-info');if(info){const b=info.closest('.block')||info.parentElement;if(b)b.innerHTML=`<i class="fa fa-circle-user text-pd mt-0.5"></i><p class="text-[13px] text-ink-muted">Ingelogd als <b class="text-[#212529]">${esc(u.username)}</b> (${esc(u.role)}). ${u.role!=='klant'?'<a href="dashboard.html" class="text-pd font-semibold">Naar je adverteerdersdashboard</a> · ':''}<a href="#" data-logout class="text-[#c92a2a]">Uitloggen</a></p>`;bindLogout();}
  const d=db();const ads=d.ads.filter(a=>a.owner===u.id);
  const k=$$('#overzicht .text-\\[22px\\]');if(k.length===3){k[0].textContent=u.credits;k[1].textContent=ads.filter(a=>a.status==='live').length;k[2].textContent=ads.reduce((s,a)=>s+(a.views||0),0).toLocaleString('nl-NL');}
  const v=$('#verificatie p');if(v)v.innerHTML='Status: '+kycBadge(u.kyc);
  const vl=$('#verificatie a');if(vl)vl.href='kyc.html';
  if(ads.length){const s=$('#advertenties .p-8');if(s)s.outerHTML='<div class="p-3">'+ads.map(a=>`<div class="pdx-between" style="padding:8px 4px;border-bottom:1px solid #eef1f7"><span class="text-[13px]"><b>${esc(a.title)}</b> · ${esc(a.city)}</span>${adBadge(a)}</div>`).join('')+'<a href="mijn-advertenties.html" class="text-pd text-[13px] font-semibold" style="display:inline-block;margin-top:8px">Beheer advertenties →</a></div>';}
}

/* ================= DASHBOARD ================= */
function pageDashboard(root){
  const u=P.requireLogin(); if(!u)return;
  const d=db(); const ads=d.ads.filter(a=>a.owner===u.id); const live=ads.filter(a=>a.status==='live');
  const views=ads.reduce((s,a)=>s+(a.views||0),0), clicks=ads.reduce((s,a)=>s+(a.clicks||0),0);
  const plan=u.company?d.pay.clubPlans.find(p=>p.k===(u.company.plan||'basic')):null;
  root.innerHTML=`<div class="pdx-side">${accBar(u,'dashboard')}<div style="display:grid;gap:16px;min-width:0">
   <div class="pdx-between"><div><h1 class="pdx-h1">Hoi ${esc(u.name||u.username)} 👋</h1><p class="pdx-sub">${esc(u.email)} · <span class="pdx-badge pd">${esc(u.role)}</span> ${u.status!=='actief'?'<span class="pdx-badge bad">'+esc(u.status)+'</span>':''}</p></div>
   <div class="pdx-row"><a href="advertentie-plaatsen.html" class="pdx-btn pd"><i class="fa fa-plus"></i> Nieuwe advertentie</a><a href="credits.html" class="pdx-btn"><i class="fa fa-coins"></i> Credits kopen</a></div></div>
   ${demoNote}
   ${u.role==='klant'?`<div class="pdx-card pdx-card-b pdx-between"><div><b>Je hebt een klantaccount.</b><p class="pdx-sub">Wil je zelf adverteren? Zet je account om naar adverteerder (21+, verificatie verplicht).</p></div><button class="pdx-btn pd" id="toAdv">Word adverteerder</button></div>`:''}
   <div class="pdx-grid pdx-g4">
    <div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Creditsaldo</div><div class="n" id="kCred">${u.credits}</div><div class="s">${u.bonus?'+ '+u.bonus+' bonus · ':''}≈ ${eur(u.credits/d.pay.rates.credPerEur)} · <a href="wallet.html" style="color:#7351c0">Wallet</a></div></div>
    <div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Actieve advertenties</div><div class="n">${live.length}</div><div class="s">van ${ads.length} geplaatst${ads.filter(a=>a.status==='wacht').length?' · '+ads.filter(a=>a.status==='wacht').length+' wacht op moderatie':''}</div></div>
    <div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Profielweergaven</div><div class="n">${views.toLocaleString('nl-NL')}</div><div class="s">${clicks.toLocaleString('nl-NL')} contactkliks</div></div>
    <div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Verificatie</div><div style="margin:6px 0">${kycBadge(u.kyc)}</div><div class="s"><a href="kyc.html" style="color:#7351c0">${u.kyc==='goedgekeurd'?'Bekijk status':u.kyc==='ingediend'?'Bekijk aanvraag':'Verificatie starten'}</a></div></div>
   </div>
   ${u.kyc!=='goedgekeurd'&&u.role!=='klant'?kycCard(u,true):''}
   <div class="pdx-card"><div class="pdx-card-h"><span>Mijn advertenties</span><a href="mijn-advertenties.html" style="color:#7351c0">Alles beheren →</a></div>
    ${ads.length?`<div class="pdx-scroll"><table class="pdx-table"><thead><tr><th>Advertentie</th><th>Status</th><th>Loopt tot</th><th>Weergaven</th><th>Boosts</th></tr></thead><tbody>${ads.slice(0,6).map(a=>`<tr><td><b>${esc(a.title)}</b><div class="pdx-xs pdx-muted">${esc(a.type)} · ${esc(a.city)}</div></td><td>${adBadge(a)}</td><td>${fmtD(a.expires)}</td><td>${(a.views||0).toLocaleString('nl-NL')}</td><td>${a.vip?'<span class="pdx-badge gold">VIP</span> ':''}${a.top?'<span class="pdx-badge pd">TOP</span> ':''}${a.bumps||0}× omhoog</td></tr>`).join('')}</tbody></table></div>`:'<div class="pd-empty"><span class="ic"><i class="fa fa-rectangle-list"></i></span><b>Nog geen advertenties</b><p>Plaatsen is '+(+d.pay.rates.adPrice?d.pay.rates.adPrice+' credits':'gratis')+' en duurt een paar minuten. Na moderatie staat je advertentie online.</p><a class="pdx-btn pd" href="advertentie-plaatsen.html"><i class="fa fa-plus"></i> Plaats je eerste advertentie</a></div>'}
   </div>
   <div class="pdx-grid pdx-g2">
    <div class="pdx-card"><div class="pdx-card-h">Tarieven (credits)</div><div class="pdx-card-b pdx-small" style="display:grid;gap:6px">
      <div class="pdx-between"><span>Omhoog plaatsen</span><b>${d.pay.rates.bump} cr</b></div><div class="pdx-between"><span>VIP-plaatsing</span><b>${d.pay.rates.vip7} cr · 7 dagen</b></div><div class="pdx-between"><span>Chatpas</span><b>${d.pay.rates.chatpass24} cr / 24 uur</b></div><div class="pdx-xs pdx-muted">${d.pay.rates.credPerEur} credits = € 1 · bundels € 50 – € 500</div></div></div>
    <div class="pdx-card"><div class="pdx-card-h"><span>Laatste transacties</span><a href="wallet.html" style="color:#7351c0">Wallet →</a></div><div class="pdx-card-b pdx-small">${(u.ledger||[]).slice(0,6).map(l=>`<div class="pdx-between" style="padding:4px 0;border-bottom:1px solid #eef1f7"><span>${esc(l.t)}<div class="pdx-xs pdx-muted">${fmtDT(l.at)}</div></span><b style="color:${l.delta<0?'#c92a2a':'#2b8a3e'}">${l.delta>0?'+':''}${l.delta} cr</b></div>`).join('')||'<div class="pd-empty" style="padding:18px 8px"><b>Nog geen transacties</b><p>Opwaarderingen en bestedingen verschijnen hier.</p><a class="pdx-btn sm" href="credits-kopen.html">Credits kopen</a></div>'}</div></div>
   </div>
   ${plan?`<div class="pdx-card"><div class="pdx-card-h"><span>Bedrijfsprofiel · ${esc(u.company.name||'—')}</span><span class="pdx-badge pd">${esc(plan.t)}</span></div><div class="pdx-card-b"><div class="pdx-grid pdx-g3">${d.pay.clubPlans.map(p=>`<div class="pdx-opt${p.k===plan.k?' on':''}" style="flex-direction:column"><b>${esc(p.t)} · ${p.eur?eur(p.eur)+' / maand':'gratis'}</b><ul class="pdx-xs pdx-muted" style="margin:4px 0 0 14px;list-style:disc">${p.features.map(f=>'<li>'+esc(f)+'</li>').join('')}</ul>${p.k!==plan.k?`<button class="pdx-btn sm" disabled title="Betalingen nog niet geactiveerd" style="margin-top:8px">Upgraden (binnenkort)</button>`:'<span class="pdx-xs" style="color:#7351c0;margin-top:8px">Huidig pakket</span>'}</div>`).join('')}</div><p class="pdx-xs pdx-muted" style="margin-top:8px">Abonnementen worden pas geactiveerd na goedkeuring van betalingen. <a href="bedrijf-claimen.html" style="color:#7351c0">Bestaand club- of privéhuisprofiel claimen →</a></p></div></div>`:''}
  </div></div>`;
  bindLogout();
  const ta=$('#toAdv');if(ta)ta.onclick=()=>{userMut(u=>{u.role='adverteerder';});audit('role','self','klant → adverteerder');pageDashboard(root);};
}

/* ================= OPTIES (uit de huidige Paydates-advertenties) ================= */
const MOG={
 'Standaard':['Zoenen','Tongzoenen','Intiem','GFE','Aftrekken','Vingeren','Beffen','Beffen zonder beflapje','Pijpen met condoom','Pijpen zonder condoom','Pijpen deepthroat','Neuken met condoom','Neuken zonder condoom','Vluggertje','Tussen borsten (russisch)','Facesitting','Klaarkomen op gezicht','Klaarkomen in mond','Sperma slikken','Squirting','Anaal met condoom','Anaal zonder condoom','Anaal bij klant','Rimmen bij klant','Trio m/v','Trio m/m','Biseks','Gangbang','Rollenspel','Speciale kledingverzoeken','Voet liefhebbers','Travestie','Voorbinddildo sex','Worstelen','Buiten seks','Video Opname','Pornoster','Ontmaagding','Gagging / Gags','Fisting','Fisting bij klant','Plassex','Plassex door klant'],
 'Dates & locatie':['Hotel','Cardate','Dinner Date','High Class','Wapdate'],
 'Massage':['Erotische Massage','Penismassage','Body to Body','Lingam massage','Massage met hoogtepunt','Prostaat massage','Nuru massage','Tantra massage','Yoni massage','SM massage'],
 'Online':['Chatten','Dirty talk','Dickrating','Foto\'s op verzoek','Video\'s op verzoek','JOI - Aftrek instructies','Live geile verhalen','Telefoon sex','Video bellen','Webcam','Dildo show','Squirtshow','Face check','Facetime','Whatsapp','Snapchat','Telegram','Kik','Skype','Zoom','F2F','OnlyFans','Online femdom','Online findom'],
 'BDSM':['Soft SM','BDSM klant onderdanig','Bondage','Spanking','Vernedering','Spitting','Nipple torture','Candle wax play','Breath play','Electro / Violet wand','Masks','Mummificatie','Naalden','Opsluiting','Anal play','Vuistneuken']};
const KENM=[['Haarkleur',['Zwart','Bruin','Blond','Donkerblond','Rood','Grijs','Wit','Anders']],['BH maat',['AA','A','B','C','D','E','F','G']],['Lichaamstype',['Slank','Atletisch','Normaal','Mollig','Volslank']],['Lengte in centimeters (cm)',null],['Afkomst',['Nederlands','Europees','Zuid europees','Oost-Europees','Zuid-amerikaans','Amerikaans','Arabisch','Marokkaans','Turks','Afrikaans','Aziatisch','Anders']],['Gesproken talen',null],['Seksuele voorkeur',['Hetero','Biseksueel','Gay']],['Piercings',['Geen','Weinig','Een aantal','Veel']],['Tattoos',['Geen','Weinig','Een aantal','Veel']],['Party friendly',['Ja','Nee']],['Penisgrootte',null]];
const DAYS=['Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag','Zaterdag','Zondag'];
const CT=[['tel','Telefoon','06…'],['mob','Mobiel (2e nummer)','06…'],['web','Website','https://'],['x','Twitter / X','@'],['ig','Instagram','@'],['snap','Snapchat',''],['of','OnlyFans',''],['fc','Fancentro',''],['f2f','F2F',''],['lf','Loyalfans',''],['tg','Telegram','@']];

/* ---- omhoog via bellen/sms (alleen NL) of Bitcoin (buiten NL) — zelfde idee als bump.js ---- */
function adIsNl(a){if(window.PD&&PD.bumpIsNl)return PD.bumpIsNl(a);if(window.PD_BUMP&&PD_BUMP.isNl)return PD_BUMP.isNl(a);return true;}
function btcBump(adId,done){const d=db();const r=d.pay.rates;const a=d.ads.find(x=>x.id===adId);
  const m=document.createElement('div');m.className='pdx-modal';m.innerHTML=`<div><div class="pdx-card-h" style="border-radius:.6rem .6rem 0 0"><span><i class="fa-brands fa-bitcoin"></i> Omhoog plaatsen met Bitcoin · ${eur(r.smsCallEur)}</span><button class="pdx-btn sm" data-x>✕</button></div>
   <div class="pdx-card-b pdx-small"><p>Kosten: <b>${eur(r.smsCallEur)}</b> — hetzelfde als omhoog plaatsen met credits. Het Bitcoin-adres en het bedrag in BTC worden getoond zodra je de betaling start, tegen de koers op dat moment.</p>
   <div class="pdx-card pdx-card-b" style="margin:10px 0"><div class="pdx-xs pdx-muted">Bitcoin-adres</div><div>Wordt getoond zodra je de betaling start</div><div class="pdx-xs pdx-muted" style="margin-top:8px">Bedrag in BTC</div><div>Wordt berekend tegen de koers op het moment van betalen</div></div>
   <button class="pdx-btn pd" id="btcGo" style="width:100%"><i class="fa-brands fa-bitcoin"></i> Betaling starten</button>
   <p class="pdx-xs pdx-muted" id="btcMsg" style="margin-top:10px"></p>
   <p class="pdx-xs pdx-muted">Na ontvangst van de betaling gaat je advertentie automatisch omhoog. Liever nu? Gebruik credits.</p></div></div>`;
  document.body.appendChild(m);const close=()=>m.remove();m.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);m.onclick=e=>{if(e.target===m)close();};
  m.querySelector('#btcGo').onclick=()=>{const btn=m.querySelector('#btcGo'),msg=m.querySelector('#btcMsg');
    btn.disabled=true;btn.innerHTML='<i class="fa fa-spinner fa-spin"></i> Betaling voorbereiden…';
    setTimeout(()=>{btn.disabled=false;btn.innerHTML='<i class="fa-brands fa-bitcoin"></i> Betaling starten';
      msg.textContent='Het Bitcoin-adres en het exacte bedrag in BTC verschijnen hier zodra de betaling beschikbaar is, tegen de koers op dat moment. Je kunt ook omhoog plaatsen met credits.';},700);};}
function smsBump(adId,done){const d=db();const r=d.pay.rates;const call=d.pay.methods.find(m=>m.k==='call')||{},sms=d.pay.methods.find(m=>m.k==='sms')||{};
  const m=document.createElement('div');m.className='pdx-modal';m.innerHTML=`<div><div class="pdx-card-h" style="border-radius:.6rem .6rem 0 0"><span><i class="fa fa-phone"></i> 1× omhoog via bellen of sms · ${eur(r.smsCallEur)}</span><button class="pdx-btn sm" data-x>✕</button></div>
   <div class="pdx-card-b pdx-small"><p>Geen credits nodig. Je betaalt eenmalig via je telefoonrekening en krijgt een code.</p>
   <div class="pdx-grid pdx-g2" style="margin:10px 0"><div class="pdx-card pdx-card-b"><b><i class="fa fa-phone"></i> Bellen</b><div>${esc(window.PD_BUMP?PD_BUMP.NUMBER_0906:'0906-2020290')}</div><div class="pdx-xs pdx-muted">${esc(call.via||'')}</div></div><div class="pdx-card pdx-card-b"><b><i class="fa fa-comment-sms"></i> Sms</b><div>PAYDATES naar 3010</div><div class="pdx-xs pdx-muted">${esc(sms.via||'')}</div></div></div>
   <label class="pdx-lbl">Code uit het gesprek of de sms</label><div class="pdx-row"><input class="pdx-in" id="sbCode" style="flex:1" maxlength="8" placeholder="bijv. 4K7Q2"><button class="pdx-btn pd" id="sbGo">Code controleren</button></div><p class="pdx-xs" id="sbMsg" style="margin-top:6px;color:#c92a2a"></p>
   <p class="pdx-xs pdx-muted">Bellen en sms zijn alleen beschikbaar in Nederland. De code ontvang je na het bellen of sms’en.</p></div></div>`;
  document.body.appendChild(m);const close=()=>m.remove();m.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);m.onclick=e=>{if(e.target===m)close();};
  m.querySelector('#sbGo').onclick=()=>{const c=m.querySelector('#sbCode').value.replace(/\s|-/g,'');const msg=m.querySelector('#sbMsg');
    if(!/^[0-9A-Za-z]{4,8}$/.test(c))return msg.textContent='Ongeldige code.';const d2=db();d2.smsCodes=d2.smsCodes||[];const sc=d2.smsCodes.find(x=>x.code.toUpperCase()===c.toUpperCase());
    if(!sc)return msg.textContent='Deze code is onbekend. Controleer de code uit het gesprek of de sms.';if(sc.used)return msg.textContent='Deze code is al gebruikt.';if(Date.now()-+new Date(sc.at)>864e5)return msg.textContent='Deze code is verlopen (24 uur geldig).';sc.used=P.now();const a=d2.ads.find(x=>x.id===adId);a.bumps=(a.bumps||0)+1;a.bumpedAt=a.lastBump=P.now();const u=d2.users.find(x=>x.id===a.owner);
    if(u)ledger(u,0,'1× omhoog via bellen/sms ('+eur(r.smsCallEur)+', geen credits): '+a.title);d2.audit.unshift({at:P.now(),actor:u?u.username:'?',action:'ad-bump-sms',target:a.id,detail:eur(r.smsCallEur)+' via telefoon'});save(d2);close();toast('Omhoog geplaatst');done&&done();};}

/* ================= MIJN ADVERTENTIES ================= */
function pageMyAds(root){
  const u=P.requireLogin(); if(!u)return;
  const d=db(); const R=d.pay.rates; const ads=d.ads.filter(a=>a.owner===u.id&&a.status!=='verwijderd');
  root.innerHTML=`<div class="pdx-side">${accBar(u,'ads')}<div style="display:grid;gap:16px;min-width:0">
   <div class="pdx-between"><div><h1 class="pdx-h1">Mijn advertenties</h1><p class="pdx-sub">Wallet: <b id="bal">${u.credits}</b> credits${u.bonus?` + <b>${u.bonus}</b> bonus`:''} · <a href="credits.html" style="color:#7351c0">opwaarderen</a></p></div><a href="advertentie-plaatsen.html" class="pdx-btn pd"><i class="fa fa-plus"></i> Nieuwe advertentie</a></div>
   <div class="pdx-card pdx-card-b pdx-small" style="background:#f6f3fc"><b><i class="fa fa-arrow-up" style="color:#7351c0"></i> Hoger in de lijst, vanaf ${eur(R.smsCallEur)}:</b> in Nederland 1× bellen of sms (${eur(R.smsCallEur)}, geen credits nodig) · buiten Nederland credits of Bitcoin · omhoog ${R.bump} cr · bundel 10× ${R.bump10} cr · automatisch elke dag ${R.autoBumpDay} cr · VIP-plaatsing ${R.vip7} cr (7 dagen, eenmalig).</div>
   ${demoNote}
   ${ads.length?ads.map(a=>`<div class="pdx-card" data-ad="${a.id}"><div class="pdx-card-h"><span>${esc(a.title)} ${a.vip?'<span class="pdx-badge gold">VIP</span>':''} ${a.top?'<span class="pdx-badge pd">TOP</span>':''} ${a.auto?'<span class="pdx-badge ok"><i class="fa fa-rotate"></i> Auto</span>':''}</span>${adBadge(a)}</div>
     <div class="pdx-card-b"><div class="pdx-grid pdx-g4 pdx-small" style="margin-bottom:12px"><div><span class="pdx-muted">Categorie</span><br><b>${esc(a.cat)} · ${esc((a.types||[a.type]).join(', '))}</b></div><div><span class="pdx-muted">Locatie</span><br><b>${esc(a.city)}</b></div><div><span class="pdx-muted">Loopt tot</span><br><b>${fmtD(a.expires)}</b></div><div><span class="pdx-muted">Weergaven / kliks</span><br><b>${(a.views||0).toLocaleString('nl-NL')} / ${(a.clicks||0).toLocaleString('nl-NL')}</b></div></div>
     ${a.modNote?`<p class="pdx-small" style="color:#c92a2a;margin-bottom:10px"><i class="fa fa-circle-exclamation"></i> Moderatie: ${esc(a.modNote)}</p>`:''}
     <div class="pdx-row" style="margin-bottom:8px">
      <a class="pdx-btn sm" href="advertentie-plaatsen.html?edit=${a.id}"><i class="fa fa-pen"></i> Bewerken</a>
      ${a.status==='live'?`<button class="pdx-btn sm" data-act="pause"><i class="fa fa-pause"></i> Pauzeren</button>`:a.status==='gepauzeerd'?`<button class="pdx-btn sm" data-act="resume"><i class="fa fa-play"></i> Hervatten</button>`:''}
      <button class="pdx-btn sm" data-act="extend"><i class="fa fa-calendar-plus"></i> Verlengen +${d.settings.adDays} dagen</button>
      <a class="pdx-btn sm" href="advertentie.html?${a.listingId?'id='+a.listingId:'ad='+a.id}" target="_blank"><i class="fa fa-eye"></i> Bekijk</a>
      <button class="pdx-btn sm red" data-act="del"><i class="fa fa-trash"></i> Verwijderen</button></div>
     <div class="pdx-row" style="padding-top:8px;border-top:1px solid #eef1f7"><span class="pdx-xs pdx-muted" style="width:100%">Promoten${a.bumpStock?` · nog <b>${a.bumpStock}×</b> omhoog in je bundel`:''}${a.lastBump||a.bumpedAt?` · laatst omhoog ${fmtDT(a.lastBump||a.bumpedAt)}`:''}</span>
      ${adIsNl(a)?`<button class="pdx-btn sm pd" data-act="sms" ${a.status!=='live'?'disabled':''}><i class="fa fa-phone"></i> Omhoog via bellen/sms · ${eur(R.smsCallEur)}</button>`:`<button class="pdx-btn sm pd" data-act="btc" ${a.status!=='live'?'disabled':''}><i class="fa-brands fa-bitcoin"></i> Omhoog met Bitcoin · ${eur(R.smsCallEur)}</button>`}
      <button class="pdx-btn sm" data-act="bump" ${a.status!=='live'?'disabled':''}><i class="fa fa-arrow-up"></i> ${a.bumpStock?'Omhoog uit bundel':'Omhoog · '+R.bump+' cr'}</button>
      <button class="pdx-btn sm" data-act="bundle"><i class="fa fa-layer-group"></i> Bundel 10× · ${R.bump10} cr</button>
      <label class="pdx-opt" style="padding:4px 10px"><input type="checkbox" data-auto ${a.auto?'checked':''}> Elke dag automatisch omhoog · ${R.autoBumpDay} cr/dag</label>
      <button class="pdx-btn sm" data-act="vip" ${a.status!=='live'?'disabled':''}><i class="fa fa-crown"></i> VIP-plaatsing · ${R.vip7} cr · 7 dagen</button></div></div></div>`).join(''):'<div class="pdx-card pd-empty"><span class="ic"><i class="fa fa-rectangle-list"></i></span><b>Je hebt nog geen advertenties</b><p>Maak je eerste advertentie aan. Na moderatie staat hij online en kun je hem hier omhoog plaatsen, verlengen of pauzeren.</p><a class="pdx-btn pd" href="advertentie-plaatsen.html"><i class="fa fa-plus"></i> Nieuwe advertentie</a></div>'}
  </div></div>`;
  bindLogout();
  const again=()=>pageMyAds(root);
  root.querySelectorAll('[data-auto]').forEach(c=>c.onchange=()=>{const id=c.closest('[data-ad]').dataset.ad;const d2=db();const a=d2.ads.find(x=>x.id===id);
    if(c.checked&&me().credits<R.autoBumpDay){c.checked=false;return toast('Minimaal '+R.autoBumpDay+' credits nodig');}a.auto=c.checked;a.autoSince=c.checked?P.now():null;save(d2);audit('ad-auto',id,c.checked?'aan':'uit');toast(c.checked?'Automatisch omhoog staat aan ('+R.autoBumpDay+' cr per dag van je saldo)':'Automatisch omhoog uit');again();});
  root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{
    const id=b.closest('[data-ad]').dataset.ad; const act=b.dataset.act;
    const mut=fn=>{const d2=db();const a=d2.ads.find(x=>x.id===id);fn(a,d2);save(d2);};
    if(act==='sms')return smsBump(id,again);
    if(act==='btc')return btcBump(id,again);
    if(act==='pause')mut(a=>a.status='gepauzeerd');
    if(act==='resume')mut(a=>a.status='live');
    if(act==='extend')mut((a,d2)=>{const base=Math.max(Date.now(),+new Date(a.expires));a.expires=new Date(base+d2.settings.adDays*864e5).toISOString();if(a.status==='verlopen')a.status='live';});
    if(act==='bump'){const a0=db().ads.find(x=>x.id===id);if(a0.bumpStock)mut(a=>{a.bumpStock--;a.bumps=(a.bumps||0)+1;a.bumpedAt=a.lastBump=P.now();});
      else if(!spend(R.bump,'Omhoog plaatsen',d2=>{const a=d2.ads.find(x=>x.id===id);a.bumps=(a.bumps||0)+1;a.bumpedAt=a.lastBump=P.now();}))return;}
    if(act==='bundle'&&!spend(R.bump10,'Bundel 10× omhoog',d2=>{const a=d2.ads.find(x=>x.id===id);a.bumpStock=(a.bumpStock||0)+10;}))return;
    if(act==='top')act='vip';
    if(act==='vip'&&!spend(R.vip7,'VIP-plaatsing (7 dagen, eenmalig)',d2=>{const a=d2.ads.find(x=>x.id===id);a.vip=true;a.vipUntil=new Date(Date.now()+7*864e5).toISOString();}))return;
    if(act==='del'){if(!confirm('Advertentie verwijderen? Hij gaat direct offline.'))return;mut(a=>{a.prevStatus=a.status;a.status='verwijderd';a.deletedAt=P.now();a.deletedBy='eigenaar';a.auto=false;});}
    audit('ad-'+act,id,'door eigenaar');toast({pause:'Gepauzeerd',resume:'Weer online',extend:'Verlengd',bump:'Omhoog geplaatst',bundle:'10× omhoog toegevoegd',top:'VIP ad actief',vip:'VIP ad actief',del:'Verwijderd'}[act]);again();
  });
  // Boost uit de bottom-nav: mijn-advertenties.html?boost=<id>&m=sms|cr
  if(!pageMyAds._boosted&&qs('boost')){pageMyAds._boosted=true;const card=root.querySelector(`[data-ad="${CSS.escape(qs('boost'))}"]`);
    if(card){card.scrollIntoView({block:'center'});card.style.boxShadow='0 0 0 3px #7351c0';setTimeout(()=>card.style.boxShadow='',2500);
      const m=qs('m');if(m==='sms')smsBump(qs('boost'),again);
      else if(m==='btc')btcBump(qs('boost'),again);
      else if(m==='cr'){const btn=card.querySelector('[data-act="bump"]');if(btn&&!btn.disabled&&confirm('1× omhoog plaatsen voor '+R.bump+' credits?'))btn.click();}}}
}

/* ================= WIZARD (plaatsen + bewerken) ================= */
function pageWizard(root){
  const u=P.requireLogin(); if(!u)return;
  const d=db(); const R=d.pay.rates; const editId=qs('edit'); const ex=editId?d.ads.find(a=>a.id===editId&&a.owner===u.id):null;
  const cities=[...new Set(((window.PD_DATA&&PD_DATA.L)||[]).map(x=>x.c).filter(Boolean).concat(['Amsterdam','Rotterdam','Den Haag','Utrecht','Eindhoven','Groningen','Tilburg','Almere','Breda','Nijmegen','Arnhem','Haarlem','Zwolle','Maastricht','Leiden']))].sort();
  const cats=(d.cats||[]).filter(c=>c.active).sort((a,b)=>a.order-b.order).map(c=>c.k);
  const types=(d.adTypes||[]).filter(t=>t.active).sort((a,b)=>a.order-b.order).map(t=>t.t);
  const E=ex||{};
  const S={step:0,cat:E.cat||cats[0]||'Vrouw',types:E.types||(E.type?[E.type]:['Escort']),gender:E.gender||'',name:E.name||u.name||'',title:E.title||'',subtitle:E.subtitle||'',desc:E.desc||'',age:E.age||'',city:E.city||u.city||'',
    photos:E.photos||0,videos:E.videos||0,audio:!!E.audio,kenm:Object.assign({},E.kenm||{}),mog:new Map((E.mog||[]).map(m=>[m[0],m[1]||''])),
    hour:E.hour||'',ratesIn:E.ratesIn||(E.prices&&E.prices.length?E.prices:[['30 minuten',''],['1 uur',''],['2 uur','']]),ratesOut:E.ratesOut||[['1 uur',''],['2 uur',''],['Nacht','']],
    avail:E.avail||DAYS.map(dg=>[dg,'']),ct:Object.assign({tel:(E.contact||{}).tel||''},E.ct||{}),wa:E.contact?!!E.contact.wa:true,dm:E.dm!==false,reviews:!E.reviewsOff,
    vis:'none',topDays:0,vip:false,auto:!!E.auto};
  const steps=['Categorie','Profiel','Foto’s & media','Uiterlijk','Mogelijkheden','Tarieven & tijden','Contact','Zichtbaarheid','Controleren'];
  if(u.role==='klant'){root.innerHTML=`<div class="pdx-side">${accBar(u,'new')}<div class="pdx-card pdx-card-b"><h1 class="pdx-h1">Advertentie plaatsen</h1><p class="pdx-sub" style="margin:8px 0 14px">Met een klantaccount kun je geen advertenties plaatsen. Zet je account om naar adverteerder via je <a href="dashboard.html" style="color:#7351c0">dashboard</a>.</p></div></div>`;bindLogout();return;}
  const cost=()=>({none:0,bump:R.bump,bundle:R.bump10,sms:0}[S.vis]||0)+(S.vip?R.vip7:0)+(+R.adPrice||0);
  const isMan=()=>['Man','Shemale','Trans'].includes(S.cat);
  const priceRows=(k,arr)=>arr.map((p,i)=>`<div class="pdx-row" style="margin-bottom:6px"><input class="pdx-in" style="flex:1" data-${k}t="${i}" value="${esc(p[0])}" placeholder="Duur, bijv. 1 uur"><input class="pdx-in" style="width:110px" data-${k}p="${i}" value="${esc(String(p[1]).replace('€',''))}" placeholder="€" inputmode="numeric"></div>`).join('')+`<button type="button" class="pdx-btn sm" data-addrow="${k}">+ Regel</button>`;
  function view(){
    const st=S.step;
    const body=[
     ()=>`<div class="pdx-f two"><div class="full"><span class="pdx-lbl">Ik adverteer als</span><div class="pdx-grid pdx-g3">${cats.map(c=>`<label class="pdx-opt"><input type="radio" name="cat" value="${esc(c)}" ${S.cat===c?'checked':''}> ${esc(c)}</label>`).join('')}</div></div>
       <div class="full"><span class="pdx-lbl">Soort advertentie (meerdere mogelijk)</span><div class="pdx-grid pdx-g3">${types.map(c=>`<label class="pdx-opt"><input type="checkbox" name="type" value="${esc(c)}" ${S.types.includes(c)?'checked':''}> ${esc(c)}</label>`).join('')}</div></div></div>`,
     ()=>`<div class="pdx-f two"><div><label class="pdx-lbl">Weergavenaam *</label><input class="pdx-in" id="wName" maxlength="40" value="${esc(S.name)}" placeholder="Bijv. Sophie"></div>
       <div><label class="pdx-lbl">Leeftijd * (21+)</label><input class="pdx-in" id="wAge" type="number" min="21" max="99" value="${esc(S.age)}"></div>
       <div><label class="pdx-lbl">Geslacht</label><select class="pdx-in" id="wGender">${['','Vrouw','Man','Trans','Non-binair','Stel'].map(g=>`<option ${S.gender===g?'selected':''} value="${g}">${g||'— kies —'}</option>`).join('')}</select></div>
       <div><label class="pdx-lbl">Gemeente / stad *</label><input class="pdx-in" id="wCity" list="wCities" value="${esc(S.city)}"><datalist id="wCities">${cities.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
       <div class="full"><label class="pdx-lbl">Titel *</label><input class="pdx-in" id="wTitle" maxlength="70" value="${esc(S.title)}" placeholder="Bijv. Sophie – discreet en gezellig in Rotterdam"></div>
       <div class="full"><label class="pdx-lbl">Subtitel</label><input class="pdx-in" id="wSub" maxlength="90" value="${esc(S.subtitle)}" placeholder="Korte zin onder je naam"></div>
       <div class="full"><label class="pdx-lbl">Omschrijving *</label><textarea class="pdx-in" id="wDesc" maxlength="3000" rows="6" placeholder="Vertel iets over jezelf, je services en afspraken. Geen telefoonnummers in de tekst.">${esc(S.desc)}</textarea></div></div>`,
     ()=>`<p class="pdx-small pdx-muted" style="margin-bottom:10px">Upload tot 12 foto’s. Eerste foto = hoofdfoto (avatar). Alleen eigen, recent beeld.</p>
       <div class="pdx-grid" style="grid-template-columns:repeat(6,minmax(0,1fr))">${Array.from({length:12},(_,i)=>`<div class="pdx-ph${i<S.photos?' on':''}" data-ph="${i}">${i<S.photos?'<i class="fa fa-image"></i>':'<i class="fa fa-plus"></i>'}</div>`).join('')}</div>
       <p class="pdx-xs pdx-muted" style="margin-top:8px">${S.photos} / 12 foto’s · in productie: check op dubbele/gestolen foto’s + handmatige moderatie.</p>
       <div class="pdx-f two" style="margin-top:12px"><div><label class="pdx-lbl">Video’s</label><select class="pdx-in" id="wVid">${[0,1,2,3].map(n=>`<option ${S.videos===n?'selected':''}>${n}</option>`).join('')}</select><span class="pdx-xs pdx-muted">1e video gratis, extra video’s 20 credits</span></div>
       <label class="pdx-opt"><input type="checkbox" id="wAud" ${S.audio?'checked':''}> Audiobericht (stemfragment) toevoegen</label></div>`,
     ()=>`<div class="pdx-f two">${KENM.filter(k=>k[0]!=='Penisgrootte'||isMan()).filter(k=>k[0]!=='BH maat'||!['Man'].includes(S.cat)).map(([k,o])=>`<div><label class="pdx-lbl">${esc(k)}</label>${o?`<select class="pdx-in" data-kenm="${esc(k)}"><option value="">—</option>${o.map(v=>`<option ${S.kenm[k]===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`:`<input class="pdx-in" data-kenm="${esc(k)}" value="${esc(S.kenm[k]||'')}" placeholder="${k.startsWith('Gesproken')?'Nederlands, Engels':'bijv. 170 Cm'}">`}</div>`).join('')}</div>`,
     ()=>`<p class="pdx-small pdx-muted" style="margin-bottom:8px">Vink aan wat je aanbiedt. Optioneel: meerprijs in euro’s. Gekozen: <b id="mogN">${S.mog.size}</b></p>${Object.entries(MOG).map(([g,L])=>`<details class="pdx-card" style="margin-bottom:8px" ${g==='Standaard'||(g==='Online'&&S.types.includes('Online'))||(g==='Massage'&&S.types.includes('Erotische massage'))||(g==='BDSM'&&S.types.includes('BDSM'))?'open':''}><summary class="pdx-card-h" style="cursor:pointer">${esc(g)} <span class="pdx-xs pdx-muted">${L.filter(x=>S.mog.has(x)).length} / ${L.length}</span></summary><div class="pdx-card-b pdx-grid pdx-g3">${L.map(x=>`<div class="pdx-row" style="gap:6px;flex-wrap:nowrap"><label class="pdx-opt" style="flex:1;padding:6px 8px"><input type="checkbox" data-mog="${esc(x)}" ${S.mog.has(x)?'checked':''}> ${esc(x)}</label><input class="pdx-in" style="width:64px;padding:6px" data-mogp="${esc(x)}" value="${esc(S.mog.get(x)||'')}" placeholder="+€"></div>`).join('')}</div></details>`).join('')}`,
     ()=>`<div class="pdx-f two"><div><label class="pdx-lbl">Uurtarief (vanaf, €)</label><input class="pdx-in" id="wHour" inputmode="numeric" value="${esc(S.hour)}"></div><div></div>
       <div><span class="pdx-lbl">Ontvangst prijzen</span>${priceRows('in',S.ratesIn)}</div><div><span class="pdx-lbl">Escort prijzen</span>${priceRows('out',S.ratesOut)}</div>
       <div class="full"><span class="pdx-lbl">Beschikbaarheid</span><div style="display:grid;gap:6px">${S.avail.map((a,i)=>{const m=/^(\d\d:\d\d) – (\d\d:\d\d)$/.exec(a[1]||'');const mode=!a[1]?'niet':a[1]==='Hele dag'?'hele':'tijd';return `<div class="pdx-row" style="flex-wrap:nowrap"><b style="width:96px" class="pdx-small">${a[0]}</b><select class="pdx-in" style="width:140px" data-avm="${i}">${[['niet','Niet beschikbaar'],['hele','Hele dag'],['tijd','Van – tot']].map(o=>`<option value="${o[0]}" ${mode===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><input class="pdx-in" type="time" style="width:110px" data-avf="${i}" value="${m?m[1]:'10:00'}" ${mode==='tijd'?'':'disabled'}><input class="pdx-in" type="time" style="width:110px" data-avt="${i}" value="${m?m[2]:'22:00'}" ${mode==='tijd'?'':'disabled'}></div>`}).join('')}</div></div></div>`,
     ()=>`<div class="pdx-f two">${CT.map(([k,l,ph])=>`<div><label class="pdx-lbl">${l}</label><input class="pdx-in" data-ct="${k}" value="${esc(S.ct[k]||'')}" placeholder="${ph}"></div>`).join('')}
       <label class="pdx-opt"><input type="checkbox" id="wWa" ${S.wa?'checked':''}> WhatsApp tonen (op telefoonnummer)</label><label class="pdx-opt"><input type="checkbox" id="wDm" ${S.dm?'checked':''}> Berichten via Paydates (e-mail verborgen)</label>
       <label class="pdx-opt"><input type="checkbox" id="wRev" ${S.reviews?'checked':''}> Reviews toestaan op deze advertentie</label></div>`,
     ()=>`<p class="pdx-small pdx-muted" style="margin-bottom:10px">Plaatsen is ${+R.adPrice?R.adPrice+' credits':'gratis'} (${d.settings.adDays} dagen). Kies optioneel extra zichtbaarheid. Wallet: <b>${me().credits}</b> credits.</p>
       <div style="display:grid;gap:8px">${[['none','Geen extra','Je advertentie komt op volgorde van plaatsing in de lijst'],['sms','1× omhoog via bellen of sms (alleen NL) · '+eur(R.smsCallEur),'Alleen in Nederland. Buiten Nederland kies je credits of Bitcoin bij Mijn advertenties.'],['bump','Direct omhoog · '+R.bump+' cr','Bovenaan in de lijst van je stad'],['bundle','Bundel 10× omhoog · '+R.bump10+' cr','1× nu, 9× wanneer jij wilt (25% voordeel)']].map(o=>`<label class="pdx-opt"><input type="radio" name="vis" value="${o[0]}" ${S.vis===o[0]?'checked':''}><span><b>${o[1]}</b><br><span class="pdx-xs pdx-muted">${o[2]}</span></span></label>`).join('')}
       <label class="pdx-opt"><input type="checkbox" id="wAuto" ${S.auto?'checked':''}><span><b>Elke dag automatisch omhoog</b> · ${R.autoBumpDay} cr per dag van je saldo<br><span class="pdx-xs pdx-muted">Prepaid: stopt als je saldo op is of als je het uitzet; wordt pas afgeschreven na goedkeuring</span></span></label>
       <label class="pdx-opt"><input type="checkbox" id="wVip" ${S.vip?'checked':''}><span><b>VIP-plaatsing</b> · ${R.vip7} cr (€ 30)<br><span class="pdx-xs pdx-muted">Eenmalig te kopen, 7 dagen zichtbaar: gouden kader, VIP-rij, stories en dagelijkse gratis bump</span></span></label></div>
       <div class="pdx-between" style="margin-top:12px;font-size:14px"><span>Nu af te rekenen</span><b id="wCost">${cost()} credits</b></div>`,
     ()=>{const okKyc=me().kyc==='goedgekeurd';const ctN=CT.filter(c=>S.ct[c[0]]).length;return `<div class="pdx-grid pdx-g2 pdx-small"><div><span class="pdx-muted">Categorie</span><br><b>${esc(S.cat)} · ${esc(S.types.join(', '))}</b></div><div><span class="pdx-muted">Naam &amp; stad</span><br><b>${esc(S.name||'—')} · ${esc(S.city||'—')}</b></div><div><span class="pdx-muted">Titel</span><br><b>${esc(S.title||'—')}</b></div><div><span class="pdx-muted">Media</span><br><b>${S.photos} foto’s · ${S.videos} video’s${S.audio?' · audio':''}</b></div><div><span class="pdx-muted">Mogelijkheden</span><br><b>${S.mog.size}</b></div><div><span class="pdx-muted">Contactkanalen</span><br><b>${ctN}</b>${S.dm?' + berichten':''}</div><div><span class="pdx-muted">Beschikbaar</span><br><b>${S.avail.filter(a=>a[1]).length} dagen</b></div><div><span class="pdx-muted">Extra’s</span><br><b>${[{sms:'Omhoog via bellen/sms',bump:'Omhoog',bundle:'10× omhoog'}[S.vis],S.auto&&'Auto-omhoog',S.vip&&'VIP-plaatsing (7 dagen, eenmalig)'].filter(Boolean).join(', ')||'geen'}</b></div><div><span class="pdx-muted">Kosten nu</span><br><b>${cost()} credits</b> (wallet ${me().credits})</div></div>
       ${okKyc?'':'<div class="pdx-demo" style="margin-top:12px"><i class="fa fa-id-card"></i><div>Je account is nog niet geverifieerd. Je advertentie wordt na moderatie geplaatst <b>zonder</b> paars vinkje. <a href="kyc.html" style="color:#7351c0;font-weight:600">Nu verifiëren</a></div></div>'}
       <label class="pdx-opt" style="margin-top:12px"><input type="checkbox" id="wAgree"> Ik bevestig dat ik 21+ ben, de foto’s van mijzelf zijn en ik akkoord ga met de <a href="algemene-voorwaarden.html" target="_blank" style="color:#7351c0">voorwaarden</a>. Geen dwang, geen derden.</label>`;}
    ][st]();
    root.innerHTML=`<div class="pdx-side">${accBar(u,'new')}<div style="display:grid;gap:16px;min-width:0"><div><h1 class="pdx-h1">${ex?'Advertentie bewerken':'Nieuwe advertentie plaatsen'}</h1><p class="pdx-sub">Stap ${st+1} van ${steps.length}: ${steps[st]}</p></div>
     <div class="wz-prog" role="progressbar" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="${st+1}" aria-label="Stap ${st+1} van ${steps.length}: ${steps[st]}"><div class="wz-prog-bar" style="width:${Math.round(((st+1)/steps.length)*100)}%"></div></div>${ex?`<ol class="wz-jump">${steps.map((s,i)=>`<li><button type="button" data-go="${i}" class="${i===st?'on':''}">${i+1}. ${s}</button></li>`).join('')}</ol>`:''}
     <div class="pdx-card"><div class="pdx-card-b" id="wBody">${body}</div><div class="pdx-card-b pdx-between" style="border-top:1px solid #eef1f7"><button class="pdx-btn" id="wPrev" ${st?'':'disabled'}><i class="fa fa-angle-left"></i> Vorige</button><span class="pdx-xs pdx-muted" id="wErr" style="color:#c92a2a"></span>${st<steps.length-1?'<button class="pdx-btn pd" id="wNext">Volgende <i class="fa fa-angle-right"></i></button>':`<button class="pdx-btn pd" id="wDone"><i class="fa fa-paper-plane"></i> ${ex?'Wijzigingen opslaan':'Plaatsen'}${cost()?' · '+cost()+' cr':''}</button>`}</div></div>
     ${demoNote}</div></div>`;
    bindLogout();
    root.querySelectorAll('[data-ph]').forEach(p=>p.onclick=()=>{collect();const i=+p.dataset.ph;S.photos=i<S.photos?i:i+1;view();});
    root.querySelectorAll('[data-addrow]').forEach(b=>b.onclick=()=>{collect();(b.dataset.addrow==='in'?S.ratesIn:S.ratesOut).push(['','']);view();});
    root.querySelectorAll('[data-avm]').forEach(s=>s.onchange=()=>{const i=s.dataset.avm;$(`[data-avf="${i}"]`).disabled=$(`[data-avt="${i}"]`).disabled=s.value!=='tijd';});
    root.querySelectorAll('[data-mog]').forEach(c=>c.onchange=()=>{collect();$('#mogN').textContent=S.mog.size;});
    root.querySelectorAll('[data-go]').forEach(li=>li.onclick=()=>{collect();S.step=+li.dataset.go;view();});
    root.querySelectorAll('input[name=vis],#wVip,#wAuto').forEach(e=>e.onchange=()=>{collect();const c=$('#wCost');if(c)c.textContent=cost()+' credits';});
    $('#wPrev').onclick=()=>{collect();S.step--;view();};
    const n=$('#wNext');if(n)n.onclick=()=>{collect();const e=validate();if(e){$('#wErr').textContent=e;return;}S.step++;view();};
    const dn=$('#wDone');if(dn)dn.onclick=finish;
  }
  function collect(){const v=id=>{const e=$('#'+id);return e?(e.type==='checkbox'?e.checked:e.value):undefined};const all=s=>[...root.querySelectorAll(s)];
    const c=document.querySelector('input[name=cat]:checked');if(c)S.cat=c.value;
    if(all('input[name=type]').length)S.types=all('input[name=type]:checked').map(x=>x.value);
    if($('#wTitle')){S.name=v('wName').trim();S.age=v('wAge');S.gender=v('wGender');S.city=v('wCity').trim();S.title=v('wTitle').trim();S.subtitle=v('wSub').trim();S.desc=v('wDesc').trim();}
    if($('#wVid')){S.videos=+v('wVid');S.audio=v('wAud');}
    all('[data-kenm]').forEach(e=>{S.kenm[e.dataset.kenm]=e.value.trim();});
    if(all('[data-mog]').length){all('[data-mog]').forEach(e=>{const k=e.dataset.mog;const p=(root.querySelector(`[data-mogp="${CSS.escape(k)}"]`)||{}).value||'';if(e.checked)S.mog.set(k,p.replace(/[^\d,.]/g,''));else S.mog.delete(k);});}
    if($('#wHour')){S.hour=v('wHour').replace(/[^\d]/g,'');['in','out'].forEach(k=>{const arr=k==='in'?S.ratesIn:S.ratesOut;arr.forEach((p,i)=>{p[0]=($(`[data-${k}t="${i}"]`)||{}).value||'';p[1]=(($(`[data-${k}p="${i}"]`)||{}).value||'').replace(/[^\d]/g,'');});});
      S.avail=S.avail.map((a,i)=>{const m=$(`[data-avm="${i}"]`).value;return [a[0],m==='niet'?'':m==='hele'?'Hele dag':$(`[data-avf="${i}"]`).value+' – '+$(`[data-avt="${i}"]`).value];});}
    all('[data-ct]').forEach(e=>{S.ct[e.dataset.ct]=e.value.trim();});
    if($('#wWa')){S.wa=v('wWa');S.dm=v('wDm');S.reviews=v('wRev');}
    const vs=document.querySelector('input[name=vis]:checked');if(vs){S.vis=vs.value;S.topDays=0;S.vip=v('wVip');S.auto=v('wAuto');}}
  function validate(){const s=S.step;
    if(s===0&&!S.types.length)return 'Kies minimaal één soort advertentie.';
    if(s===1){if(!S.name)return 'Vul een weergavenaam in.';if(!(+S.age>=21))return 'Adverteerders moeten 21+ zijn.';if(!S.city)return 'Kies een gemeente of stad.';if(S.title.length<5)return 'Titel is te kort.';if(S.desc.length<20)return 'Omschrijving: minimaal 20 tekens.';if(/(\+31|06)[\s-]?\d{8}/.test(S.desc))return 'Zet geen telefoonnummer in de tekst; gebruik het contactveld.';}
    if(s===2&&S.photos<1)return 'Voeg minimaal 1 foto toe.';
    if(s===6&&!CT.some(c=>S.ct[c[0]])&&!S.dm)return 'Kies minimaal één manier waarop klanten je kunnen bereiken.';
    if(s===7&&cost()>me().credits)return 'Onvoldoende credits voor deze extra’s. In Nederland kun je 1× omhoog via bellen of sms; anders koop je credits of betaal je met Bitcoin.';
    return '';}
  function finish(){collect();if(!$('#wAgree').checked){$('#wErr').textContent='Bevestig de voorwaarden.';return;}
    const c=cost(); if(c>me().credits){$('#wErr').textContent='Onvoldoende credits.';return;}
    const d2=db(); const usr=d2.users.find(x=>x.id===u.id); const mod=d2.settings.modRequired;
    let a=ex?d2.ads.find(x=>x.id===ex.id):null;
    if(!a){a={id:P.uid('a'),owner:u.id,created:P.now(),expires:new Date(Date.now()+d2.settings.adDays*864e5).toISOString(),bumps:0,views:0,clicks:0};d2.ads.unshift(a);}
    const clean=r=>r.filter(p=>p[0]&&p[1]);
    Object.assign(a,{title:S.title,subtitle:S.subtitle,name:S.name,gender:S.gender,cat:S.cat,type:S.types[0],types:S.types.slice(),city:S.city,desc:S.desc,age:+S.age,photos:S.photos,videos:S.videos,audio:S.audio,
      kenm:Object.fromEntries(Object.entries(S.kenm).filter(k=>k[1])),mog:[...S.mog.entries()],hour:+S.hour||0,ratesIn:clean(S.ratesIn),ratesOut:clean(S.ratesOut),prices:clean(S.ratesIn).concat(clean(S.ratesOut)),avail:S.avail,
      ct:Object.fromEntries(Object.entries(S.ct).filter(k=>k[1])),contact:{tel:S.ct.tel||'',wa:S.wa,mail:S.dm},dm:S.dm,reviewsOff:!S.reviews,auto:S.auto,
      incall:S.types.includes('Privé ontvangst'),outcall:S.types.includes('Escort'),status:mod?'wacht':'live',mod:mod?'in behandeling':'goedgekeurd',modNote:''});
    if(c){usr.credits-=c;ledger(usr,-c,'Extra’s bij plaatsen: '+S.title);}
    if(S.vis==='bump'||S.vis==='bundle'){a.bumps=(a.bumps||0)+1;a.bumpedAt=a.lastBump=P.now();} if(S.vis==='bundle')a.bumpStock=(a.bumpStock||0)+9;
    if(S.topDays){a.top=true;a.topUntil=new Date(Date.now()+S.topDays*864e5).toISOString();} if(S.vip){a.vip=true;a.vipUntil=new Date(Date.now()+7*864e5).toISOString();}
    d2.audit.unshift({at:P.now(),actor:usr.username,action:ex?'ad-edit':'ad-create',target:a.id,detail:S.title+(c?' · -'+c+' cr':'')});save(d2);
    root.innerHTML=`<div class="pdx-side">${accBar(u,'new')}<div class="pdx-card pdx-card-b" style="text-align:center;padding:40px"><div style="width:56px;height:56px;margin:0 auto;border-radius:50%;background:#2f9e4420;color:#2f9e44;display:flex;align-items:center;justify-content:center;font-size:24px"><i class="fa fa-check"></i></div><h1 class="pdx-h1" style="margin-top:12px">${mod?'Ingediend voor moderatie':'Je advertentie staat online'}</h1><p class="pdx-sub" style="margin-top:4px">${mod?'Een moderator controleert je advertentie (meestal binnen enkele uren).':''}${S.vis==='sms'?' Daarna kun je bij Mijn advertenties 1× omhoog via bellen of sms (in Nederland) of met credits of Bitcoin.':''}</p><div class="pdx-row" style="justify-content:center;margin-top:16px"><a href="mijn-advertenties.html" class="pdx-btn pd">Naar mijn advertenties</a><a href="advertentie.html?ad=${a.id}" class="pdx-btn" target="_blank"><i class="fa fa-eye"></i> Voorbeeld bekijken</a><a href="advertentie-plaatsen.html" class="pdx-btn">Nog een plaatsen</a></div></div></div>`;bindLogout();
  }
  view();
}

/* ================= VERIFICATIE: statuskaart (dashboard + verificatiepagina) ================= */
function kycReq(u){const d=db();return d.kyc.filter(k=>k.userId===u.id).sort((a,b)=>+new Date(b.submitted)-+new Date(a.submitted))[0]||null;}
function kycCard(u,compact){
  const k=kycReq(u); const st=u.kyc||'geen';
  const steps=[['Gegevens','Naam en geboortedatum zoals op je ID'],['Documenten','Foto van je ID-document (voor- en achterkant)'],['Selfie met code','Live selfie met jouw persoonlijke code'],['Beoordeling','Handmatige controle, meestal binnen 24 uur']];
  const done=st==='goedgekeurd'?4:st==='ingediend'?3:0;
  const head={geen:['Niet geverifieerd','Verifieer je account om het paarse vinkje te krijgen en hoger in de resultaten te staan.','','fa-id-card'],ingediend:['In behandeling','We beoordelen je aanvraag'+(k?' van '+fmtDT(k.submitted):'')+'. Je krijgt bericht zodra er een besluit is.','warn','fa-hourglass-half'],goedgekeurd:['Geverifieerd','Je advertenties tonen het paarse vinkje.','ok','fa-circle-check'],afgewezen:['Afgewezen','Pas aan wat hieronder staat en dien opnieuw in.','bad','fa-circle-xmark']}[st]||['—','','',''];
  return `<section class="pdx-card kyc-card" aria-labelledby="kycT"><div class="pdx-card-b"><div class="kyc-card-h"><span class="kyc-ic ${head[2]}"><i class="fa ${head[3]}"></i></span><div style="min-width:0"><h2 id="kycT">Verificatie · ${head[0]}</h2><p>${head[1]}</p></div></div>
   ${st==='afgewezen'&&k&&(k.reason||k.note)?`<div class="kyc-reason"><b>Reden:</b> ${esc(k.reason||k.note)}</div>`:''}
   <ol class="kyc-steps">${steps.map((s,i)=>`<li class="${i<done?'done':i===done&&st!=='goedgekeurd'&&st!=='ingediend'?'on':i===3&&st==='ingediend'?'on':''}"><span class="dot">${i<done?'<i class="fa fa-check"></i>':i+1}</span><span><b>${s[0]}</b>${compact?'':`<small>${s[1]}</small>`}</span></li>`).join('')}</ol>
   ${st==='geen'||st==='afgewezen'?`<a class="pdx-btn pd" href="kyc.html#start" ${compact?'':'id="kStart"'}>${st==='afgewezen'?'Opnieuw indienen':'Verificatie starten'}</a>`:compact?`<a class="pdx-btn" href="kyc.html">Status bekijken</a>`:''}
   ${k&&!compact?`<p class="pdx-xs pdx-muted" style="margin-top:10px">Aanvraag <span class="pd-id">${refOf(k.id)}</span> · ingediend ${fmtDT(k.submitted)}${k.reviewed?' · beoordeeld '+fmtDT(k.reviewed):''}</p>`:''}</div></section>`;
}
function refOf(id){let h=0;String(id).split('').forEach(c=>{h=(h*31+c.charCodeAt(0))>>>0;});return '#PD-'+String(1000+h%9000);}

/* ================= KYC (één kaart + indienformulier) ================= */
function pageKyc(root){
  const u=P.requireLogin(); if(!u)return;
  const code='PD-'+(String(u.id).split('').reduce((s,c)=>s+c.charCodeAt(0),0)*37%9000+1000);
  const isB=u.role==='bedrijf'; const MIN=+(db().settings.minAgeAdvertiser||21);
  const S={name:u.name||'',bd:'',kvk:u.company&&u.company.kvk||'',lic:'',docs:{}};
  const slots=[['idFront','ID-document voorzijde','Paspoort, ID-kaart of rijbewijs'],['idBack','ID-document achterzijde','Niet nodig bij paspoort: upload dan de fotopagina nogmaals'],['selfie','Selfie met code','Houd de code '+code+' zichtbaar naast je gezicht']].concat(isB?[['kvk','KvK-uittreksel','Niet ouder dan 3 maanden'],['lic','Exploitatievergunning','Pdf of foto van de vergunning']]:[]);
  function view(){
    const cu=db().users.find(x=>x.id===u.id); const st=cu.kyc||'geen'; const showForm=(st==='geen'||st==='afgewezen')&&location.hash==='#start';
    root.innerHTML=`<div class="pdx-side">${accBar(u,'kyc')}<div style="display:grid;gap:16px;min-width:0;max-width:760px">
     <div><h1 class="pdx-h1">Verificatie</h1><p class="pdx-sub">Verplicht voor adverteerders (${MIN}+). We controleren je identiteit één keer.</p></div>
     ${kycCard(cu,false)}
     ${showForm?`<form class="pdx-card" id="kF" novalidate><div class="pdx-card-h">Aanvraag indienen</div><div class="pdx-card-b" style="display:grid;gap:16px">
      <div class="pdx-f two"><div><label class="pdx-lbl" for="kName">Volledige naam (zoals op ID) *</label><input class="pdx-in" id="kName" autocomplete="name" value="${esc(S.name)}"></div><div><label class="pdx-lbl" for="kBd">Geboortedatum *</label><input class="pdx-in" id="kBd" inputmode="numeric" placeholder="dd-mm-jjjj" value="${esc(S.bd)}"></div>
      ${isB?`<div><label class="pdx-lbl" for="kKvk">KvK-nummer *</label><input class="pdx-in" id="kKvk" inputmode="numeric" maxlength="8" placeholder="8 cijfers" value="${esc(S.kvk)}"></div><div><label class="pdx-lbl" for="kLic">Vergunning (nummer + gemeente) *</label><input class="pdx-in" id="kLic" value="${esc(S.lic)}"></div>`:''}</div>
      <div><div class="pdx-lbl">Documenten *</div><div class="kyc-up">${slots.map(([k,l,h])=>`<label class="kyc-slot ${S.docs[k]?'ok':''}"><input type="file" accept="image/*,application/pdf" data-doc="${k}" ${k==='selfie'?'capture="user"':''}><i class="fa ${S.docs[k]?'fa-file-circle-check':'fa-cloud-arrow-up'}"></i><b>${l}</b><small>${S.docs[k]?esc(S.docs[k].name):esc(h)}</small></label>`).join('')}</div><p class="pdx-xs pdx-muted" style="margin-top:8px">JPG, PNG of pdf, max. 10 MB per bestand. Documenten worden versleuteld bewaard, alleen bekeken door de verificatiemedewerker en 30 dagen na het besluit verwijderd.</p></div>
      <label class="pdx-opt"><input type="checkbox" id="kAgree"> Ik verklaar dat ik ${MIN} jaar of ouder ben, uit vrije wil adverteer, dat de foto’s in mijn advertenties recent en van mijzelf zijn en dat de gegevens kloppen.</label>
      <div class="kyc-err" id="kErr" role="alert"></div>
      <div class="pdx-row" style="justify-content:flex-end"><a class="pdx-btn" href="kyc.html">Annuleren</a><button class="pdx-btn pd" id="kSend"><i class="fa fa-paper-plane"></i> Aanvraag indienen</button></div></div></form>`:''}
     <div class="pdx-card pdx-card-b pdx-small"><b>Wat we controleren</b><ul style="margin:6px 0 0 18px;list-style:disc;color:#5d738d;display:grid;gap:4px"><li>Je bent ${MIN} jaar of ouder (minimumleeftijd voor adverteerders)</li><li>Je ID-document is geldig en leesbaar</li><li>De selfie met code is live en van dezelfde persoon</li><li>De foto’s in je advertenties zijn eigen, recente foto’s</li>${isB?'<li>KvK-inschrijving en exploitatievergunning zijn geldig</li>':''}</ul><p style="margin-top:8px"><a href="verificatie.html" style="color:#7351c0;font-weight:600">Meer over verificatie en privacy →</a></p></div>
    </div></div>`;
    bindLogout();
    const ks=$('#kStart');if(ks)ks.onclick=e=>{e.preventDefault();location.hash='start';view();setTimeout(()=>{const f=$('#kF');if(f)f.scrollIntoView({behavior:'smooth',block:'start'});},30);};
    const f=$('#kF');if(!f)return;
    const col=()=>{S.name=$('#kName').value.trim();S.bd=$('#kBd').value.trim();if(isB){S.kvk=$('#kKvk').value.trim();S.lic=$('#kLic').value.trim();}};
    $$('[data-doc]').forEach(inp=>inp.onchange=()=>{const fl=inp.files&&inp.files[0];if(!fl)return;if(fl.size>10*1024*1024){$('#kErr').textContent='Bestand is groter dan 10 MB.';return;}if(!/^image\/|pdf$/.test(fl.type||'')){$('#kErr').textContent='Alleen afbeeldingen of pdf.';return;}col();S.docs[inp.dataset.doc]={name:fl.name,size:fl.size,type:fl.type,at:P.now()};view();});
    f.onsubmit=e=>{e.preventDefault();col();const E=$('#kErr');let err='';const m=S.bd.match(/^(\d{2})-(\d{2})-(\d{4})$/);
      if(S.name.length<3)err='Vul je volledige naam in zoals op je ID.';
      else if(!m)err='Vul je geboortedatum in als dd-mm-jjjj.';
      else if((Date.now()-new Date(+m[3],+m[2]-1,+m[1]))/31557600000<MIN)err='Je moet '+MIN+' jaar of ouder zijn om te adverteren.';
      else if(isB&&!/^\d{8}$/.test(S.kvk))err='KvK-nummer bestaat uit 8 cijfers.';
      else if(isB&&S.lic.length<3)err='Vul het vergunningnummer en de gemeente in.';
      else if(slots.some(([k])=>!S.docs[k]))err='Upload alle documenten ('+slots.filter(([k])=>!S.docs[k]).map(s=>s[1]).join(', ')+').';
      else if(!$('#kAgree').checked)err='Bevestig de verklaring.';
      if(err){E.textContent=err;return;}
      const d2=db();const usr=d2.users.find(x=>x.id===u.id);usr.kyc='ingediend';if(!usr.name)usr.name=S.name;
      const k={id:P.uid('k'),userId:u.id,type:isB?'bedrijf':'adverteerder',submitted:P.now(),status:'ingediend',name:S.name,birthYear:m[3],kvk:S.kvk,license:S.lic,code,docs:S.docs,checks:{},reason:'',reviewer:'',log:[{at:P.now(),by:usr.username,t:'Aanvraag ingediend ('+Object.keys(S.docs).length+' documenten)'}]};
      d2.kyc.unshift(k);d2.audit.unshift({at:P.now(),actor:usr.username,action:'kyc-submit',target:refOf(k.id),detail:'Verificatie ingediend'});save(d2);
      history.replaceState(null,'',location.pathname);toast('Aanvraag '+refOf(k.id)+' ingediend');view();};
  }
  view();
}

/* ================= WALLET ================= */
function pageWallet(root){
  const u0=P.requireLogin(); if(!u0)return;
  const F={kind:'',q:'',dir:-1,page:0};const per=20;
  const KIND=l=>l.kind==='correctie'||/^Correctie|^Admin:/.test(l.t||'')?'correctie':l.delta>0?'aankoop':l.delta<0?'besteding':'betaling';
  const KL={aankoop:['ok','Opwaardering'],besteding:['','Besteding'],correctie:['warn','Correctie'],betaling:['pd','Telefoon/sms']};
  function draw(){const d=db();const u=d.users.find(x=>x.id===u0.id);const R=d.pay.rates;const L0=(u.ledger||[]).map((l,i)=>Object.assign({k:KIND(l),ref:refOf(u.id+'|'+l.at+'|'+i)},l));
    const q=F.q.trim().toLowerCase();let L=L0.filter(l=>(!F.kind||l.k===F.kind)&&(!q||[l.ref,l.t].join(' ').toLowerCase().includes(q)));L.sort((a,b)=>F.dir*(+new Date(a.at)-+new Date(b.at)));
    const pages=Math.max(1,Math.ceil(L.length/per));F.page=Math.min(F.page,pages-1);const rows=L.slice(F.page*per,F.page*per+per);
    const cnt=k=>k?L0.filter(l=>l.k===k).length:L0.length;
    root.innerHTML=`<div class="pdx-side">${accBar(u,'wallet')}<div style="display:grid;gap:16px;min-width:0">
     <div class="pdx-between"><div><h1 class="pdx-h1">Wallet</h1><p class="pdx-sub">Prepaid: ${R.credPerEur} credits = € 1. Credits verlopen niet zolang je account actief is.</p></div><a href="credits-kopen.html" class="pdx-btn pd"><i class="fa fa-plus"></i> Credits kopen</a></div>
     <div class="pdx-grid pdx-g3 wl-kpis"><div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Saldo</div><div class="n">${u.credits.toLocaleString('nl-NL')}</div><div class="s">≈ ${eur(u.credits/R.credPerEur)}</div></div><div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Bonuscredits</div><div class="n">${(u.bonus||0).toLocaleString('nl-NL')}</div><div class="s">extra bij bundels met bonus</div></div><div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Omhoog in bundels</div><div class="n">${d.ads.filter(a=>a.owner===u.id).reduce((s,a)=>s+(a.bumpStock||0),0)}</div><div class="s">nog in te zetten</div></div></div>
     <div class="pdx-card"><div class="pdx-card-h">Wat kost wat</div><div class="pdx-card-b pdx-small"><div class="wl-rates">
      <div><span>1× omhoog</span><b>${R.bump} cr</b><small>of ${eur(R.smsCallEur)} via bellen/sms</small></div><div><span>Bundel 10× omhoog</span><b>${R.bump10} cr</b><small>${eur(R.bump10/R.credPerEur)}</small></div><div><span>Automatisch omhoog</span><b>${R.autoBumpDay} cr</b><small>per dag</small></div><div><span>VIP-plaatsing</span><b>${R.vip7} cr</b><small>7 dagen, eenmalig</small></div></div></div></div>
     <div class="pdx-card"><div class="pdx-card-h"><span>Transacties</span><span class="pdx-xs pdx-muted">${L.length} ${L.length===1?'regel':'regels'}</span></div>
      <div class="wl-tabs" role="tablist">${[['','Alles'],['aankoop','Opwaarderingen'],['besteding','Bestedingen'],['correctie','Correcties']].map(t=>`<button role="tab" aria-selected="${F.kind===t[0]}" data-k="${t[0]}" class="${F.kind===t[0]?'on':''}">${t[1]} <span>${cnt(t[0])}</span></button>`).join('')}</div>
      <div class="adm-toolbar wl-tool"><input class="pdx-in" type="search" id="wq" placeholder="Zoek op #PD-nummer of omschrijving" value="${esc(F.q)}" aria-label="Zoek transacties"></div>
      ${rows.length?`<div class="pdx-scroll"><table class="pdx-table wl-t"><thead><tr><th>Nummer</th><th class="wl-sort" id="wSort" aria-sort="${F.dir<0?'descending':'ascending'}">Datum <i class="fa fa-arrow-${F.dir<0?'down':'up'}"></i></th><th>Omschrijving</th><th>Soort</th><th style="text-align:right">Credits</th><th style="text-align:right">Saldo</th></tr></thead><tbody>${rows.map(l=>`<tr><td class="pdx-xs"><b class="pd-id">${l.ref}</b></td><td class="pdx-xs" style="white-space:nowrap">${fmtDT(l.at)}</td><td class="pdx-small">${esc(l.t)}</td><td><span class="pdx-badge ${KL[l.k][0]}">${KL[l.k][1]}</span></td><td class="pd-num" style="text-align:right;white-space:nowrap;color:${l.delta<0?'#c92a2a':l.delta>0?'#2b8a3e':'#5d738d'}"><b>${l.delta>0?'+':l.delta<0?'−':''}${Math.abs(l.delta).toLocaleString('nl-NL')}</b></td><td class="pd-num" style="text-align:right">${l.bal!=null?l.bal.toLocaleString('nl-NL'):'—'}</td></tr>`).join('')}</tbody></table></div><ul class="wl-list" role="list">${rows.map(l=>`<li><div class="wl-l"><b>${esc(l.t)}</b><span>${fmtDT(l.at)} · <i class="pd-id">${l.ref}</i></span><span class="pdx-badge ${KL[l.k][0]}">${KL[l.k][1]}</span></div><div class="wl-r"><b class="pd-num" style="color:${l.delta<0?'#c92a2a':l.delta>0?'#2b8a3e':'#5d738d'}">${l.delta>0?'+':l.delta<0?'−':''}${Math.abs(l.delta).toLocaleString('nl-NL')}</b><span>Saldo ${l.bal!=null?l.bal.toLocaleString('nl-NL'):'—'}</span></div></li>`).join('')}</ul>
      ${pages>1?`<div class="pdx-between" style="padding:10px 12px"><span class="pdx-xs pdx-muted">Pagina ${F.page+1} van ${pages}</span><span class="pdx-row"><button class="pdx-btn sm" id="wp" ${F.page?'':'disabled'}>Vorige</button><button class="pdx-btn sm" id="wn" ${F.page<pages-1?'':'disabled'}>Volgende</button></span></div>`:''}`
      :`<div class="pd-empty"><span class="ic"><i class="fa fa-wallet"></i></span><b>${L0.length?'Geen transacties gevonden':'Nog geen transacties'}</b><p>${L0.length?'Pas je zoekterm of filter aan.':'Koop credits om je advertentie omhoog te plaatsen, een bundel te nemen of VIP te gaan. Elke opwaardering en besteding staat hier met een #PD-nummer.'}</p>${L0.length?'':'<a class="pdx-btn pd" href="credits-kopen.html">Credits kopen</a>'}</div>`}</div>
    </div></div>`;
    bindLogout();
    $$('[data-k]').forEach(b=>b.onclick=()=>{F.kind=b.dataset.k;F.page=0;draw();});
    const wq=$('#wq');wq.oninput=()=>{F.q=wq.value;F.page=0;const p=wq.selectionStart;draw();const n=$('#wq');n.focus();n.setSelectionRange(p,p);};
    const so=$('#wSort');if(so)so.onclick=()=>{F.dir*=-1;draw();};
    if($('#wp'))$('#wp').onclick=()=>{F.page--;draw();};if($('#wn'))$('#wn').onclick=()=>{F.page++;draw();};
  }
  draw();
}

/* ================= BERICHTEN ================= */
function pageMessages(root){
  const u0=P.requireLogin(); if(!u0)return; let sel=qs('id')||'';
  function items(d,u){
    const mails=d.mail.log.filter(m=>m.userId===u.id).map(m=>({id:'m:'+m.id,from:'Paydates',subject:m.subject,body:m.body,at:m.at,kind:'systeem',unread:!m.read}));
    const tix=(d.support||[]).filter(t=>t.user===u.id).map(t=>({id:'t:'+t.id,from:'Support',subject:t.subject,body:t.text,at:(t.replies&&t.replies.length?t.replies[t.replies.length-1].at:t.at),kind:'support',status:t.status,replies:t.replies||[],orig:t}));
    const fn=((d.forum&&d.forum.notes)||[]).filter(n=>n.userId===u.id).map(n=>({id:'f:'+n.id,from:'Forum',subject:n.subject,body:n.body,at:n.at,kind:'forum',link:n.link,unread:!n.read}));
    return mails.concat(tix,fn).sort((a,b)=>+new Date(b.at)-+new Date(a.at));}
  function draw(){const d=db();const u=d.users.find(x=>x.id===u0.id);const L=items(d,u);const cur=L.find(x=>x.id===sel);
    root.innerHTML=`<div class="pdx-side">${accBar(u,'msg')}<div style="display:grid;gap:16px;min-width:0">
     <div class="pdx-between"><div><h1 class="pdx-h1">Berichten</h1><p class="pdx-sub">Meldingen van Paydates en je gesprekken met support.</p></div><button class="pdx-btn pd" id="mNew"><i class="fa fa-pen"></i> Bericht aan support</button></div>
     <div class="pdx-card msg-wrap ${cur?'has-sel':''}">${L.length?`<ul class="msg-list" role="list">${L.map(m=>`<li><button data-m="${esc(m.id)}" class="${m.id===sel?'on':''} ${m.unread?'unread':''}"><span class="msg-from">${m.kind==='support'?'<i class="fa fa-life-ring"></i>':m.kind==='forum'?'<i class="fa fa-comments"></i>':'<i class="fa fa-bell"></i>'} ${esc(m.from)}${m.status?` <span class="pdx-badge ${m.status==='open'?'warn':'ok'}">${m.status==='open'?'Open':'Beantwoord'}</span>`:''}</span><span class="msg-sub">${esc(m.subject)}</span><time>${fmtDT(m.at)}</time></button></li>`).join('')}</ul>
      <div class="msg-read">${cur?`<button class="pdx-btn sm msg-back" id="mBack"><i class="fa fa-angle-left"></i> Terug</button><h2>${esc(cur.subject)}</h2><p class="pdx-xs pdx-muted">${esc(cur.from)} · ${fmtDT(cur.kind==='support'?cur.orig.at:cur.at)}</p><div class="msg-body">${esc(cur.body).replace(/\n/g,'<br>')}</div>${cur.link?`<a class="pdx-btn sm" style="margin-top:12px" href="${esc(cur.link)}">Bekijk op het forum</a>`:''}${cur.kind==='support'?cur.replies.map(r=>`<div class="msg-reply"><p class="pdx-xs pdx-muted">${esc(r.by==='self'?'Jij':'Support')} · ${fmtDT(r.at)}</p><div>${esc(r.t).replace(/\n/g,'<br>')}</div></div>`).join('')+`<form id="mRe" class="msg-form" novalidate><label class="pdx-lbl" for="mReT">Reageren</label><textarea class="pdx-in" id="mReT" rows="3"></textarea><div class="kyc-err" id="mReE" role="alert"></div><button class="pdx-btn pd">Versturen</button></form>`:''}`:'<div class="pd-empty" style="padding:40px 16px"><span class="ic"><i class="fa fa-envelope-open"></i></span><b>Kies een bericht</b><p>Selecteer links een bericht om het te lezen.</p></div>'}</div>`
      :`<div class="pd-empty" style="grid-column:1/-1"><span class="ic"><i class="fa fa-envelope"></i></span><b>Nog geen berichten</b><p>Hier verschijnen meldingen over je advertenties, verificatie en betalingen, en je gesprekken met support.</p><button class="pdx-btn" id="mNew2">Bericht aan support</button></div>`}</div>
    </div></div>`;
    bindLogout();
    $$('[data-m]').forEach(b=>b.onclick=()=>{sel=b.dataset.m;if(sel.startsWith('m:')){const d2=db();const m=d2.mail.log.find(x=>'m:'+x.id===sel);if(m&&!m.read){m.read=true;save(d2);}}if(sel.startsWith('f:')){const d2=db();const m=d2.forum.notes.find(x=>'f:'+x.id===sel);if(m&&!m.read){m.read=true;save(d2);}}history.replaceState(null,'','?id='+encodeURIComponent(sel));draw();});
    const bk=$('#mBack');if(bk)bk.onclick=()=>{sel='';history.replaceState(null,'',location.pathname);draw();};
    [$('#mNew'),$('#mNew2')].forEach(b=>{if(b)b.onclick=compose;});
    const re=$('#mRe');if(re)re.onsubmit=e=>{e.preventDefault();const t=$('#mReT').value.trim();if(t.length<2){$('#mReE').textContent='Typ een bericht.';return;}const d2=db();const tk=d2.support.find(x=>'t:'+x.id===sel);tk.replies=tk.replies||[];tk.replies.push({at:P.now(),by:'self',t});tk.status='open';save(d2);audit('support-reply',u0.username,tk.subject);toast('Verstuurd');draw();};
  }
  function compose(){const m=document.createElement('div');m.className='pdx-modal';m.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="cT"><div class="pdx-card-h" style="border-radius:.6rem .6rem 0 0"><span id="cT">Bericht aan support</span><button class="pdx-btn sm" data-x aria-label="Sluiten">✕</button></div><form class="pdx-card-b pdx-f" id="cF" novalidate>
     <div><label class="pdx-lbl" for="cTy">Onderwerp *</label><select class="pdx-in" id="cTy"><option value="">Kies een onderwerp…</option><option value="credits">Credits of betaling</option><option value="advertentie">Mijn advertentie</option><option value="verificatie">Verificatie</option><option value="account">Account</option><option value="anders">Anders</option></select></div>
     <div><label class="pdx-lbl" for="cS">Titel *</label><input class="pdx-in" id="cS" maxlength="120" placeholder="Waar gaat het over?"></div>
     <div><label class="pdx-lbl" for="cB">Bericht *</label><textarea class="pdx-in" id="cB" rows="5" placeholder="Beschrijf je vraag. Vermeld een #PD-nummer als het over een transactie of aanvraag gaat."></textarea></div>
     <div class="kyc-err" id="cE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><button type="button" class="pdx-btn" data-x>Annuleren</button><button class="pdx-btn pd">Versturen</button></div></form></div>`;
    document.body.appendChild(m);const close=()=>m.remove();m.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);m.onclick=e=>{if(e.target===m)close();};m.querySelector('#cTy').focus();
    m.querySelector('#cF').onsubmit=e=>{e.preventDefault();const ty=m.querySelector('#cTy').value,s=m.querySelector('#cS').value.trim(),b=m.querySelector('#cB').value.trim(),E=m.querySelector('#cE');
      if(!ty){E.textContent='Kies een onderwerp.';return;}if(s.length<3){E.textContent='Geef een titel van minimaal 3 tekens.';return;}if(b.length<10){E.textContent='Je bericht moet minimaal 10 tekens zijn.';return;}
      const d2=db();const u=d2.users.find(x=>x.id===u0.id);const t={id:P.uid('t'),user:u.id,email:u.email,type:ty,subject:s,text:b,at:P.now(),status:'open',replies:[]};d2.support=d2.support||[];d2.support.unshift(t);save(d2);audit('support-new',u.username,s);
      close();sel='t:'+t.id;history.replaceState(null,'','?id='+encodeURIComponent(sel));toast('Bericht verstuurd');draw();};}
  draw();
}

/* ================= BEDRIJF CLAIMEN ================= */
function pageClaim(root){
  const u=session(); const club=qs('club')||''; const ref=P.safeNext(qs('ref'),'');
  root.innerHTML=`<div style="max-width:720px;margin:0 auto;display:grid;gap:16px"><div><h1 class="pdx-h1">Bedrijfsprofiel claimen</h1><p class="pdx-sub">Ben jij eigenaar of beheerder van een club, privéhuis of agency die op Paydates.nl staat? Claim het profiel om gegevens te beheren, foto’s (met gebruiksrechten) toe te voegen en statistieken te zien.</p></div>
   <form class="pdx-card pdx-card-b pdx-f two" id="clF"><div class="full"><label class="pdx-lbl">Bedrijfsnaam *</label><input class="pdx-in" id="clClub" required value="${esc(club)}"></div>
   <div><label class="pdx-lbl">Jouw naam *</label><input class="pdx-in" id="clName" required value="${esc(u?u.name:'')}"></div><div><label class="pdx-lbl">Rol *</label><select class="pdx-in" id="clRole"><option>Eigenaar</option><option>Bedrijfsleider</option><option>Marketing / beheer</option></select></div>
   <div><label class="pdx-lbl">Zakelijk e-mailadres *</label><input class="pdx-in" type="email" id="clEmail" required value="${esc(u?u.email:'')}"></div><div><label class="pdx-lbl">Zakelijk telefoonnummer</label><input class="pdx-in" id="clTel" inputmode="tel"></div>
   <div><label class="pdx-lbl">KvK-nummer *</label><input class="pdx-in" id="clKvk" required pattern="[0-9]{8}" placeholder="8 cijfers"></div><div><label class="pdx-lbl">Website</label><input class="pdx-in" id="clWeb" placeholder="https://"></div>
   <div class="full"><label class="pdx-lbl">Toelichting</label><textarea class="pdx-in" id="clMsg" placeholder="Bijv. welke gegevens kloppen niet?"></textarea></div>
   <label class="pdx-opt full"><input type="checkbox" required id="clOk"> Ik ben bevoegd namens dit bedrijf te handelen. Paydates mag dit controleren via KvK en het zakelijke e-mailadres/telefoonnummer.</label>
   <div class="full pdx-between"><span></span><button class="pdx-btn pd"><i class="fa fa-paper-plane"></i> Claim indienen</button></div></form></div>`;
  $('#clF').addEventListener('submit',e=>{e.preventDefault();const g=id=>$('#'+id).value.trim();const d=db();
    const c={id:P.uid('cl'),club:g('clClub'),clubRef:ref,clubId:((ref.match(/club\.html\?id=([^&]+)/)||[])[1]?decodeURIComponent(ref.match(/club\.html\?id=([^&]+)/)[1]):''),name:g('clName'),role:g('clRole'),email:g('clEmail'),phone:g('clTel'),kvk:g('clKvk'),web:g('clWeb'),msg:g('clMsg'),userId:u?u.id:'',status:'nieuw',at:P.now(),note:''};
    d.claims.unshift(c);d.audit.unshift({at:P.now(),actor:u?u.username:'gast',action:'claim',target:c.club,detail:'Claim ingediend'});save(d);
    P.mailSim({name:c.name,email:c.email,id:''},'claim',{bedrijf:c.club});
    root.querySelector('form').outerHTML='<div class="pdx-card pdx-card-b" style="text-align:center;padding:30px"><i class="fa fa-circle-check" style="font-size:32px;color:#2f9e44"></i><h2 class="pdx-h1" style="font-size:18px;margin-top:8px">Claim ontvangen</h2><p class="pdx-sub">We controleren je gegevens en nemen binnen 2 werkdagen contact op via support@paydates.nl.</p></div>';});
}

/* ---- TOTP (RFC 6238) voor tweestapsverificatie ---- */
function newSecret(){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';const b=new Uint8Array(16);crypto.getRandomValues(b);return [...b].map(x=>A[x%32]).join('');}
let TOTP_SECRET=newSecret();
function b32(s){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='';for(const c of s.replace(/=+$/,''))bits+=A.indexOf(c).toString(2).padStart(5,'0');const out=new Uint8Array(Math.floor(bits.length/8));for(let i=0;i<out.length;i++)out[i]=parseInt(bits.slice(i*8,i*8+8),2);return out;}
async function totpAt(secret,step){const key=await crypto.subtle.importKey('raw',b32(secret),{name:'HMAC',hash:'SHA-1'},false,['sign']);const buf=new ArrayBuffer(8);const v=new DataView(buf);v.setUint32(4,step);const h=new Uint8Array(await crypto.subtle.sign('HMAC',key,buf));const o=h[19]&15;const n=((h[o]&127)<<24|h[o+1]<<16|h[o+2]<<8|h[o+3])%1e6;return String(n).padStart(6,'0');}
async function totpCheck(secret,code){try{const t=Math.floor(Date.now()/30000);for(const d of [-1,0,1])if(await totpAt(secret,t+d)===code)return true;}catch(e){}return false;}

/* ================= ACCOUNTINSTELLINGEN (zoals /settings op de huidige site) ================= */
function pageSettings(root){
  const u=P.requireLogin(); if(!u)return; const d=db();
  const favs=(()=>{try{return JSON.parse(localStorage.getItem('pdFav:'+u.id)||'[]')}catch(e){return []}})();
  const myReviews=(d.reviews||[]).filter(r=>d.ads.some(a=>a.id===r.adId&&a.owner===u.id));
  root.innerHTML=`<div class="pdx-side">${accBar(u,'set')}<div style="display:grid;gap:16px;min-width:0">
   <div><h1 class="pdx-h1">Instellingen</h1><p class="pdx-sub">Account, wallet, beveiliging en privacy.</p></div>${demoNote}
   <div class="pdx-grid pdx-g3"><div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Credits</div><div class="n">${u.credits}</div></div><div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Bonus</div><div class="n">${u.bonus||0}</div><div class="s">bonuscredits bij grotere bundels</div></div><div class="pdx-card pdx-card-b pdx-kpi"><div class="l">Totaal</div><div class="n">${u.credits+(u.bonus||0)}</div><div class="s"><a href="credits.html" style="color:#7351c0">Opwaarderen</a></div></div></div>
   <div class="pdx-grid pdx-g2">
    <form class="pdx-card" id="sGen"><div class="pdx-card-h">Algemeen</div><div class="pdx-card-b pdx-f two">
     <div><label class="pdx-lbl">Weergavenaam</label><input class="pdx-in" name="name" value="${esc(u.name||'')}"></div><div><label class="pdx-lbl">Gebruikersnaam</label><input class="pdx-in" value="${esc(u.username)}" disabled></div>
     <div class="full"><label class="pdx-lbl">E-mailadres</label><input class="pdx-in" type="email" name="email" value="${esc(u.email)}"></div>
     <div><label class="pdx-lbl">Stad</label><input class="pdx-in" name="city" value="${esc(u.city||'')}"></div><div></div>
     <label class="pdx-opt full"><input type="checkbox" name="marketing" ${u.marketing?'checked':''}> Nieuws en acties per e-mail (afmelden kan altijd)</label>
     <div class="full"><button class="pdx-btn pd">Opslaan</button></div></div></form>
    ${u.role==='bedrijf'||u.company?`<form class="pdx-card" id="sCo"><div class="pdx-card-h">Bedrijfsgegevens</div><div class="pdx-card-b pdx-f two">
     <div class="full"><label class="pdx-lbl">Bedrijfsnaam</label><input class="pdx-in" name="cname" value="${esc((u.company||{}).name||'')}"></div>
     <div><label class="pdx-lbl">KvK-nummer</label><input class="pdx-in" name="kvk" value="${esc((u.company||{}).kvk||'')}" inputmode="numeric"></div><div><label class="pdx-lbl">Btw-nummer</label><input class="pdx-in" name="vat" value="${esc((u.company||{}).vat||'')}"></div>
     <div class="full"><label class="pdx-lbl">Factuuradres</label><input class="pdx-in" name="addr" value="${esc((u.company||{}).addr||'')}"></div>
     <div class="full"><button class="pdx-btn pd">Opslaan</button></div></div></form>`:`<div class="pdx-card"><div class="pdx-card-h">Bedrijfsaccount</div><div class="pdx-card-b pdx-small">Agency, club of privéhuis? Met een bedrijfsaccount beheer je meerdere profielen met één factuur. <a href="adverteren.html#bedrijf" style="color:#7351c0">Bekijk pakketten</a></div></div>`}
    <form class="pdx-card" id="sPw"><div class="pdx-card-h">Wachtwoord wijzigen</div><div class="pdx-card-b pdx-f">
     <div><label class="pdx-lbl">Huidig wachtwoord</label><input class="pdx-in" type="password" name="old" autocomplete="current-password"></div>
     <div><label class="pdx-lbl">Nieuw wachtwoord (min. 10 tekens)</label><input class="pdx-in" type="password" name="n1" autocomplete="new-password"></div>
     <div><label class="pdx-lbl">Herhaal nieuw wachtwoord</label><input class="pdx-in" type="password" name="n2" autocomplete="new-password"></div>
     <button class="pdx-btn pd">Wachtwoord wijzigen</button></div></form>
    <div class="pdx-card"><div class="pdx-card-h">Tweestapsverificatie (2FA) <span class="pdx-badge ${u.twofa?'ok':''}">${u.twofa?'aan':'uit'}</span></div><div class="pdx-card-b pdx-small">
     <p>Extra beveiliging met een code uit een authenticator-app bij het inloggen.</p>${u.twofa?'<button class="pdx-btn sm red" id="s2off" style="margin-top:8px">2FA uitzetten</button>':`<div class="pdx-row" style="margin-top:8px"><span class="pdx-xs" style="width:100%">Voeg deze sleutel toe in je authenticator-app (Google Authenticator, 1Password, Authy) en vul de 6-cijferige code in.</span><code class="pd-id" style="padding:6px 8px;letter-spacing:.04em">${TOTP_SECRET.replace(/(.{4})/g,'$1 ').trim()}</code><input class="pdx-in" id="s2c" style="width:120px" placeholder="6 cijfers" inputmode="numeric" maxlength="6"><button class="pdx-btn sm pd" id="s2on">Aanzetten</button></div>`}</div></div>
    <div class="pdx-card"><div class="pdx-card-h">Bankverificatie</div><div class="pdx-card-b pdx-small"><p>Voor uitbetalingen en facturen op naam. We controleren je rekening met een iDEAL-betaling van € 0,01 vanaf die rekening.</p>
     <div class="pdx-row" style="margin-top:8px"><input class="pdx-in" id="sIban" style="flex:1" placeholder="NL00 BANK 0000 0000 00" value="${esc(u.iban||'')}"><button class="pdx-btn sm" id="sBank">${u.iban?'Bijwerken':'Verifiëren'}</button></div><p class="pdx-xs pdx-muted" style="margin-top:6px">${u.ibanStatus?'Status: '+esc(u.ibanStatus):'Nog niet geverifieerd'}.</p></div></div>
    <div class="pdx-card"><div class="pdx-card-h">Reviews &amp; favorieten</div><div class="pdx-card-b pdx-small">
     <label class="pdx-opt"><input type="checkbox" id="sRev" ${u.reviewsOff?'':'checked'}> Reviews standaard toestaan op mijn advertenties</label>
     <p style="margin-top:8px">${myReviews.length} review(s) op je advertenties · ${favs.length} favoriet(en) opgeslagen · <a href="favorieten.html" style="color:#7351c0">Favorieten bekijken</a></p></div></div>
    <div class="pdx-card" style="border-color:#f3c2c2"><div class="pdx-card-h" style="color:#c92a2a">Account verwijderen</div><div class="pdx-card-b pdx-small"><p>Je advertenties gaan direct offline. Credits vervallen. Binnen 30 dagen kun je herstel aanvragen via support@paydates.nl; daarna verwijderen we je gegevens (AVG).</p>
     <button class="pdx-btn red" id="sDel" style="margin-top:8px"><i class="fa fa-trash"></i> Account verwijderen</button></div></div>
   </div></div></div>`;
  bindLogout();const again=()=>pageSettings(root);
  $('#sGen').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const em=String(f.get('email')).trim().toLowerCase();if(db().users.some(x=>x.id!==u.id&&x.email.toLowerCase()===em))return toast('E-mailadres al in gebruik');
    userMut(x=>{x.name=String(f.get('name')).trim();x.city=String(f.get('city')).trim();x.marketing=!!f.get('marketing');if(x.email!==em){x.email=em;P.mailSim(x,'welcome',{});}});audit('settings','self','algemeen');toast('Opgeslagen');again();};
  const co=$('#sCo');if(co)co.onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);userMut(x=>{x.company=Object.assign(x.company||{},{name:f.get('cname'),kvk:f.get('kvk'),vat:f.get('vat'),addr:f.get('addr')});});audit('settings','self','bedrijf');toast('Opgeslagen');};
  $('#sPw').onsubmit=e=>{e.preventDefault();const f=e.target;if(f.old.value!==me().pw)return toast('Huidig wachtwoord klopt niet');if(f.n1.value.length<10)return toast('Minimaal 10 tekens');if(f.n1.value!==f.n2.value)return toast('Wachtwoorden zijn niet gelijk');userMut(x=>{x.pw=f.n1.value;});audit('password','self','gewijzigd');toast('Wachtwoord gewijzigd');f.reset();};
  const on=$('#s2on');if(on)on.onclick=async()=>{const c=$('#s2c').value.trim();if(!/^\d{6}$/.test(c))return toast('Vul de 6 cijfers uit je app in');
    if(!(await totpCheck(TOTP_SECRET,c)))return toast('Code klopt niet. Controleer de tijd op je telefoon en probeer opnieuw.');
    userMut(x=>{x.twofa=true;x.twofaSecret=TOTP_SECRET;});TOTP_SECRET=newSecret();audit('2fa','self','aan');toast('Tweestapsverificatie staat aan');again();};
  const off=$('#s2off');if(off)off.onclick=()=>{if(!confirm('Tweestapsverificatie uitzetten?'))return;userMut(x=>{x.twofa=false;x.twofaSecret='';});audit('2fa','self','uit');again();};
  $('#sBank').onclick=()=>{const v=$('#sIban').value.replace(/\s/g,'').toUpperCase();if(!/^NL\d{2}[A-Z]{4}\d{10}$/.test(v))return toast('Ongeldig Nederlands IBAN');userMut(x=>{x.iban=v;x.ibanStatus='wacht op verificatiebetaling';});audit('bank','self','iban');again();};
  $('#sRev').onchange=e=>{userMut(x=>{x.reviewsOff=!e.target.checked;});toast('Opgeslagen');};
  $('#sDel').onclick=()=>{if(!confirm('Weet je het zeker? Je account en advertenties gaan offline.'))return;userMut((x,d2)=>{x.prevStatus=x.status;x.status='verwijderd';x.deletedAt=P.now();d2.ads.filter(a=>a.owner===x.id&&a.status!=='verwijderd').forEach(a=>{a.prevStatus=a.status;a.status='verwijderd';a.deletedAt=P.now();a.deletedBy='eigenaar';});});audit('account-delete','self','');P.logout();location.href='index.html';};
}

/* ================= router ================= */
header();
const root=document.getElementById('pdxRoot');
({login:pageLogin,register:pageRegister,'wachtwoord-vergeten':pageReset,account:pageAccount,dashboard:pageDashboard,'mijn-advertenties':pageMyAds,'advertentie-plaatsen':pageWizard,kyc:pageKyc,wallet:pageWallet,berichten:pageMessages,'bedrijf-claimen':pageClaim,'account-instellingen':pageSettings}[PAGE]||function(){})(root);
})();
