/* Paydates chatballon: AI-assistent + algemene chat. CSS zit in dit bestand. */
(function(){
if(window.__pdChatReady) return;
window.__pdChatReady=1;

var CSS='\
.pd-chat-root{position:fixed;right:16px;z-index:46;display:flex;flex-direction:column;align-items:flex-end;gap:10px;bottom:16px}\
@media(max-width:1023px){.pd-chat-root{right:12px;bottom:calc(70px + env(safe-area-inset-bottom,0px))}}\
.pd-chat-root.pd-chat-hide{display:none}\
.pd-chat-fab{width:56px;height:56px;border-radius:50%;border:0;background:#7351c0;color:#fff;box-shadow:0 10px 28px rgba(70,45,126,.42);cursor:pointer;display:grid;place-items:center;position:relative;transition:background .15s,transform .15s,box-shadow .15s;box-sizing:border-box;padding:0}\
@media(max-width:1023px){.pd-chat-fab{width:48px;height:48px}.pd-chat-fab i{font-size:20px}}\
.pd-chat-fab:hover{background:#5b3ba3;transform:scale(1.05);box-shadow:0 12px 32px rgba(70,45,126,.5)}\
.pd-chat-fab:active{transform:scale(.96)}\
.pd-chat-fab:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 5px #2b1d52,0 10px 28px rgba(70,45,126,.42)}\
.pd-chat-fab i{font-size:22px}\
.pd-chat-fab-n{position:absolute;top:-2px;right:-2px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#2fb344;color:#fff;font:700 10px/18px Poppins,sans-serif;text-align:center}\
.pd-chat-panel{position:absolute;right:0;bottom:0;width:min(420px,calc(100vw - 24px));height:min(720px,calc(100vh - 48px));max-height:calc(100vh - 32px);background:#fff;border-radius:20px;box-shadow:0 20px 56px rgba(43,29,82,.28);display:flex;flex-direction:column;overflow:hidden;border:1px solid #e4dcf3;transform-origin:100% 100%;visibility:hidden;pointer-events:none;opacity:0;transform:translateY(14px) scale(.98);transition:transform .25s ease-out,opacity .25s ease-out,visibility 0s linear .25s}\
.pd-chat-root.open .pd-chat-panel,.pd-chat-root.pd-chat-closing .pd-chat-panel{visibility:visible;pointer-events:auto;transition:transform .25s ease-out,opacity .25s ease-out,visibility 0s linear 0s}\
.pd-chat-root.open .pd-chat-panel{opacity:1;transform:none}\
.pd-chat-root.open .pd-chat-fab,.pd-chat-root.pd-chat-closing .pd-chat-fab{opacity:0;pointer-events:none;visibility:hidden;transition:opacity .2s ease-out,transform .2s ease-out,visibility 0s linear .2s}\
@media(max-width:1023px){\
  .pd-chat-root.open,.pd-chat-root.pd-chat-closing{inset:0;right:0;left:0;bottom:0;top:0;height:auto;z-index:80;align-items:stretch;justify-content:flex-end;background:rgba(26,18,40,0);transition:background .25s ease-out;overflow:hidden}\
  .pd-chat-root.open{background:rgba(26,18,40,.4)}\
  .pd-chat-panel{position:absolute;left:0;right:0;bottom:0;width:100%;height:min(75dvh,var(--pd-vvh,100dvh));max-height:min(75dvh,var(--pd-vvh,100dvh));border-radius:20px 20px 0 0;border:0;box-shadow:0 -8px 40px rgba(43,29,82,.25);padding-bottom:env(safe-area-inset-bottom,0px);transform:translateY(105%);opacity:1;transform-origin:50% 100%}\
  .pd-chat-root.open .pd-chat-panel{transform:translateY(0);opacity:1}\
  .pd-chat-root.pd-chat-closing .pd-chat-panel{transform:translateY(105%);opacity:1}\
  .pd-chat-grab{display:flex;align-items:center;justify-content:center;height:22px;flex:none;touch-action:none;cursor:grab}\
  .pd-chat-handle{display:block;width:40px;height:5px;border-radius:999px;background:#d7ccef;margin:0}\
  .pd-chat-hd-row{padding:0 10px 8px;gap:8px}\
  .pd-chat-hd-av{width:32px;height:32px}\
  .pd-chat-hd b{font-size:14px}\
  .pd-chat-hd span.pd-chat-hd-sub{font-size:11px}\
  .pd-chat-tabs{padding:6px;gap:4px}\
  .pd-chat-tab{font-size:13px}\
  .pd-chat-log{padding:10px;gap:10px;overscroll-behavior:contain}\
  .pd-chat-body{overscroll-behavior:contain}\
  .pd-chat-b{font-size:13px;line-height:1.4;padding:8px 11px;border-radius:14px 14px 14px 5px}\
  .pd-chat-row.me .pd-chat-b{border-radius:14px 14px 5px 14px}\
  .pd-chat-av{width:24px;height:24px;font-size:10px}\
  .pd-chat-chip,.pd-chat-cta{font-size:12.5px;padding:8px 12px}\
  .pd-chat-form{padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}\
  .pd-chat-form input{font-size:16px}\
}\
.pd-chat-grab{display:none}\
@media(max-width:1023px){.pd-chat-grab{display:flex}}\
.pd-chat-handle{display:none;width:40px;height:4px;border-radius:999px;background:#cdc1e9;margin:8px auto 0}\
@media(max-width:1023px){.pd-chat-handle{display:block}}\
@media (prefers-reduced-motion:reduce){\
  .pd-chat-panel,.pd-chat-root,.pd-chat-fab,.pd-chat-root.open .pd-chat-panel,.pd-chat-root.pd-chat-closing .pd-chat-panel{animation:none!important;transition:opacity .15s ease!important;transform:none!important}\
}\
.pd-chat-hd{display:flex;flex-direction:column;background:#7351c0;color:#fff;flex:none}\
.pd-chat-hd-row{display:flex;align-items:center;gap:10px;padding:8px 12px 12px}\
.pd-chat-hd-av{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;flex:none}\
.pd-chat-hd b{font-size:15px;font-weight:700;line-height:1.2}\
.pd-chat-hd span.pd-chat-hd-sub{display:block;font-size:11.5px;font-weight:500;opacity:.9}\
.pd-chat-x{margin-left:auto;width:44px;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.15);color:#fff;cursor:pointer;display:grid;place-items:center;transition:background .15s}\
.pd-chat-x:hover,.pd-chat-x:focus-visible{background:rgba(255,255,255,.3)}\
.pd-chat-x:focus-visible{outline:2px solid #fff;outline-offset:2px}\
.pd-chat-tabs{display:flex;gap:4px;padding:8px;background:#f6f3fc;border-bottom:1px solid #e4dcf3;flex:none}\
.pd-chat-tab{flex:1;min-height:44px;border:0;border-radius:12px;background:transparent;color:#534a68;font:600 13.5px/1.2 Poppins,sans-serif;cursor:pointer;transition:background .15s,color .15s}\
.pd-chat-tab[aria-selected="true"]{background:#7351c0;color:#fff}\
.pd-chat-tab:hover:not([aria-selected="true"]){background:#efe9f8}\
.pd-chat-tab:focus-visible{outline:2px solid #2b1d52;outline-offset:1px}\
.pd-chat-body{flex:1;min-height:0;display:none;flex-direction:column;background:#f7f5fb}\
.pd-chat-body.on{display:flex}\
.pd-chat-log{flex:1;min-height:0;overflow:auto;padding:14px 12px;display:flex;flex-direction:column;gap:12px}\
.pd-chat-row{display:flex;gap:8px;align-items:flex-end;max-width:100%;animation:pdChatBubble .22s ease}\
.pd-chat-row.me{flex-direction:row-reverse}\
@keyframes pdChatBubble{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}\
.pd-chat-av{width:28px;height:28px;border-radius:50%;background:#7351c0;color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700;flex:none}\
.pd-chat-av.ai{background:#2b1d52}\
.pd-chat-b{background:#fff;border:1px solid #e4dcf3;border-radius:16px 16px 16px 6px;padding:10px 12px;max-width:85%;font-size:14px;line-height:1.45;color:#212529;box-shadow:0 1px 2px rgba(43,29,82,.04)}\
.pd-chat-row.me .pd-chat-b{background:#7351c0;border-color:#7351c0;color:#fff;border-radius:16px 16px 6px 16px}\
.pd-chat-row.me .pd-chat-nm{color:rgba(255,255,255,.85)}\
.pd-chat-b a{color:#7351c0;font-weight:600;text-decoration:none}\
.pd-chat-b p{margin:0}\
.pd-chat-b p+p{margin-top:8px}\
.pd-chat-nm{font-size:11px;font-weight:700;color:#7351c0;margin-bottom:4px}\
.pd-chat-ai-lab{font-size:10px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#5d738d;margin-left:4px}\
.pd-chat-ctas{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}\
.pd-chat-cta{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 16px;border-radius:999px;background:#7351c0;color:#fff!important;font:700 13px/1.2 Poppins,sans-serif;text-decoration:none!important;border:0;cursor:pointer;transition:background .15s,transform .12s,box-shadow .15s}\
.pd-chat-cta:hover{background:#5b3ba3;box-shadow:0 4px 12px rgba(115,81,192,.28)}\
.pd-chat-cta:active{transform:scale(.98)}\
.pd-chat-cta:focus-visible{outline:2px solid #2b1d52;outline-offset:2px}\
.pd-chat-cta.ghost{background:#fff;color:#5b3ba3!important;border:1px solid #cdc1e9;box-shadow:none}\
.pd-chat-cta.ghost:hover{background:#f3f0f8;border-color:#7351c0}\
.pd-chat-chips{display:flex;flex-wrap:wrap;gap:8px;padding:4px 12px 12px;flex:none}\
@media(min-width:1024px){.pd-chat-chips{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin}.pd-chat-chip{flex:none;white-space:nowrap}}\
.pd-chat-chip{min-height:44px;padding:10px 14px;border-radius:999px;border:1px solid #cdc1e9;background:#fff;color:#5b3ba3;font:600 13px/1.2 Poppins,sans-serif;cursor:pointer;transition:background .15s,border-color .15s,color .15s,transform .12s}\
.pd-chat-chip:hover{background:#f3f0f8;border-color:#7351c0}\
.pd-chat-chip:active{transform:scale(.97)}\
.pd-chat-chip:focus-visible{outline:2px solid #2b1d52;outline-offset:2px}\
.pd-chat-chip.on{background:#7351c0;border-color:#7351c0;color:#fff}\
.pd-chat-typing{display:inline-flex;gap:5px;align-items:center;height:18px;padding:4px 2px}\
.pd-chat-typing i{width:7px;height:7px;border-radius:50%;background:#a089d4;display:block;animation:pdChatDot .9s infinite ease-in-out}\
.pd-chat-typing i:nth-child(2){animation-delay:.15s}\
.pd-chat-typing i:nth-child(3){animation-delay:.3s}\
@keyframes pdChatDot{0%,80%,100%{opacity:.35;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}\
.pd-chat-form{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #e4dcf3;background:#fff;flex:none}\
.pd-chat-form input{flex:1;min-width:0;min-height:44px;border:1px solid #cdc1e9;border-radius:22px;padding:0 16px;font:15px Poppins,sans-serif;color:#212529;background:#f7f5fb;transition:border-color .15s,background .15s,box-shadow .15s}\
.pd-chat-form input:hover{border-color:#b7a4e0}\
.pd-chat-form input:focus{outline:0;border-color:#7351c0;background:#fff;box-shadow:0 0 0 3px rgba(115,81,192,.18)}\
@media(max-width:1023px){.pd-chat-form input{font-size:16px}}\
.pd-chat-form button{min-height:44px;min-width:44px;width:44px;padding:0;border:0;border-radius:50%;background:#7351c0;color:#fff;font:700 14px Poppins,sans-serif;cursor:pointer;display:grid;place-items:center;transition:background .15s,transform .12s}\
.pd-chat-form button:hover{background:#5b3ba3}\
.pd-chat-form button:active{transform:scale(.96)}\
.pd-chat-form button:focus-visible{outline:2px solid #2b1d52;outline-offset:2px}\
.pd-chat-gate{flex:1;display:flex;flex-direction:column;min-height:0}\
.pd-chat-blur{flex:1;padding:16px;display:flex;flex-direction:column;gap:10px;filter:blur(4px);opacity:.7;pointer-events:none}\
.pd-chat-card{margin:12px;padding:20px 16px;background:#fff;border:1px solid #e4dcf3;border-radius:16px;text-align:center;box-shadow:0 8px 24px rgba(43,29,82,.06)}\
.pd-chat-card p{margin:0 0 16px;font-size:14px;color:#343a40;line-height:1.45}\
.pd-chat-card .go,.pd-chat-card .ghost{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:10px 16px;border-radius:999px;font:700 13px Poppins,sans-serif;margin:0 4px 6px;text-decoration:none;transition:background .15s}\
.pd-chat-card .go{background:#7351c0;color:#fff}\
.pd-chat-card .go:hover{background:#5b3ba3}\
.pd-chat-card .ghost{background:#fff;color:#5b3ba3;border:1px solid #cdc1e9}\
.pd-chat-card .ghost:hover{background:#f3f0f8}\
.pd-chat-note{font-size:12px;color:#5d738d;padding:10px 12px 0}\
.pd-chat-ghost{height:38px;border-radius:10px;background:#ece8f5;width:70%}\
.pd-chat-ghost.w2{width:54%;align-self:flex-end;background:#e4dcf3}\
.pd-chat-row:has(.pd-chat-hits){max-width:100%;width:100%}\
.pd-chat-row:has(.pd-chat-hits) .pd-chat-b{max-width:100%;width:100%;padding:12px}\
.pd-chat-hits{display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;margin:12px -4px 0;padding:2px 4px 10px;scrollbar-width:thin}\
.pd-chat-hits::-webkit-scrollbar{height:6px}\
.pd-chat-hits::-webkit-scrollbar-thumb{background:#cdc1e9;border-radius:999px}\
.pd-chat-hit{flex:0 0 140px;scroll-snap-align:start;display:flex;flex-direction:column;gap:0;padding:0 0 8px;border:1px solid #e4dcf3;border-radius:14px;text-decoration:none!important;color:#212529!important;background:#fff;min-height:44px;box-sizing:border-box;overflow:hidden;box-shadow:0 1px 3px rgba(43,29,82,.06);transition:border-color .15s,transform .15s,box-shadow .15s}\
.pd-chat-hit:hover{border-color:#7351c0;box-shadow:0 8px 18px rgba(115,81,192,.16);transform:translateY(-2px)}\
.pd-chat-hit:focus-visible{outline:2px solid #7351c0;outline-offset:2px}\
.pd-chat-hit img{width:100%;height:168px;object-fit:cover;background:#ece8f5;display:block}\
.pd-chat-hit-t{display:flex;flex-direction:column;gap:2px;min-width:0;padding:8px 8px 0}\
.pd-chat-hit-t strong{font-size:13px;color:#212529;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.pd-chat-hit-meta{font-size:11.5px;color:#534a68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.pd-chat-hit-price{font-size:12px;font-weight:700;color:#5b3ba3;padding:2px 8px 0}\
.pd-chat-tags{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px 0}\
.pd-chat-tag{display:inline-flex;align-items:center;font:700 10px/1 Poppins,sans-serif;padding:5px 7px;border-radius:999px;background:#efe9f8;color:#5b3ba3}\
.pd-chat-tag.now{background:#e8f8ec;color:#1b7a32}\
';

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+€\s]/g,' ').replace(/\s+/g,' ').trim();}
function tidy(s){
  return norm(s)
    .replace(/\b(kredits?|krediet|cedits?|credtis|crediets)\b/g,'credits')
    .replace(/\b(omhoogh|omhoogplaatsen|omhoog plaatsen|bumpen|boosted)\b/g,'omhoog')
    .replace(/\b(adverten|adverteren|advertert|plaatsen van een advertentie|advertentie plaatsen)\b/g,'adverteren')
    .replace(/\b(vipp|vip ad|vip ads|top ads|top plaatsing)\b/g,'vip')
    .replace(/\b(loggin|inloggen|log in|aanmelden|registreer|registreren)\b/g,'inloggen')
    .replace(/\b(wachtwoort|wachtwoord vergeten)\b/g,'wachtwoord')
    .replace(/\b(bitcoins?|btc)\b/g,'bitcoin')
    .replace(/\b(smsen|smssen)\b/g,'sms');
}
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
function sessionUser(){
  try{
    var s=JSON.parse(localStorage.getItem('pdx_session')||'null');
    var db=JSON.parse(localStorage.getItem('pdx_v1')||'null');
    if(s&&db&&db.users) return db.users.find(function(x){return x.id===s.id;})||null;
  }catch(e){}
  return null;
}
function roleOf(u){
  if(!u) return 'guest';
  if(u.role==='bedrijf') return 'bedrijf';
  if(u.role==='adverteerder'||u.role==='admin'||u.role==='moderator') return 'adverteerder';
  return 'klant';
}
function displayName(u){
  if(!u) return '';
  var n=String(u.name||'').trim();
  if(n && !/fictief|\(demo\)|^demo\b/i.test(n)){
    var first=n.split(/\s+/)[0];
    if(first.length>1 && first.toLowerCase()!=='demo') return first;
  }
  var un=String(u.username||'').trim();
  if(un && !/^demo/i.test(un) && un.indexOf('@')===-1) return un;
  return '';
}
function userName(){ return displayName(sessionUser())||'Jij'; }
function pageNext(){
  var f=(location.pathname.split('/').pop()||'index.html')+(location.search||'');
  return encodeURIComponent(f);
}
function pick(arr,n){ return arr[(n||0)%arr.length]; }

var ctx={topic:null, turns:0, city:'', now:false, video:false, type:''};

function listings(){
  return (window.PD&&PD.L)||(window.PD_DATA&&PD_DATA.L)||[];
}
function cityIndex(){
  var map={};
  listings().forEach(function(x){ if(x&&x.c) map[x.c]=(map[x.c]||0)+1; });
  var extra=(window.PD&&PD.D&&PD.D.CITIES)||(window.PD_DATA&&PD_DATA.CITIES)||[];
  extra.forEach(function(c){ if(c&&c.n&&map[c.n]==null) map[c.n]=0; });
  return map;
}
function popularCities(n){
  var idx=cityIndex();
  var preferred=['Amsterdam','Rotterdam','Den Haag','Utrecht','Eindhoven','Tilburg','Haarlem','Almere','Groningen','Amersfoort'];
  var pref=preferred.filter(function(c){ return (idx[c]||0)>0; });
  var rest=Object.keys(idx).filter(function(c){ return pref.indexOf(c)===-1 && idx[c]>0; })
    .sort(function(a,b){ return idx[b]-idx[a]||a.localeCompare(b,'nl'); });
  return pref.concat(rest).slice(0,n||6);
}
function cityChips(){
  return popularCities(6).map(function(c){ return {q:c,l:c}; });
}
var CITY_ALIAS={
  'den bosch':'s-Hertogenbosch',
  's hertogenbosch':'s-Hertogenbosch',
  'den haag':'Den Haag',
  's gravenhage':'Den Haag',
  'the hague':'Den Haag'
};
function findCity(t){
  var raw=norm(t);
  if(!raw) return '';
  var idx=cityIndex();
  var names=Object.keys(idx);
  var alias=CITY_ALIAS[raw];
  if(alias && names.indexOf(alias)!==-1) return alias;
  var found='', len=0;
  names.forEach(function(c){
    var k=norm(c);
    if(k.length<3) return;
    var re=new RegExp('\\b'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b');
    if(re.test(raw) && k.length>len){ found=c; len=k.length; }
  });
  if(found) return found;
  if(CITY_ALIAS[raw]){
    var want=CITY_ALIAS[raw];
    for(var i=0;i<names.length;i++){ if(norm(names[i])===norm(want)) return names[i]; }
  }
  return '';
}
function userCity(u){
  u=u||sessionUser();
  var c=u&&String(u.city||'').trim();
  if(c && cityIndex()[c]!=null) return c;
  if(c){ var m=findCity(c); if(m) return m; }
  return ctx.city||'';
}
function favIds(u){
  u=u||sessionUser();
  if(!u||!u.id) return [];
  try{
    var a=JSON.parse(localStorage.getItem('pdFav:'+u.id)||'[]');
    return Array.isArray(a)?a.map(Number):[];
  }catch(e){ return []; }
}
function rememberPref(opts){
  if(opts.city) ctx.city=opts.city;
  if(opts.now) ctx.now=true;
  if(opts.video) ctx.video=true;
  if(opts.type) ctx.type=opts.type;
  if(opts.clearType) ctx.type='';
}
function searchHref(opts){
  opts=opts||{};
  if(opts.city && !opts.now && !opts.video && !opts.type && window.PD&&PD.cityPage){
    return PD.cityPage(opts.city);
  }
  var p=[];
  if(opts.city) p.push('city='+encodeURIComponent(opts.city));
  if(opts.type) p.push('type='+encodeURIComponent(opts.type));
  var f=[];
  if(opts.now) f.push('now');
  if(opts.video) f.push('video');
  if(f.length) p.push('f='+f.join(','));
  return 'search.html'+(p.length?'?'+p.join('&'):'');
}
function sortList(r, mode){
  r=r.slice();
  if(mode==='new') r.sort(function(a,b){ return (b.id||0)-(a.id||0); });
  else if(mode==='cheap'){
    r=r.filter(function(x){ return !!x.p; });
    r.sort(function(a,b){ return (a.p||0)-(b.p||0); });
  } else r.sort(function(a,b){
    return ((b.vip||b.top?1:0)-(a.vip||a.top?1:0))||((b.v||0)-(a.v||0))||((b.f||0)-(a.f||0))||((b.id||0)-(a.id||0));
  });
  return r;
}
function filterList(opts){
  opts=opts||{};
  var r=listings().filter(function(x){
    if(!x) return false;
    if(opts.ids) return opts.ids.indexOf(x.id)!==-1;
    if(opts.city && x.c!==opts.city) return false;
    if(opts.prov){
      var prov=(window.PD&&PD.D&&PD.D.CITYPROV)||(window.PD_DATA&&PD_DATA.CITYPROV)||{};
      if(prov[x.c]!==opts.prov) return false;
    }
    if(opts.type && x.t!==opts.type) return false;
    if(opts.now && !x.now) return false;
    if(opts.video && !x.vid) return false;
    return true;
  });
  return sortList(r, opts.sort);
}
function provOf(city){
  var prov=(window.PD&&PD.D&&PD.D.CITYPROV)||(window.PD_DATA&&PD_DATA.CITYPROV)||{};
  if(prov[city]) return prov[city];
  var list=(window.PD&&PD.D&&PD.D.CITIES)||(window.PD_DATA&&PD_DATA.CITIES)||[];
  for(var i=0;i<list.length;i++){ if(list[i].n===city) return list[i].prov||''; }
  return '';
}
function imgSrc(x){
  var src=x&&x.img||'';
  if(!src) return '';
  if(window.PD&&PD.mediaUrl) return PD.mediaUrl(src,400);
  return src;
}
function hitsHtml(hits){
  if(!hits||!hits.length) return '';
  return '<div class="pd-chat-hits" role="list">'+hits.map(function(x){
    var href='advertentie.html?id='+encodeURIComponent(x.id);
    var img=imgSrc(x);
    var meta=[x.c,x.t].filter(Boolean).join(' · ');
    var tags='';
    if(x.now) tags+='<span class="pd-chat-tag now">Nu beschikbaar</span>';
    if(x.vid) tags+='<span class="pd-chat-tag">Video</span>';
    if(x.t==='Online') tags+='<span class="pd-chat-tag">Online</span>';
    var price=x.p?('<span class="pd-chat-hit-price">vanaf € '+x.p+'</span>'):'';
    return '<a class="pd-chat-hit" role="listitem" href="'+esc(href)+'">'
      +(img?'<img src="'+esc(img)+'" alt="" width="140" height="168" loading="lazy" decoding="async">':'')
      +'<span class="pd-chat-hit-t"><strong>'+esc(x.n||'Advertentie')+'</strong>'
      +(meta?'<span class="pd-chat-hit-meta">'+esc(meta)+'</span>':'')
      +'</span>'+price
      +(tags?'<span class="pd-chat-tags">'+tags+'</span>':'')
      +'</a>';
  }).join('')+'</div>';
}
function cityChipsFor(opts){
  opts=opts||{};
  var counts={};
  filterList({now:opts.now, video:opts.video, type:opts.type, sort:opts.sort==='cheap'?'cheap':''}).forEach(function(x){
    if(x&&x.c) counts[x.c]=(counts[x.c]||0)+1;
  });
  return popularCities(6).filter(function(c){ return counts[c] && c!==opts.city; }).slice(0,4).map(function(c){ return {q:c,l:c}; });
}
function afterBrowseChips(role, opts){
  opts=opts||{};
  var chips=[];
  if(role==='klant') chips.push({q:'Favorieten',l:'Favorieten'});
  cityChipsFor(opts).forEach(function(c){ chips.push(c); });
  if(!opts.now) chips.push({q:'Nu beschikbaar',l:'Nu beschikbaar'});
  if(!opts.video) chips.push({q:'Met video',l:'Met video'});
  if(opts.type!=='Escort') chips.push({q:'Escort',l:'Escort'});
  if(opts.type!=='Privé ontvangst') chips.push({q:'Privé ontvangst',l:'Privé ontvangst'});
  if(opts.city) chips.push({q:'Andere stad',l:'Andere stad'});
  else if(!cityChipsFor(opts).length) chips.push({q:'In mijn buurt',l:'In mijn buurt'});
  return chips.slice(0,7);
}
function resultsAns(role, opts, emptyHint){
  opts=opts||{};
  rememberPref(opts);
  var list=filterList(opts);
  var usedCity=opts.city||'';
  var fallback=false;
  var fbProv='';
  if(!list.length && opts.city && !opts.ids){
    fbProv=provOf(opts.city);
    if(fbProv){
      var alt=filterList({prov:fbProv, type:opts.type, now:opts.now, video:opts.video, sort:opts.sort});
      if(alt.length){ list=alt; fallback=true; }
    }
    if(!list.length){
      var all=filterList({type:opts.type, now:opts.now, video:opts.video, sort:opts.sort});
      if(all.length){ list=all; fallback=true; fbProv=''; }
    }
  }
  var n=list.length;
  var show=list.slice(0,6);
  var text='';
  if(opts.ids){
    text=n?('Je hebt '+n+' favoriet'+(n===1?'':'en')+' bewaard.'+(n>6?' Veeg opzij voor meer.':'')):'Je hebt nog geen favorieten opgeslagen. Tik op het hartje bij een advertentie om er een te bewaren.';
  } else if(!n){
    text=emptyHint||'Ik vind geen advertenties met deze filters. Je kunt op de zoekpagina verder kijken.';
  } else if(fallback && usedCity && fbProv){
    text='In '+usedCity+' staat geen advertentie met deze voorkeur. Wel in '+fbProv+':';
  } else if(fallback && usedCity){
    text='In '+usedCity+' staat geen advertentie met deze voorkeur. Wel elders op Paydates:';
  } else if(opts.evening){
    text='Of iemand vanavond kan, staat niet als apart gegeven op Paydates. Wel zie je hier wie nu als beschikbaar staat'+(usedCity?' in '+usedCity:'')+':';
  } else if(opts.sort==='cheap'){
    text='Advertenties met een vermelde vanaf-prijs'+(usedCity?' in '+usedCity:'')+', de laagste eerst:';
  } else if(opts.now && opts.video && usedCity){
    text='Nu beschikbaar in '+usedCity+', met video:';
  } else if(opts.now && usedCity){
    text='Nu beschikbaar in '+usedCity+':';
  } else if(opts.now && opts.video){
    text='Deze advertenties staan nu als beschikbaar en hebben video:';
  } else if(opts.now){
    text='Deze advertenties staan op dit moment als beschikbaar:';
  } else if(opts.video && usedCity){
    text='Advertenties met video in '+usedCity+':';
  } else if(opts.video){
    text='Deze advertenties hebben video:';
  } else if(opts.type && usedCity){
    text=opts.type+' in '+usedCity+':';
  } else if(opts.type){
    text=opts.type+'-advertenties:';
  } else if(opts.sort==='new' && usedCity){
    text='Nieuw in '+usedCity+':';
  } else if(usedCity){
    text='Advertenties in '+usedCity+':';
  } else if(opts.sort==='new'){
    text='Nieuwe advertenties op Paydates:';
  } else {
    text='Hier zijn advertenties die daarbij passen:';
  }
  if(text.endsWith(':')) text=text.slice(0,-1)+'.';
  if(n>6 && !opts.ids && !fallback && !opts.evening) text+=' Veeg opzij voor meer.';
  var href=opts.ids?'favorieten.html':searchHref(opts);
  var label='Meer resultaten';
  if(opts.ids) label='Naar je favorieten';
  else if(opts.now && !opts.video && !opts.type && !usedCity) label='Meer beschikbaar';
  else if(usedCity && !opts.now && !opts.video && !opts.type) label='Meer in '+usedCity;
  else if(opts.video && !opts.type) label='Meer met video';
  else if(opts.type==='Escort') label='Meer escort';
  else if(opts.type==='Privé ontvangst') label='Meer privé ontvangst';
  else if(usedCity) label='Meer in '+usedCity;
  var ctas=[];
  if(n||opts.ids) ctas.push({href:href,label:label});
  else ctas.push({href:searchHref({}),label:'Naar zoeken'});
  return ans(text, ctas, afterBrowseChips(role, opts), 'zoeken', show);
}
function parsePrefs(t){
  var o={city:findCity(t)};
  if(/\bvanavond\b|\bvandaag\b|\bvanmiddag\b|\bnu meteen\b/.test(t)){ o.now=true; o.evening=true; }
  if(/\bnu beschikbaar\b|\bbeschikbaar nu\b|\bnu online\b|\bwie is er nu\b|\bnu te bezoeken\b/.test(t) || /(^|\s)nu(\s|$)/.test(t)) o.now=true;
  if(/\bmet video\b|\bvideos\b|\bfilmpjes?\b/.test(t) || /\bvideo\b/.test(t) && !/\bpornsterren?\b/.test(t)) o.video=true;
  var hasE=/\bescort\b/.test(t);
  var hasP=/\bprive ontvangst\b|\bprive\-ontvangst\b|\bpriveontvangst\b/.test(t);
  if(hasE && !hasP) o.type='Escort';
  else if(hasP && !hasE) o.type='Privé ontvangst';
  if(/\bnieuw(e)?( ads| advertenties)?\b/.test(t)) o.sort='new';
  if(/\bgoedkoop|betaalbaar|goedkoopste|laagste prijs|niet te duur|voordelig/.test(t)) o.sort='cheap';
  return o;
}

function ans(texts, ctas, chips, topic, hits, extra){
  if(topic) ctx.topic=topic;
  var o={texts:Array.isArray(texts)?texts:[texts], ctas:ctas||[], chips:chips||[], hits:hits||[]};
  if(extra){ for(var k in extra) o[k]=extra[k]; }
  return o;
}
function defChips(role){
  if(role==='adverteerder') return [{q:'Hoe plaats ik omhoog?',l:'Omhoog plaatsen'},{q:'Wat is VIP ads?',l:'VIP ads'},{q:'Hoe koop ik credits?',l:'Credits'},{q:'Waar staan mijn advertenties?',l:'Mijn advertenties'}];
  if(role==='bedrijf') return [{q:'Welke agency-pakketten zijn er?',l:'Agency-pakketten'},{q:'Welke clubpakketten zijn er?',l:'Clubpakketten'},{q:'Hoe werkt adverteren?',l:'Adverteren'},{q:'Hoe koop ik credits?',l:'Credits'}];
  if(role==='klant'){
    var city=userCity();
    var chips=[{q:'Favorieten',l:'Favorieten'}];
    chips.push(city?{q:'Nieuwe ads in '+city,l:'Nieuw in '+city}:{q:'Nieuw in mijn stad',l:'Nieuw in mijn stad'});
    chips.push({q:'Nu beschikbaar',l:'Nu beschikbaar'});
    chips.push({q:'Chat met leden',l:'Chat met leden'});
    return chips;
  }
  return [{q:'Nu beschikbaar',l:'Nu beschikbaar'},{q:'In mijn buurt',l:'In mijn buurt'},{q:'Met video',l:'Met video'},{q:'Escort of privé ontvangst',l:'Escort of privé ontvangst'},{q:'Chat met leden',l:'Chat met leden'},{q:'Ik wil adverteren',l:'Ik wil adverteren'}];
}

function welcomeFor(role, name){
  var hi=name?('Hoi '+name):'Hoi';
  if(role==='adverteerder') return ans(
    hi+', ik ben de Paydates-assistent, een AI. Ik help je met je advertentie, omhoog plaatsen, VIP ads of credits. Ik verzin geen prijzen of feiten. Waar kan ik je mee helpen?',
    [], defChips(role), 'welcome');
  if(role==='bedrijf') return ans(
    hi+', ik ben de Paydates-assistent, een AI. Voor agencies en clubs kan ik je wegwijs maken in de pakketten, je bedrijfsaccount of hoe je adverteert. Ik verzin geen prijzen of feiten. Waarmee kan ik je helpen?',
    [{href:'adverteren.html#bedrijf',label:'Agency-pakketten'},{href:'adverteren.html#bedrijf-clubs',label:'Clubpakketten',ghost:1}],
    defChips(role), 'welcome');
  if(role==='klant'){
    var city=userCity();
    var nFav=favIds().length;
    var extra=nFav?(' Je hebt '+nFav+' favoriet'+(nFav===1?'':'en')+' bewaard.'):'';
    var ask=city?('Zal ik kijken wat er nieuw is in '+city+', of openen we je favorieten?'):'Zal ik je favorieten openen, of kijken wat er nieuw is in jouw stad?';
    return ans(hi+', fijn dat je er weer bent. Ik ben de Paydates-assistent, een AI.'+extra+' '+ask, [], defChips(role), 'welcome');
  }
  return ans(
    'Hoi, ik ben de Paydates-assistent, een AI. Waar heb je zin in?',
    [], defChips(role), 'welcome');
}

function aiAnswer(q){
  var t=tidy(q);
  var role=roleOf(sessionUser());
  ctx.turns++;
  if(!t) return ans('Stel gerust een vraag over Paydates.nl. Ik verzin geen prijzen of feiten.', [], defChips(role));

  if(/^(hoi|hallo|hey|hi|goeie|goedemorgen|goedemiddag|goedenavond|yo)\b/.test(t)){
    return welcomeFor(role, displayName(sessionUser()));
  }

  if(/\bvip\b/.test(t) || (ctx.topic==='vip' && /hoe lang|wat krijg|badge|gouden/.test(t))){
    return ans(
      'Een VIP-plaatsing koop je eenmalig voor 300 credits, dat is € 30. Je krijgt dan 7 dagen bovenaan en opvallend: een gouden kader, een VIP-badge, een plek in de VIP-rij en in de stories op de homepage, en elke dag een gratis bump. Het is geen abonnement.',
      [{href:'adverteren.html#vip',label:'Bekijk VIP ads'},{href:'credits.html',label:'Credits kopen',ghost:1}],
      defChips(role), 'vip');
  }

  if(/credit|saldo|opwaard|wat kost een credit|hoeveel is \d+ credit/.test(t) || (ctx.topic==='credits' && /pakket|kopen|ideal|bitcoin/.test(t))){
    return ans(
      '1 credit is 10 cent waard, dus 10 credits is € 1. Credits verlopen niet. Je koopt ze online, of in het klein via bellen of sms, of met Bitcoin. Daarmee betaal je onder meer omhoog plaatsen en VIP ads.',
      [{href:'credits.html',label:'Credits kopen'}],
      defChips(role), 'credits');
  }

  if(/omhoog|boost|bump|bitcoin|bellen|sms/.test(t) || (ctx.topic==='omhoog' && /buitenland|belgie|belgië|nederland|nl\b|buiten nl/.test(t))){
    var extra='';
    if(/buitenland|belgie|buiten nl|niet in nederland/.test(t) || (ctx.topic==='omhoog' && /buiten/.test(t))){
      extra=' Buiten Nederland verdwijnen bellen en sms; je gebruikt dan credits of Bitcoin.';
    } else {
      extra=' In Nederland kan het ook met 1× bellen of sms voor € 2, of met Bitcoin. Buiten Nederland gebruik je credits of Bitcoin, geen bellen of sms.';
    }
    return ans(
      'Omhoog plaatsen zet je advertentie weer bovenaan in je stad. Dat kost 20 credits.'+extra,
      [{href:'woordenboek-omhoog-plaatsen.html',label:'Uitleg omhoog plaatsen'},{href:'mijn-advertenties.html',label:'Mijn advertenties',ghost:1}],
      defChips(role), 'omhoog');
  }

  if(/agency|bedrijfspakket|bedrijfsaccount|tot 10 profielen|agency s|agency m|agency l/.test(t)){
    return ans(
      'Voor agencies is er één bedrijfsaccount, met één factuur per maand. Agency S is € 99 per maand voor tot 10 profielen, Agency M € 249 voor tot 30 profielen plus 30× omhoog, en Agency L € 499 voor onbeperkt plus 1 VIP ad per dag. Prijzen zijn exclusief 21% btw. We controleren KvK en vergunning.',
      [{href:'adverteren.html#bedrijf',label:'Agency-pakketten'}],
      defChips(role), 'agency');
  }
  if(/clubpakket|club basic|club premium|club spotlight|seksclub.*pakket|club profiel/.test(t)){
    return ans(
      'Clubs kunnen een profiel plaatsen. Club Basic is gratis, met adres en openingstijden. Club Premium is € 49 per maand, met foto’s, statistieken en een hogere plek in je provincie. Club Spotlight is € 99 per maand, bovenaan de seksclubs-pagina en in je provincie. Prijzen zijn exclusief 21% btw.',
      [{href:'adverteren.html#bedrijf-clubs',label:'Clubpakketten'}],
      defChips(role), 'clubs');
  }

  if(/prijs|tarief|kosten|wat kost|hoe duur/.test(t)){
    return ans(
      'Een advertentie plaatsen is gratis. Extra zichtbaarheid is prepaid: je koopt credits vooraf (10 credits = € 1) en betaalt per keer, bijvoorbeeld omhoog plaatsen (20 credits, of € 2 via bellen of sms in Nederland) of een VIP-plaatsing (eenmalig 300 credits, € 30, 7 dagen zichtbaar).',
      [{href:'adverteren.html',label:'Bekijk de prijzen'},{href:'credits.html',label:'Credits kopen',ghost:1}],
      defChips(role), 'prijzen');
  }

  if(/adverteren|zelf adverter|hoe.*advert|plaats.*advert/.test(t)){
    return ans(
      ['Plaatsen is gratis. Je maakt een account als adverteerder, je moet 21 jaar of ouder zijn, verifieert je identiteit en plaatst een advertentie.','Je betaalt alleen als je extra zichtbaarheid wilt, zoals omhoog plaatsen of VIP ads.'],
      [{href:'adverteren.html',label:'Meer over adverteren'},{href:'register.html?type=sekswerker',label:'Account als adverteerder',ghost:1}],
      defChips(role), 'adverteren');
  }

  if(/sugar/.test(t)){
    return ans(
      'Sugardating zit niet op Paydates.nl. Daarvoor is ons zusterplatform SugarDates.nl.',
      [{href:'https://sugardates.nl',label:'Naar SugarDates.nl'}],
      defChips(role), 'sugar');
  }

  if(/inloggen|wachtwoord|aanmeld|lid worden|account maken|registr/.test(t)){
    return ans(
      'Je logt in via de knop Inloggen bovenaan. Nog geen account? Dan kun je je aanmelden. Adverteerders moeten 21 jaar of ouder zijn, bezoekers 18 jaar of ouder.',
      [{href:'login.html?next='+pageNext(),label:'Inloggen'},{href:'register.html',label:'Aanmelden',ghost:1}],
      defChips(role), 'account');
  }

  if(/leeftijd|21 jaar|18\+|minderjar|hoe oud/.test(t)){
    return ans('Bezoekers moeten 18 jaar of ouder zijn. Adverteerders moeten 21 jaar of ouder zijn en verklaren zelfstandig en vrijwillig te werken. Dat staat in de registratie en de algemene voorwaarden.', [], defChips(role), 'leeftijd');
  }

  if(/verifi|kyc/.test(t)){
    return ans(
      'Geverifieerde advertenties krijgen een paars vinkje. Verificatie regel je nadat je een adverteerdersaccount hebt.',
      [{href:'verificatie.html',label:'Naar verificatie'}],
      defChips(role), 'kyc');
  }

  if(/chat|chatten|room|algemene chat/.test(t)){
    return ans(
      'In de algemene chat praat je met andere leden, in de room Heel Nederland. Als gast zie je een voorvertoning; om mee te praten log je in.',
      [{href:'chatten.html',label:'Alle chatrooms',ghost:1}],
      defChips(role), 'chat', [], {openLive:true});
  }

  if(/favoriet/.test(t)){
    if(role==='guest'){
      return ans('Favorieten bewaren kan als je bent ingelogd. Daarna tik je op het hartje bij een advertentie.',
        [{href:'login.html?next='+pageNext(),label:'Inloggen'},{href:'register.html?type=klant&next='+pageNext(),label:'Lid worden',ghost:1}],
        defChips(role), 'favorieten');
    }
    return resultsAns(role, {ids:favIds(), sort:'new'});
  }

  if(/andere stad/.test(t) || (/^(in mijn buurt|in de buurt|bij mij|nieuw in mijn stad)$/.test(t) && !userCity() && !findCity(t))){
    ctx.city='';
    return ans('In welke stad zoek je? Typ een plaats, of kies er een. Ik toon dan echte advertenties die er al staan.',
      [{href:'search.html',label:'Alle steden',ghost:1}],
      cityChips().concat([{q:'Heel Nederland',l:'Heel Nederland'}]), 'buurt');
  }

  if(/^(in mijn buurt|in de buurt|bij mij|nieuw in mijn stad)$/.test(t) || (/\b(in mijn buurt|in de buurt|bij mij in de buurt|in mijn stad)\b/.test(t) && !findCity(t))){
    var home=userCity();
    if(!home){
      return ans('In welke stad zoek je? Typ een plaats, of kies er een. Ik toon dan echte advertenties die er al staan.',
        [{href:'search.html',label:'Alle steden',ghost:1}],
        cityChips().concat([{q:'Heel Nederland',l:'Heel Nederland'}]), 'buurt');
    }
    var near=parsePrefs(t);
    near.city=home;
    if(/nieuw/.test(t)) near.sort='new';
    return resultsAns(role, near);
  }

  if(/escort of prive|escort of privé|prive of escort/.test(t) || /^(escort of prive ontvangst)$/.test(t)){
    return ans('Zoek je iemand die op locatie komt (escort), of een afspraak bij de adverteerder (privé ontvangst)?',
      [{href:searchHref({type:'Escort',city:ctx.city||userCity()}),label:'Escort'},{href:searchHref({type:'Privé ontvangst',city:ctx.city||userCity()}),label:'Privé ontvangst',ghost:1}],
      [{q:'Escort',l:'Escort'},{q:'Privé ontvangst',l:'Privé ontvangst'}].concat(ctx.city||userCity()?[]:[{q:'In mijn buurt',l:'In mijn buurt'}]),
      'type');
  }

  if(t==='heel nederland'){
    return resultsAns(role, {now:ctx.now, video:ctx.video, type:ctx.type, sort:'new'});
  }

  var prefs=parsePrefs(t);
  var exactChip=/^(nu beschikbaar|met video|escort|prive ontvangst|prive-ontvangst)$/.test(t);
  var onlyCity=!!prefs.city && (t===norm(prefs.city) || t==='in '+norm(prefs.city) || t==='uit '+norm(prefs.city));
  var blocked=/\b(adverteren|vip|credit|omhoog|agency|clubpakket|inloggen|account|kyc|verifi|sugar|faq|contact|wachtwoord)\b/.test(t);
  var genericZoek=/\b(hoe zoek|hoe werkt zoeken|zoek ik een advertentie)\b/.test(t) && !prefs.city && !prefs.now && !prefs.video && !prefs.type;
  if(!blocked && !genericZoek){
    if(exactChip){
      if(!prefs.city) prefs.city=ctx.city||userCity();
    } else if(onlyCity){
      if(ctx.now) prefs.now=true;
      if(ctx.video) prefs.video=true;
      if(ctx.type) prefs.type=ctx.type;
    } else if(prefs.city || prefs.now || prefs.video || prefs.type || prefs.sort==='new'){
      if(!prefs.city) prefs.city=ctx.city||'';
    }
    if(/\bnieuw(e)? ads\b|\bnieuw in\b/.test(t)){
      prefs.sort='new';
      if(!prefs.city) prefs.city=userCity();
    }
    if(prefs.city || prefs.now || prefs.video || prefs.type || prefs.sort==='new' || prefs.sort==='cheap' || prefs.evening){
      return resultsAns(role, prefs);
    }
  }

  if(/zoek|vinden/.test(t)){
    return ans(
      'Je zoekt op naam, stad of dienst via Zoeken, of je opent een stadspagina. Met de filters kies je bijvoorbeeld vrouw of man, en het type afspraak.',
      [{href:'search.html',label:'Naar zoeken'}],
      defChips(role), 'zoeken');
  }

  if(/mijn advertentie|waar staan mijn|dashboard/.test(t)){
    return ans(
      'Je advertenties beheer je in Mijn advertenties. Daar zet je een ad ook omhoog of maak je er een VIP ad van, als je credits hebt.',
      [{href:'mijn-advertenties.html',label:'Mijn advertenties'}],
      defChips(role), 'ads');
  }
  if(/\baccount\b|instellingen/.test(t) && role!=='guest'){
    return ans('Je accountinstellingen open je via Account. Daar pas je je gegevens aan.', [{href:'account.html',label:'Naar je account'}], defChips(role), 'account');
  }

  if(/contact|support|helpdesk|mens spreken|klacht/.test(t)){
    return ans('Voor vragen die ik niet kan beantwoorden, stuur je ons een bericht via de contactpagina. Ik ben een AI, geen medewerker.', [{href:'contact.html',label:'Contact'}], defChips(role), 'contact');
  }
  if(/faq|veelgesteld/.test(t)){
    return ans('Veelgestelde vragen staan op een eigen pagina, bijvoorbeeld over accounts, betalen en advertenties.', [{href:'faq.html',label:'Veelgestelde vragen'}], defChips(role), 'faq');
  }
  if(/pornster|romy/.test(t)){
    return ans('Op Paydates staat een gedeelte over pornsterren, te beginnen met Romy Indy, gekoppeld aan wat er al op de site over haar staat.', [{href:'pornsterren.html',label:'Pornsterren'}], defChips(role), 'pornsterren');
  }
  if(/seksclub|privehuis|prive huis/.test(t)){
    return ans('Seksclubs en privéhuizen hebben een eigen overzicht, te filteren per provincie.', [{href:'seksclubs.html',label:'Seksclubs'}], defChips(role), 'seksclubs');
  }

  var fallbacks=[
    'Dat weet ik niet zeker, en ik verzin geen antwoord. Je kunt de veelgestelde vragen bekijken, of ons een bericht sturen.',
    'Die vraag kan ik zo niet betrouwbaar beantwoorden. Kijk bij de veelgestelde vragen, of neem contact met ons op.',
    'Daar heb ik geen vast antwoord op. Ik verzin niets. Probeer de veelgestelde vragen, of stuur ons een bericht.'
  ];
  return ans(pick(fallbacks, ctx.turns), [{href:'faq.html',label:'Veelgestelde vragen'},{href:'contact.html',label:'Contact',ghost:1}], defChips(role));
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
    <div class="pd-chat-grab" aria-hidden="true"><span class="pd-chat-handle"></span></div>\
    <div class="pd-chat-hd-row">\
      <span class="pd-chat-hd-av" aria-hidden="true"><i class="fa fa-robot"></i></span>\
      <div><b id="pdChatTitle">Paydates chat</b><span class="pd-chat-hd-sub">Paydates-assistent · AI</span></div>\
      <button type="button" class="pd-chat-x" aria-label="Chat sluiten"><i class="fa fa-xmark"></i></button>\
    </div>\
  </div>\
  <div class="pd-chat-tabs" role="tablist">\
    <button type="button" class="pd-chat-tab" role="tab" id="pdTabAi" aria-controls="pdPaneAi" aria-selected="true">AI-chat</button>\
    <button type="button" class="pd-chat-tab" role="tab" id="pdTabLive" aria-controls="pdPaneLive" aria-selected="false">Algemene chat</button>\
  </div>\
  <div class="pd-chat-body on" id="pdPaneAi" role="tabpanel" aria-labelledby="pdTabAi">\
    <div class="pd-chat-log" id="pdAiLog"></div>\
    <div class="pd-chat-chips" id="pdAiChips" hidden></div>\
    <form class="pd-chat-form" id="pdAiForm"><input type="text" id="pdAiIn" maxlength="400" autocomplete="off" placeholder="Typ een stad of wat je zoekt…"><button type="submit" aria-label="Verstuur"><i class="fa fa-paper-plane" aria-hidden="true"></i></button></form>\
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
var chipBox=root.querySelector('#pdAiChips');
var typingRow=null;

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
function ctasHtml(ctas){
  if(!ctas||!ctas.length) return '';
  return '<div class="pd-chat-ctas">'+ctas.map(function(c){
    return '<a class="pd-chat-cta'+(c.ghost?' ghost':'')+'" href="'+esc(c.href)+'">'+esc(c.label)+'</a>';
  }).join('')+'</div>';
}
function addAi(who, text, html){
  var el=bubble({me:who==='me', ai:who==='ai', name:who==='me'?(displayName(sessionUser())||'Jij'):'Paydates-assistent', html:html||('<p>'+esc(text)+'</p>')});
  aiLog.appendChild(el);
  aiLog.scrollTop=aiLog.scrollHeight;
}
function showTyping(){
  hideTyping();
  typingRow=bubble({ai:true, html:'<span class="pd-chat-typing" aria-label="De assistent typet"><i></i><i></i><i></i></span>'});
  aiLog.appendChild(typingRow);
  aiLog.scrollTop=aiLog.scrollHeight;
}
function hideTyping(){
  if(typingRow&&typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
  typingRow=null;
}
function setChips(chips){
  chipBox.innerHTML='';
  if(!chips||!chips.length){ chipBox.hidden=true; return; }
  chips.forEach(function(c){
    var b=document.createElement('button');
    b.type='button';
    b.className='pd-chat-chip';
    b.textContent=c.l||c.q;
    b.addEventListener('click',function(){ ask(c.q); });
    chipBox.appendChild(b);
  });
  chipBox.hidden=false;
}
function reply(answ){
  hideTyping();
  var texts=answ.texts||[];
  texts.forEach(function(t,i){
    var last=i===texts.length-1;
    addAi('ai', t, '<p>'+esc(t)+'</p>'+(last?hitsHtml(answ.hits)+ctasHtml(answ.ctas):''));
  });
  setChips(answ.chips);
  if(answ.hits&&answ.hits.length){
    var last=aiLog.querySelector('.pd-chat-row:last-child');
    if(last) last.scrollIntoView({block:'start',inline:'nearest',behavior:'smooth'});
  }
  if(answ.openLive) setTimeout(function(){ setTab('live'); }, 500);
}
function ask(text){
  var v=String(text||'').trim();
  if(!v) return;
  addAi('me', v);
  showTyping();
  var delay=420+Math.min(700, v.length*18);
  setTimeout(function(){ reply(aiAnswer(v)); }, delay);
}

var w=welcomeFor(roleOf(sessionUser()), displayName(sessionUser()));
reply(w);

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
        </div>\
        <div class="pd-chat-card">\
          <p>Log in om mee te praten in de algemene chat. Je ziet hier wie er online is zodra je lid bent.</p>\
          <div>\
            <a class="go" href="login.html?next='+pageNext()+'"><i class="fa fa-right-to-bracket"></i> Inloggen</a>\
            <a class="ghost" href="register.html?type=klant&amp;next='+pageNext()+'"><i class="fa fa-user-plus"></i> Lid worden</a>\
          </div>\
        </div>\
      </div>';
    return;
  }
  paneLive.innerHTML='\
    <p class="pd-chat-note"><span style="width:6px;height:6px;border-radius:50%;background:#2fb344;display:inline-block;margin-right:4px;vertical-align:middle"></span>'+esc(countTxt)+' · room Heel Nederland · <a href="chatten.html" style="color:#7351c0;font-weight:700;text-decoration:none">Alle rooms</a></p>\
    <div class="pd-chat-log" id="pdLiveLog"></div>\
    <form class="pd-chat-form" id="pdLiveForm"><input type="text" id="pdLiveIn" maxlength="400" autocomplete="off" placeholder="Schrijf een bericht…"><button type="submit" aria-label="Verstuur"><i class="fa fa-paper-plane" aria-hidden="true"></i></button></form>';
  var log=paneLive.querySelector('#pdLiveLog');
  log.appendChild(bubble({ai:false,name:'Huisbot',html:'<p>Welkom in <b>Heel Nederland</b>. De grote chatroom voor heel Nederland. Houd het respectvol; geen telefoonnummers in de room.</p>'}));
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

var lockY=0, closeTimer=0;
function isMobileChat(){ return window.matchMedia('(max-width:1023px)').matches; }
function reduceMotion(){ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
function lockPage(on){
  if(!isMobileChat()){
    document.body.style.overflow='';
    document.body.style.position='';
    document.body.style.top='';
    document.body.style.left='';
    document.body.style.right='';
    document.body.style.width='';
    return;
  }
  if(on){
    lockY=window.scrollY||document.documentElement.scrollTop||0;
    document.body.style.position='fixed';
    document.body.style.top=(-lockY)+'px';
    document.body.style.left='0';
    document.body.style.right='0';
    document.body.style.width='100%';
    document.body.style.overflow='hidden';
  }else{
    document.body.style.position='';
    document.body.style.top='';
    document.body.style.left='';
    document.body.style.right='';
    document.body.style.width='';
    document.body.style.overflow='';
    window.scrollTo(0, lockY);
  }
}
function syncVV(){
  var vv=window.visualViewport;
  var h=(vv && vv.height)?vv.height:window.innerHeight;
  document.documentElement.style.setProperty('--pd-vvh', Math.round(h)+'px');
  if(isMobileChat() && (root.classList.contains('open')||root.classList.contains('pd-chat-closing'))){
    root.style.left='0px';
    root.style.right='0px';
    if(vv){
      root.style.top=Math.round(vv.offsetTop)+'px';
      root.style.height=Math.round(vv.height)+'px';
      root.style.bottom='auto';
    }else{
      root.style.top='0px';
      root.style.bottom='0px';
      root.style.height='';
    }
  }
}
function openChat(){
  if(root.classList.contains('open')) return;
  if(closeTimer){ clearTimeout(closeTimer); closeTimer=0; }
  root.classList.remove('pd-chat-closing');
  panel.hidden=false;
  panel.style.transform='';
  fab.setAttribute('aria-expanded','true');
  fab.setAttribute('aria-label','Chat sluiten');
  lockPage(true);
  syncVV();
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      root.classList.add('open');
      place();
      (aiIn||btnX).focus();
    });
  });
}
function closeChat(){
  if(!root.classList.contains('open') && !root.classList.contains('pd-chat-closing')) return;
  root.classList.remove('open');
  root.classList.add('pd-chat-closing');
  panel.style.transform='';
  fab.setAttribute('aria-expanded','false');
  fab.setAttribute('aria-label','Chat openen');
  function done(){
    closeTimer=0;
    root.classList.remove('pd-chat-closing');
    panel.hidden=true;
    root.style.height='';
    lockPage(false);
    place();
    fab.focus();
  }
  if(reduceMotion()) done();
  else closeTimer=setTimeout(done, 250);
}
function toggle(){ root.classList.contains('open')?closeChat():openChat(); }
fab.addEventListener('click',toggle);
btnX.addEventListener('click',closeChat);
root.addEventListener('click',function(e){ if(e.target===root && root.classList.contains('open')) closeChat(); });
addEventListener('keydown',function(e){ if(e.key==='Escape'&&root.classList.contains('open')) closeChat(); });

(function(){
  var grab=root.querySelector('.pd-chat-grab');
  if(!grab) return;
  var startY=0, dy=0, active=false;
  grab.addEventListener('touchstart', function(e){
    if(!isMobileChat()||!root.classList.contains('open')) return;
    active=true; dy=0; startY=e.touches[0].clientY;
    panel.style.transition='none';
  }, {passive:true});
  grab.addEventListener('touchmove', function(e){
    if(!active) return;
    dy=Math.max(0, e.touches[0].clientY-startY);
    panel.style.transform='translateY('+dy+'px)';
  }, {passive:true});
  function endDrag(){
    if(!active) return;
    active=false;
    panel.style.transition='';
    if(dy>80) closeChat();
    else panel.style.transform='';
  }
  grab.addEventListener('touchend', endDrag);
  grab.addEventListener('touchcancel', endDrag);
})();

aiForm.addEventListener('submit',function(e){
  e.preventDefault();
  var v=(aiIn.value||'').trim();
  if(!v) return;
  aiIn.value='';
  ask(v);
});

function place(){
  var mq=window.matchMedia('(max-width:1023px)');
  if(mq.matches && (root.classList.contains('open')||root.classList.contains('pd-chat-closing'))){
    syncVV();
    return;
  }
  root.style.top='';
  root.style.height='';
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
  var hidden=root.classList.contains('pd-chat-hide');
  var fabH=mq.matches?48:56;
  var clear;
  if(hidden) clear=mq.matches?76:0;
  else clear=mq.matches?(bottom+fabH+16):(bottom+fabH+16);
  document.documentElement.style.setProperty('--pd-chat-clear', clear+'px');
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
if(window.visualViewport){
  visualViewport.addEventListener('resize', function(){ if(root.classList.contains('open')) syncVV(); });
  visualViewport.addEventListener('scroll', function(){ if(root.classList.contains('open')) syncVV(); });
}
if(document.getElementById('lf')){
  new MutationObserver(syncVis).observe(document.getElementById('lf'),{attributes:true,attributeFilter:['class','style']});
}
})();
