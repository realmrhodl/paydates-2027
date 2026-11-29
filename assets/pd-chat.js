/* Paydates chatballon: AI-assistent + algemene chat. CSS zit in dit bestand. */
(function(){
if(window.__pdChatReady) return;
window.__pdChatReady=1;

var CSS='\
.pd-chat-root{position:fixed;right:16px;z-index:46;display:flex;flex-direction:column;align-items:flex-end;gap:10px;bottom:16px}\
@media(max-width:1023px){.pd-chat-root{right:12px;bottom:calc(70px + env(safe-area-inset-bottom,0px))}}\
.pd-chat-root.pd-chat-hide{display:none}\
.pd-chat-fab{width:56px;height:56px;border-radius:50%;border:0;background:#7351c0;color:#fff;box-shadow:0 8px 24px rgba(70,45,126,.4);cursor:pointer;display:grid;place-items:center;position:relative;transition:background .15s,transform .15s}\
.pd-chat-fab:hover,.pd-chat-fab:focus-visible{background:#5b3ba3}\
.pd-chat-fab:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 5px #2b1d52,0 8px 24px rgba(70,45,126,.4)}\
.pd-chat-fab i{font-size:22px}\
.pd-chat-fab-n{position:absolute;top:-2px;right:-2px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#2fb344;color:#fff;font:700 10px/18px Poppins,sans-serif;text-align:center}\
.pd-chat-panel{position:absolute;right:0;bottom:0;width:min(400px,calc(100vw - 24px));height:min(520px,calc(100vh - 140px));max-height:calc(100vh - 32px);background:#fff;border-radius:16px;box-shadow:0 16px 48px rgba(52,58,64,.22);display:none;flex-direction:column;overflow:hidden;border:1px solid #e4dcf3}\
@media(max-width:1023px){.pd-chat-panel{height:min(520px,calc(100vh - 160px - env(safe-area-inset-bottom,0px)))}}\
.pd-chat-root.open .pd-chat-panel{display:flex}\
.pd-chat-root.open .pd-chat-fab{display:none}\
.pd-chat-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#7351c0;color:#fff;flex:none}\
.pd-chat-hd b{font-size:14px;font-weight:700;line-height:1.2}\
.pd-chat-hd span{display:block;font-size:11px;font-weight:500;opacity:.85}\
.pd-chat-x{margin-left:auto;width:40px;height:40px;border:0;border-radius:10px;background:rgba(255,255,255,.15);color:#fff;cursor:pointer;display:grid;place-items:center}\
.pd-chat-x:hover,.pd-chat-x:focus-visible{background:rgba(255,255,255,.28)}\
.pd-chat-tabs{display:flex;gap:4px;padding:8px;background:#f6f3fc;border-bottom:1px solid #e4dcf3;flex:none}\
.pd-chat-tab{flex:1;min-height:40px;border:0;border-radius:10px;background:transparent;color:#534a68;font:600 13px/1.2 Poppins,sans-serif;cursor:pointer}\
.pd-chat-tab[aria-selected="true"]{background:#7351c0;color:#fff}\
.pd-chat-tab:focus-visible{outline:2px solid #2b1d52;outline-offset:1px}\
.pd-chat-body{flex:1;min-height:0;display:none;flex-direction:column;background:#f8f9fc}\
.pd-chat-body.on{display:flex}\
.pd-chat-log{flex:1;min-height:0;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}\
.pd-chat-row{display:flex;gap:8px;align-items:flex-end;max-width:100%}\
.pd-chat-row.me{flex-direction:row-reverse}\
.pd-chat-av{width:28px;height:28px;border-radius:50%;background:#7351c0;color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700;flex:none}\
.pd-chat-av.ai{background:#2b1d52}\
.pd-chat-b{background:#fff;border:1px solid #e4dcf3;border-radius:12px;padding:8px 10px;max-width:85%;font-size:13px;line-height:1.45;color:#343a40}\
.pd-chat-row.me .pd-chat-b{background:#efe9f8;border-color:#d8ccef}\
.pd-chat-b a{color:#7351c0;font-weight:600;text-decoration:underline;text-underline-offset:2px}\
.pd-chat-nm{font-size:11px;font-weight:700;color:#7351c0;margin-bottom:2px}\
.pd-chat-ai-lab{font-size:10px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#5d738d;margin-left:4px}\
.pd-chat-form{display:flex;gap:6px;padding:8px;border-top:1px solid #e4dcf3;background:#fff;flex:none}\
.pd-chat-form input{flex:1;min-width:0;min-height:40px;border:1px solid #cdc1e9;border-radius:10px;padding:0 12px;font:14px Poppins,sans-serif;color:#212529;background:#fff}\
.pd-chat-form button{min-width:40px;min-height:40px;border:0;border-radius:10px;background:#7351c0;color:#fff;cursor:pointer;padding:0 12px;font-weight:700}\
.pd-chat-form button:hover,.pd-chat-form button:focus-visible{background:#5b3ba3}\
.pd-chat-gate{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}\
.pd-chat-blur{filter:blur(7px) saturate(.85);pointer-events:none;user-select:none;flex:1;overflow:hidden;padding:12px;display:flex;flex-direction:column;gap:10px}\
.pd-chat-veil{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:linear-gradient(180deg,rgba(248,246,253,.55),rgba(248,246,253,.92))}\
.pd-chat-card{background:#fff;border:1px solid #e4dcf3;border-radius:14px;padding:16px;max-width:320px;text-align:center;box-shadow:0 8px 24px rgba(52,58,64,.08)}\
.pd-chat-card p{font-size:13px;color:#5d738d;line-height:1.45;margin:8px 0 12px}\
.pd-chat-card a{display:flex;align-items:center;justify-content:center;gap:6px;min-height:40px;border-radius:999px;font-weight:700;font-size:13px;text-decoration:none;margin-top:6px}\
.pd-chat-card .go{background:#7351c0;color:#fff}\
.pd-chat-card .ghost{background:#fff;color:#7351c0;border:1px solid #cdc1e9}\
.pd-chat-note{font-size:11.5px;color:#5d738d;padding:0 12px 8px}\
.pd-chat-ghost{height:38px;border-radius:10px;background:#ece8f5;width:70%}\
.pd-chat-ghost.w2{width:54%;align-self:flex-end;background:#e4dcf3}\
';

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function withLinks(text){
  return esc(text).replace(/\b([a-z0-9-]+\.html(?:#[a-z0-9_-]+)?)\b/gi,function(_,u){return '<a href="'+u+'">'+u+'</a>';});
}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+€\s]/g,' ').replace(/\s+/g,' ').trim();}
function onlineN(){
  var el=document.querySelector('.chatN');
  var n=el?parseInt(String(el.textContent).replace(/\D/g,''),10):NaN;
  return isFinite(n)&&n>0?n:null;
}
function loggedIn(){
  try{
    if(localStorage.getItem('pdLoggedIn')==='1') return true;
    var s=JSON.parse(localStorage.getItem('pdx_session')||'null');
    return !!(s&&s.id);
  }catch(e){return false;}
}
function userName(){
  try{
    if(window.PDX&&PDX.session){var u=PDX.session();if(u&&(u.username||u.name)) return u.username||u.name;}
    var s=JSON.parse(localStorage.getItem('pdx_session')||'null');
    var db=JSON.parse(localStorage.getItem('pdx_v1')||'null');
    var u=s&&db&&db.users&&db.users.find(function(x){return x.id===s.id;});
    if(u) return u.username||u.name||'Jij';
  }catch(e){}
  return 'Jij';
}
function pageNext(){
  var f=(location.pathname.split('/').pop()||'index.html')+(location.search||'');
  return encodeURIComponent(f);
}

function aiAnswer(q){
  var t=norm(q);
  if(!t) return 'Stel gerust een vraag over Paydates.nl. Ik verzin geen prijzen of feiten.';
  if(/^(hoi|hallo|hey|hi|goedemorgen|goedemiddag|goedenavond)\b/.test(t)) return 'Hoi, ik ben de Paydates-assistent (AI). Waarmee kan ik je helpen? Bijvoorbeeld adverteren, VIP ads, credits of inloggen.';
  if(/\bvip\b|\btop ads\b|\btop plaats/.test(t)) return 'VIP ads kost 300 credits (€ 30) voor 7 dagen. Je staat dan bovenaan en opvallend, met een gouden kader, een VIP-badge, een plek in de VIP-rij en in de stories op de homepage, en elke dag een gratis bump. Meer info: adverteren.html#vip';
  if(/credit|saldo|opwaard|wat kost een credit/.test(t)) return '1 credit is 10 cent waard (10 credits = € 1). Credits koop je op credits.html. Daarmee betaal je onder meer omhoog plaatsen en VIP ads.';
  if(/omhoog|boost|bump|bitcoin|bellen|sms/.test(t)) return 'Omhoog plaatsen zet je advertentie weer bovenaan in je stad. Dat kost 20 credits. In Nederland kan het ook met 1× bellen of sms (€ 2), of met Bitcoin. Buiten Nederland gebruik je credits of Bitcoin, geen bellen of sms. Uitleg: woordenboek-omhoog-plaatsen.html';
  if(/prijs|tarief|kosten|wat kost/.test(t)) return 'Een advertentie plaatsen is gratis. Je betaalt alleen voor extra zichtbaarheid, zoals omhoog plaatsen (20 credits, of € 2 via bellen/sms in Nederland) en VIP ads (300 credits / € 30 voor 7 dagen). Overzicht: adverteren.html#prijzen';
  if(/adverter|plaats.*advert|hoe.*advert|zelf adverter/.test(t)) return 'Plaatsen is gratis. Je maakt een account als adverteerder (21 jaar of ouder), verifieert je identiteit en plaatst een advertentie. Je betaalt alleen voor extra zichtbaarheid. Start: adverteren.html of register.html?type=sekswerker';
  if(/sugar/.test(t)) return 'Sugardating zit niet op Paydates.nl. Daarvoor is ons zusterplatform SugarDates.nl.';
  if(/inlog|wachtwoord|registr|aanmeld|lid worden|account maken/.test(t)) return 'Inloggen kan op login.html. Nog geen account? Ga naar register.html. Adverteerders moeten 21 jaar of ouder zijn; bezoekers 18 jaar of ouder.';
  if(/leeftijd|21 jaar|18\+|minderjar|hoe oud/.test(t)) return 'Bezoekers moeten 18 jaar of ouder zijn. Adverteerders moeten 21 jaar of ouder zijn en verklaren zelfstandig en vrijwillig te werken. Dat staat in de registratie en de algemene voorwaarden.';
  if(/verifi|kyc/.test(t)) return 'Geverifieerde advertenties krijgen een paars vinkje. Verificatie regel je via verificatie.html, nadat je een adverteerdersaccount hebt.';
  if(/chat|chatten|room|algemene chat/.test(t)) return 'De algemene chat is voor ingelogde leden. Open het tabblad Algemene chat hier in dit paneel, of ga naar chatten.html. Gratis chatten kan zolang er minder dan 10 mensen in een room zijn.';
  if(/contact|support|helpdesk|mens spreken|klacht/.test(t)) return 'Voor vragen die ik niet kan beantwoorden, gebruik contact.html.';
  if(/faq|veelgesteld/.test(t)) return 'Veelgestelde vragen staan op faq.html.';
  if(/pornster|romy/.test(t)) return 'Het pornsterren-gedeelte vind je op pornsterren.html.';
  if(/seksclub|privehuis|privéhuis/.test(t)) return 'Seksclubs en privéhuizen staan op seksclubs.html.';
  return 'Dat weet ik niet zeker, en ik verzin geen antwoord. Kijk op faq.html of stuur een bericht via contact.html.';
}

var style=document.createElement('style');
style.textContent=CSS;
document.head.appendChild(style);

var n=onlineN();
var root=document.createElement('div');
root.className='pd-chat-root';
root.innerHTML='\
<button type="button" class="pd-chat-fab" aria-haspopup="dialog" aria-expanded="false" aria-controls="pdChatPanel" aria-label="Chat openen">\
  <i class="fa fa-comments" aria-hidden="true"></i>'+(n?'<span class="pd-chat-fab-n">'+esc(n)+'</span>':'')+'\
</button>\
<div class="pd-chat-panel" id="pdChatPanel" role="dialog" aria-modal="true" aria-labelledby="pdChatTitle" hidden>\
  <div class="pd-chat-hd">\
    <div><b id="pdChatTitle">Paydates chat</b><span>AI-assistent en algemene chat</span></div>\
    <button type="button" class="pd-chat-x" aria-label="Chat sluiten"><i class="fa fa-xmark"></i></button>\
  </div>\
  <div class="pd-chat-tabs" role="tablist">\
    <button type="button" class="pd-chat-tab" role="tab" id="pdTabAi" aria-controls="pdPaneAi" aria-selected="true">AI-chat</button>\
    <button type="button" class="pd-chat-tab" role="tab" id="pdTabLive" aria-controls="pdPaneLive" aria-selected="false">Algemene chat</button>\
  </div>\
  <div class="pd-chat-body on" id="pdPaneAi" role="tabpanel" aria-labelledby="pdTabAi">\
    <div class="pd-chat-log" id="pdAiLog"></div>\
    <form class="pd-chat-form" id="pdAiForm"><input type="text" id="pdAiIn" maxlength="400" autocomplete="off" placeholder="Stel een vraag…"><button type="submit" aria-label="Verstuur">Verstuur</button></form>\
  </div>\
  <div class="pd-chat-body" id="pdPaneLive" role="tabpanel" aria-labelledby="pdTabLive"></div>\
</div>';
document.body.appendChild(root);

var fab=root.querySelector('.pd-chat-fab');
var panel=root.querySelector('.pd-chat-panel');
var btnX=root.querySelector('.pd-chat-x');
var tabAi=root.querySelector('#pdTabAi');
var tabLive=root.querySelector('#pdTabLive');
var paneAi=root.querySelector('#pdPaneAi');
var paneLive=root.querySelector('#pdPaneLive');
var aiLog=root.querySelector('#pdAiLog');
var aiForm=root.querySelector('#pdAiForm');
var aiIn=root.querySelector('#pdAiIn');

function bubble(opts){
  var row=document.createElement('div');
  row.className='pd-chat-row'+(opts.me?' me':'');
  var av=document.createElement('span');
  av.className='pd-chat-av'+(opts.ai?' ai':'');
  av.innerHTML=opts.ai?'<i class="fa fa-robot" aria-hidden="true"></i>':esc((opts.name||'?').slice(0,1).toUpperCase());
  var b=document.createElement('div');
  b.className='pd-chat-b';
  var nm='';
  if(opts.ai) nm='<div class="pd-chat-nm">Paydates-assistent <span class="pd-chat-ai-lab">AI</span></div>';
  else if(opts.name) nm='<div class="pd-chat-nm">'+esc(opts.name)+'</div>';
  b.innerHTML=nm+(opts.html||('<p>'+esc(opts.text||'')+'</p>'));
  row.appendChild(av);row.appendChild(b);
  return row;
}
function addAi(who, text, html){
  var el=bubble({me:who==='me', ai:who==='ai', name:who==='me'?'Jij':'Paydates-assistent', html:html||('<p>'+(who==='ai'?withLinks(text):esc(text))+'</p>')});
  aiLog.appendChild(el);
  aiLog.scrollTop=aiLog.scrollHeight;
}

addAi('ai','Hoi, ik ben de Paydates-assistent, een AI. Ik help je met vragen over de site. Ik verzin geen prijzen of feiten. Waarmee kan ik je helpen?');

function renderLive(){
  var on=loggedIn();
  var count=onlineN();
  var countTxt=count!=null?(count+' leden online'):'Leden online zie je na het inloggen';
  if(!on){
    paneLive.innerHTML='\
      <div class="pd-chat-gate">\
        <div class="pd-chat-blur" aria-hidden="true">\
          <div class="pd-chat-ghost"></div><div class="pd-chat-ghost w2"></div>\
          <div class="pd-chat-ghost"></div><div class="pd-chat-ghost w2"></div>\
          <div class="pd-chat-ghost"></div>\
        </div>\
        <div class="pd-chat-veil">\
          <div class="pd-chat-card">\
            <b>Algemene chat</b>\
            <p>Rooms, berichten en wie er online is, zie je pas na inloggen. Zo houden we de chat vrij van bots en meelezers.</p>\
            <a class="go" href="login.html?next='+pageNext()+'"><i class="fa fa-right-to-bracket"></i> Inloggen</a>\
            <a class="ghost" href="register.html?type=klant&amp;next='+pageNext()+'"><i class="fa fa-user-plus"></i> Lid worden</a>\
          </div>\
        </div>\
      </div>';
    return;
  }
  paneLive.innerHTML='\
    <p class="pd-chat-note"><span class="w-1.5 h-1.5 rounded-full bg-[#2fb344] inline-block" style="width:6px;height:6px;border-radius:50%;background:#2fb344;display:inline-block;margin-right:4px;vertical-align:middle"></span>'+esc(countTxt)+' · room #Heel Nederland · <a href="chatten.html" style="color:#7351c0;font-weight:700">Alle rooms</a></p>\
    <div class="pd-chat-log" id="pdLiveLog"></div>\
    <form class="pd-chat-form" id="pdLiveForm"><input type="text" id="pdLiveIn" maxlength="400" autocomplete="off" placeholder="Schrijf een bericht…"><button type="submit">Verstuur</button></form>';
  var log=paneLive.querySelector('#pdLiveLog');
  log.appendChild(bubble({ai:false,name:'Huisbot',html:'<p>Welkom in <b>#Heel Nederland</b>. De grote chatroom voor heel Nederland. Houd het respectvol; geen telefoonnummers in de room.</p>'}));
  paneLive.querySelector('#pdLiveForm').addEventListener('submit',function(e){
    e.preventDefault();
    var inp=paneLive.querySelector('#pdLiveIn');
    var v=(inp.value||'').trim();
    if(!v) return;
    inp.value='';
    log.appendChild(bubble({me:true,name:userName(),text:v}));
    log.scrollTop=log.scrollHeight;
  });
}
renderLive();

function setTab(which){
  var ai=which==='ai';
  tabAi.setAttribute('aria-selected',ai?'true':'false');
  tabLive.setAttribute('aria-selected',ai?'false':'true');
  paneAi.classList.toggle('on',ai);
  paneLive.classList.toggle('on',!ai);
  if(!ai) renderLive();
}
tabAi.addEventListener('click',function(){setTab('ai');});
tabLive.addEventListener('click',function(){setTab('live');});

function openChat(){
  root.classList.add('open');
  panel.hidden=false;
  fab.setAttribute('aria-expanded','true');
  fab.setAttribute('aria-label','Chat sluiten');
  (aiIn||btnX).focus();
}
function closeChat(){
  root.classList.remove('open');
  panel.hidden=true;
  fab.setAttribute('aria-expanded','false');
  fab.setAttribute('aria-label','Chat openen');
  fab.focus();
}
function toggle(){ root.classList.contains('open')?closeChat():openChat(); }
fab.addEventListener('click',toggle);
btnX.addEventListener('click',closeChat);
addEventListener('keydown',function(e){ if(e.key==='Escape'&&root.classList.contains('open')) closeChat(); });

aiForm.addEventListener('submit',function(e){
  e.preventDefault();
  var v=(aiIn.value||'').trim();
  if(!v) return;
  aiIn.value='';
  addAi('me',v);
  addAi('ai',aiAnswer(v));
});

function place(){
  var mq=window.matchMedia('(max-width:1023px)');
  var bottom=16;
  if(mq.matches){
    bottom=70;
    var above=document.querySelector('.pd-above-bnav');
    if(above){
      var cs=getComputedStyle(above);
      if(cs.display!=='none'&&cs.visibility!=='hidden'&&above.offsetHeight>0){
        var gap=window.innerHeight-above.getBoundingClientRect().top;
        if(gap>bottom) bottom=gap+12;
      }
    }
  }
  root.style.bottom=mq.matches?('calc('+bottom+'px + env(safe-area-inset-bottom,0px))'):(bottom+'px');
}
function lfOpen(){
  var lf=document.getElementById('lf');
  if(!lf) return false;
  if(window.matchMedia('(min-width:1024px)').matches) return false;
  return !lf.classList.contains('hidden');
}
function syncVis(){
  root.classList.toggle('pd-chat-hide', lfOpen());
  place();
}
place();
addEventListener('resize',syncVis);
if(document.getElementById('lf')){
  new MutationObserver(syncVis).observe(document.getElementById('lf'),{attributes:true,attributeFilter:['class','style']});
}
})();
