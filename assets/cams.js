/* Paydates — live cams (/cams)
 *
 * Toont alleen ruimtes die nu online zijn, uit de affiliate-feed. Geen nepruimtes,
 * geen verzonnen namen, kijkers of tags.
 *
 * Server-side plan (V3 / Hetzner):
 *   1. Zet CAMS_CONFIG.proxyUrl (of Admin → Cams) op het gecachete bestand,
 *      bijv. "/api/cams.json" op hetzelfde domein. Dan is er geen CORS-probleem
 *      en hoeft de wm-code niet in de frontend te staan.
 *   2. Een cronjob (elke 2 minuten) haalt de affiliate-feed op met de geheime
 *      wm-code en schrijft de cache, zie _docs/cams-proxy.php.
 *   3. De publieke pagina leest alleen die cache; ruimtes die offline gaan
 *      verdwijnen automatisch bij de volgende verversing.
 */
(function(){
'use strict';

const LS_WM='pd-cams-wm';
const LS_PROXY='pd-cams-proxy';
const LS_STATUS='pd-cams-status';
const PAGE_SIZE_DEFAULT=24;

window.CAMS_CONFIG=Object.assign({
  wm:'',
  proxyUrl:'',
  endpoint:'https://chaturbate.com/affiliates/api/onlinerooms/?format=json',
  refreshMs:120000,
  pageSize:PAGE_SIZE_DEFAULT
},window.CAMS_CONFIG||{});

const GENDERS={
  all:{label:'Alle',keys:null},
  f:{label:'Vrouwen',keys:['f','female','woman','women']},
  m:{label:'Mannen',keys:['m','male','man','men']},
  s:{label:'Trans',keys:['s','t','trans','shemale','ts']},
  c:{label:'Stellen',keys:['c','couple','couples','pair','pairs']}
};

function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [...(r||document).querySelectorAll(s)]}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function cfg(){
  const c=Object.assign({},window.CAMS_CONFIG);
  try{
    const w=(localStorage.getItem(LS_WM)||'').trim();
    const p=(localStorage.getItem(LS_PROXY)||'').trim();
    if(w) c.wm=w;
    if(p) c.proxyUrl=p;
  }catch(e){}
  c.wm=String(c.wm||'').trim();
  c.proxyUrl=String(c.proxyUrl||'').trim();
  c.pageSize=Math.max(8,+(c.pageSize||PAGE_SIZE_DEFAULT));
  c.refreshMs=Math.max(30000,+(c.refreshMs||120000));
  return c;
}
function writeStatus(s){
  try{localStorage.setItem(LS_STATUS,JSON.stringify(Object.assign({at:Date.now()},s)))}catch(e){}
}
function flag(cc){
  let c=String(cc||'').trim().toUpperCase();
  const map={NLD:'NL',BEL:'BE',DEU:'DE',FRA:'FR',USA:'US',GBR:'GB',ESP:'ES',ITA:'IT',CZE:'CZ',POL:'PL',ROU:'RO',HUN:'HU',AUT:'AT',CHE:'CH',SWE:'SE',NOR:'NO',DNK:'DK',FIN:'FI',PRT:'PT',IRL:'IE',AUS:'AU',CAN:'CA',BRA:'BR',MEX:'MX',COL:'CO',ARG:'AR',RUS:'RU',UKR:'UA',TUR:'TR',GRC:'GR',SVK:'SK',SVN:'SI',HRV:'HR',SRB:'RS',BGR:'BG',EST:'EE',LVA:'LV',LTU:'LT',LUX:'LU'};
  if(c.length===3) c=map[c]||'';
  if(!/^[A-Z]{2}$/.test(c)) return '';
  return String.fromCodePoint(...[...c].map(ch=>127397+ch.charCodeAt(0)));
}
function langsOf(r){
  const v=r.spoken_languages;
  if(Array.isArray(v)) return v.join(' ');
  return String(v||'');
}
function isNlBe(r){
  const country=String(r.country||'').trim().toUpperCase();
  if(['NL','BE','NLD','BEL'].includes(country)) return true;
  return /\b(nl|nld|dut|dutch|nederlands|vlaams|vlaanderen|flemish)\b/i.test(langsOf(r));
}
function genderOf(r){
  return String(r.gender||'').trim().toLowerCase();
}
function tagsOf(r){
  const t=r.tags;
  if(Array.isArray(t)) return t.map(x=>String(x||'').trim()).filter(Boolean);
  if(typeof t==='string') return t.split(/[,|]/).map(x=>x.trim()).filter(Boolean);
  return [];
}
function nameOf(r){
  return String(r.display_name||r.displayed_username||r.username||'').trim();
}
function roomUrl(r){
  return String(r.chat_room_url_revshare||r.chat_room_url||'').trim();
}
function imgOf(r){
  return String(r.image_url||r.image_url_360x270||r.img||'').trim();
}
function viewersOf(r){
  const n=Number(r.num_users);
  return Number.isFinite(n)&&n>=0?n:null;
}
function fmtViewers(n){
  if(n==null) return '';
  return n.toLocaleString('nl-NL')+' kijker'+(n===1?'':'s');
}
function matchGender(r,g){
  const keys=GENDERS[g]&&GENDERS[g].keys;
  if(!keys) return true;
  return keys.includes(genderOf(r));
}
function matchQuery(r,q){
  if(!q) return true;
  const hay=(nameOf(r)+' '+tagsOf(r).join(' ')+' '+String(r.username||'')).toLowerCase();
  return hay.includes(q);
}

function readFilters(){
  const p=new URLSearchParams(location.search);
  const g=p.get('g')||'all';
  return{
    g:GENDERS[g]?g:'all',
    nl:p.get('nl')==='1',
    sort:p.get('sort')==='new'?'new':'popular',
    q:(p.get('q')||'').trim()
  };
}
function writeFilters(f,replace){
  const p=new URLSearchParams(location.search);
  if(f.g&&f.g!=='all') p.set('g',f.g); else p.delete('g');
  if(f.nl) p.set('nl','1'); else p.delete('nl');
  if(f.sort==='new') p.set('sort','new'); else p.delete('sort');
  if(f.q) p.set('q',f.q); else p.delete('q');
  // pd18 en andere bestaande params (zoals de leeftijdspoort) blijven staan
  const q=p.toString();
  const url=location.pathname+(q?'?'+q:'')+(location.hash||'');
  history[replace?'replaceState':'pushState'](null,'',url);
}

function card(r){
  const name=nameOf(r)||'Cam';
  const url=roomUrl(r);
  if(!url) return '';
  const age=Number(r.age);
  const ageOk=Number.isFinite(age)&&age>=18?age:null;
  const fl=flag(r.country);
  const views=fmtViewers(viewersOf(r));
  const tags=tagsOf(r).slice(0,3);
  const img=imgOf(r);
  const neu=r.is_new===true||r.is_new===1||r.is_new==='true'||r.is_new==='1';
  const show=String(r.current_show||'').toLowerCase();
  const showLbl=show==='private'?'Privé':show==='group'?'Groep':'';
  return `<a class="pd-cams-card" href="${esc(url)}" target="_blank" rel="sponsored noopener" referrerpolicy="no-referrer-when-downgrade">
    <div class="pd-cams-thumb">
      ${img?`<img src="${esc(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`:''}
      <span class="pd-cams-live"><i></i>Live</span>
      ${views?`<span class="pd-cams-view"><i class="fa fa-eye"></i> ${esc(views)}</span>`:''}
    </div>
    <div class="pd-cams-body">
      <div class="pd-cams-name">${esc(name)}</div>
      <div class="pd-cams-sub">
        ${ageOk!=null?`<span>${ageOk}</span>`:''}
        ${fl?`<span title="${esc(String(r.country||'').toUpperCase())}">${fl}</span>`:''}
        ${neu?`<span class="pd-cams-badge-new">Nieuw</span>`:''}
        ${showLbl?`<span>${esc(showLbl)}</span>`:''}
      </div>
      ${tags.length?`<div class="pd-cams-tags">${tags.map(t=>`<span class="pd-cams-tag">${esc(t)}</span>`).join('')}</div>`:''}
    </div>
  </a>`;
}

function skeleton(n){
  return Array.from({length:n},()=>`<div class="pd-cams-card pd-cams-skel" aria-hidden="true"><div class="pd-cams-thumb pd-cams-sk"></div><div class="pd-cams-body"><div class="pd-cams-skln pd-cams-sk"></div><div class="pd-cams-skln sm pd-cams-sk"></div></div></div>`).join('');
}

function emptyHTML(kind){
  const map={
    pending:{t:'Live cams worden binnenkort gekoppeld',p:'Zodra de koppeling live is, zie je hier cammers die nu online zijn. Deze pagina is geen escortoverzicht.'},
    error:{t:'Live cams zijn even niet beschikbaar',p:'De live lijst kon nu niet worden opgehaald. Probeer het later opnieuw.'},
    zero:{t:'Geen live cams voor deze filters',p:'Pas je filters of zoekterm aan, of bekijk alle live cams.'}
  };
  const m=map[kind]||map.pending;
  const retry=kind==='error'?'<p class="pd-cams-actions"><button type="button" class="pd-cams-retry" data-cams-retry>Opnieuw proberen</button></p>':'';
  const reset=kind==='zero'?'<p class="pd-cams-actions"><button type="button" class="pd-cams-retry" data-cams-reset>Alle filters wissen</button></p>':'';
  return `<div class="pd-cams-empty" data-cams-empty>
    <div class="ic" aria-hidden="true"><i class="fa fa-video"></i></div>
    <h2>${m.t}</h2>
    <p>${m.p}</p>${retry}${reset}
  </div>`;
}

async function loadRooms(){
  const c=cfg();
  if(!c.proxyUrl && !c.wm){
    writeStatus({ok:false,reason:'niet-gekoppeld',source:'',count:0,error:'Geen wm-code en geen proxy-URL'});
    return {ok:false,kind:'pending',rooms:[],source:''};
  }
  const source=c.proxyUrl||(c.endpoint+(c.endpoint.includes('?')?'&':'?')+'wm='+encodeURIComponent(c.wm));
  const ctrl=typeof AbortController==='function'?new AbortController():null;
  const t=ctrl?setTimeout(()=>ctrl.abort(),12000):null;
  try{
    const res=await fetch(source,{credentials:'omit',cache:'no-store',signal:ctrl?ctrl.signal:undefined});
    if(!res.ok) throw new Error('HTTP '+res.status);
    const data=await res.json();
    const list=Array.isArray(data)?data:(Array.isArray(data.rooms)?data.rooms:Array.isArray(data.results)?data.results:null);
    if(!list) throw new Error('Ongeldig antwoord');
    const rooms=list.filter(r=>r&&typeof r==='object'&&roomUrl(r));
    writeStatus({ok:true,reason:'ok',source:c.proxyUrl?'proxy':'direct',count:rooms.length,error:''});
    return {ok:true,kind:'ok',rooms,source:c.proxyUrl?'proxy':'direct'};
  }catch(e){
    const msg=(e&&e.name==='AbortError')?'timeout':(e&&e.message)||'netwerk';
    writeStatus({ok:false,reason:'fetch',source:c.proxyUrl?'proxy':'direct',count:0,error:String(msg)});
    return {ok:false,kind:'error',rooms:[],source:c.proxyUrl?'proxy':'direct',error:msg};
  }finally{if(t)clearTimeout(t)}
}

function filterSort(rooms,f){
  let out=rooms.filter(r=>matchGender(r,f.g)&&matchQuery(r,f.q.toLowerCase())&&(!f.nl||isNlBe(r)));
  if(f.sort==='new'){
    out=out.slice().sort((a,b)=>{
      const an=a.is_new===true||a.is_new===1||a.is_new==='true'||a.is_new==='1';
      const bn=b.is_new===true||b.is_new===1||b.is_new==='true'||b.is_new==='1';
      if(an!==bn) return an?-1:1;
      return (viewersOf(b)||0)-(viewersOf(a)||0);
    });
  }else{
    out=out.slice().sort((a,b)=>(viewersOf(b)||0)-(viewersOf(a)||0));
  }
  return out;
}

function boot(){
  const root=$('.pd-cams');
  if(!root) return;
  const grid=$('#camsGrid',root);
  const more=$('#camsMore',root);
  const status=$('#camsStatus',root);
  const emptySlot=$('#camsEmpty',root);
  if(!grid||!emptySlot) return;

  let all=[];
  let state='pending';
  let shown=cfg().pageSize;
  let filters=readFilters();

  function syncControls(){
    $$('[data-cams-g]',root).forEach(b=>{
      const on=b.getAttribute('data-cams-g')===filters.g;
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
    const nl=$('[data-cams-nl]',root);
    if(nl){nl.classList.toggle('on',filters.nl);nl.setAttribute('aria-pressed',filters.nl?'true':'false');}
    $$('[data-cams-sort]',root).forEach(b=>{
      const on=b.getAttribute('data-cams-sort')===filters.sort;
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
    const q=$('[data-cams-q]',root);
    if(q&&q.value!==filters.q) q.value=filters.q;
  }

  function render(){
    syncControls();
    emptySlot.innerHTML='';
    more.hidden=true;
    if(state==='pending'||state==='loading'){
      grid.innerHTML=skeleton(8);
      grid.hidden=false;
      emptySlot.innerHTML=emptyHTML('pending');
      if(status) status.textContent='';
      return;
    }
    if(state==='error'){
      grid.innerHTML=skeleton(8);
      grid.hidden=false;
      emptySlot.innerHTML=emptyHTML('error');
      if(status) status.textContent='';
      const btn=$('[data-cams-retry]',emptySlot);
      if(btn) btn.onclick=()=>refresh(true);
      return;
    }
    const list=filterSort(all,filters);
    if(status){
      const n=list.length;
      status.textContent=n===0?'':' '+n.toLocaleString('nl-NL')+' live'+(n===1?' cam':' cams');
    }
    if(!list.length){
      grid.innerHTML='';
      grid.hidden=true;
      emptySlot.innerHTML=emptyHTML(all.length?'zero':'pending');
      const rst=$('[data-cams-reset]',emptySlot);
      if(rst) rst.onclick=()=>{filters={g:'all',nl:false,sort:'popular',q:''};shown=cfg().pageSize;writeFilters(filters,true);render();};
      return;
    }
    emptySlot.innerHTML='';
    const slice=list.slice(0,shown);
    grid.hidden=false;
    grid.innerHTML=slice.map(card).join('');
    if(list.length>slice.length){
      more.hidden=false;
      const left=list.length-slice.length;
      more.querySelector('button').textContent='Meer live cams ('+left.toLocaleString('nl-NL')+' extra)';
    }
  }

  async function refresh(manual){
    if(manual){state='loading';render();}
    const res=await loadRooms();
    all=res.rooms||[];
    state=res.ok?'ok':res.kind;
    render();
  }

  root.addEventListener('click',e=>{
    const g=e.target.closest('[data-cams-g]');
    if(g){filters.g=g.getAttribute('data-cams-g')||'all';shown=cfg().pageSize;writeFilters(filters,true);render();return;}
    const nl=e.target.closest('[data-cams-nl]');
    if(nl){filters.nl=!filters.nl;shown=cfg().pageSize;writeFilters(filters,true);render();return;}
    const s=e.target.closest('[data-cams-sort]');
    if(s){filters.sort=s.getAttribute('data-cams-sort')||'popular';shown=cfg().pageSize;writeFilters(filters,true);render();return;}
    const m=e.target.closest('[data-cams-more]');
    if(m){shown+=cfg().pageSize;render();}
  });
  const qi=$('[data-cams-q]',root);
  if(qi){
    let t=null;
    qi.addEventListener('input',()=>{
      clearTimeout(t);
      t=setTimeout(()=>{filters.q=qi.value.trim();shown=cfg().pageSize;writeFilters(filters,true);render();},200);
    });
  }
  window.addEventListener('popstate',()=>{filters=readFilters();shown=cfg().pageSize;render();});

  render();
  refresh(false);
  setInterval(()=>{
    if(document.hidden) return;
    const c=cfg();
    if(!c.proxyUrl&&!c.wm) return;
    refresh(false);
  },cfg().refreshMs);
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
