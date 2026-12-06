/* Paydates — live cams (/cams)
 *
 * Gebruikt Chaturbate Users Online v2, client-side:
 *   GET https://chaturbate.com/api/public/affiliates/onlinerooms/?wm=…&client_ip=request_ip
 * Alleen ruimtes die nu online zijn. Geen nepruimtes of verzonnen cijfers.
 *
 * Server-side (V3 / Hetzner, optioneel):
 *   Zet CAMS_CONFIG.proxyUrl of Admin → Cams op een eigen JSON-endpoint.
 *   De proxy moet client_ip van de bezoeker meesturen, zie _docs/cams-proxy.php.
 */
(function(){
'use strict';

const LS_WM='pd-cams-wm';
const LS_PROXY='pd-cams-proxy';
const LS_STATUS='pd-cams-status';
const LS_BROADCASTER='pd-cams-broadcaster';
const PAGE_SIZE_DEFAULT=40;
const DEFAULT_WM='dO72t';
const DEFAULT_TOUR='YSRU';
const DEFAULT_TRACK='paydates-cams';
const DEFAULT_CAMMER_TRACK='paydates-cammer';

window.CAMS_CONFIG=Object.assign({
  wm:DEFAULT_WM,
  tour:DEFAULT_TOUR,
  track:DEFAULT_TRACK,
  proxyUrl:'',
  broadcasterUrl:'https://chaturbate.com/in/?tour=NwNd&campaign=dO72t&track=paydates-cammer',
  endpoint:'https://chaturbate.com/api/public/affiliates/onlinerooms/',
  refreshMs:120000,
  pageSize:PAGE_SIZE_DEFAULT
},window.CAMS_CONFIG||{});

const GENDERS={
  all:{label:'Alle',keys:null},
  f:{label:'Vrouwen',keys:['f','female','woman','women']},
  m:{label:'Mannen',keys:['m','male','man','men']},
  t:{label:'Trans',keys:['t','s','trans','shemale','ts']},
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
    const b=(localStorage.getItem(LS_BROADCASTER)||'').trim();
    if(w) c.wm=w;
    if(p) c.proxyUrl=p;
    if(b) c.broadcasterUrl=b;
  }catch(e){}
  c.wm=String(c.wm||DEFAULT_WM).trim()||DEFAULT_WM;
  c.tour=String(c.tour||DEFAULT_TOUR).trim()||DEFAULT_TOUR;
  c.track=String(c.track||DEFAULT_TRACK).trim()||DEFAULT_TRACK;
  c.proxyUrl=String(c.proxyUrl||'').trim();
  c.broadcasterUrl=String(c.broadcasterUrl||'').trim();
  c.pageSize=Math.max(8,+(c.pageSize||PAGE_SIZE_DEFAULT));
  c.refreshMs=Math.max(30000,+(c.refreshMs||120000));
  return c;
}
function writeStatus(s){
  try{localStorage.setItem(LS_STATUS,JSON.stringify(Object.assign({at:Date.now()},s)))}catch(e){}
}
function entryUrl(){
  const c=cfg();
  return 'https://chaturbate.com/in/?tour='+encodeURIComponent(c.tour)+'&campaign='+encodeURIComponent(c.wm)+'&track='+encodeURIComponent(c.track);
}
function ctaHTML(){
  return `<a class="pd-cams-cta" href="${esc(entryUrl())}" target="_blank" rel="sponsored noopener">Bekijk live cams</a>`;
}
function broadcasterUrl(){
  const c=cfg();
  if(c.broadcasterUrl) return c.broadcasterUrl;
  const wm=c.wm||DEFAULT_WM;
  return 'https://chaturbate.com/in/?tour=NwNd&campaign='+encodeURIComponent(wm)+'&track='+encodeURIComponent(DEFAULT_CAMMER_TRACK);
}
function affiliateUrl(raw){
  const c=cfg();
  let url=String(raw||'').trim();
  if(!url) return entryUrl();
  try{
    const u=new URL(url, 'https://chaturbate.com/');
    if(!u.searchParams.get('campaign') && !u.searchParams.get('wm')) u.searchParams.set('campaign', c.wm);
    if(!u.searchParams.get('track')) u.searchParams.set('track', c.track);
    return u.toString();
  }catch(e){return url;}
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
function genderOf(r){return String(r.gender||'').trim().toLowerCase();}
function tagsOf(r){
  const t=r.tags;
  if(Array.isArray(t)) return t.map(x=>String(x||'').trim()).filter(Boolean);
  if(typeof t==='string') return t.split(/[,|]/).map(x=>x.trim()).filter(Boolean);
  return [];
}
function nameOf(r){
  let n=String(r.display_name||r.displayed_username||'').trim();
  n=n.replace(/https?:\/\/\S+/gi,'').replace(/www\.\S+/gi,'').replace(/\s*[|·•]+\s*$/,'').replace(/\s+/g,' ').trim();
  if(!n || n.length<2) n=String(r.username||'').trim();
  return n;
}
function imgOf(r){return String(r.image_url_360x270||r.image_url||r.img||'').trim();}
function viewersOf(r){
  const n=Number(r.num_users);
  return Number.isFinite(n)&&n>=0?n:null;
}
function fmtViewers(n){
  if(n==null) return '';
  return n.toLocaleString('nl-NL')+' kijker'+(n===1?'':'s');
}
function subjectOf(r){
  let s=String(r.room_subject||'');
  s=s.replace(/<[^>]*>/g,' ');
  s=s.replace(/&[a-zA-Z0-9#]+;/g,' ');
  return s.replace(/\s+/g,' ').trim();
}
function roomLink(r){
  return affiliateUrl(r.chat_room_url_revshare||r.chat_room_url||'');
}
function tagWord(q){
  const t=String(q||'').trim();
  if(/^[a-z0-9][a-z0-9_-]{1,49}$/i.test(t) && !/\s/.test(t)) return t.toLowerCase();
  return '';
}
function matchGender(r,g){
  const keys=GENDERS[g]&&GENDERS[g].keys;
  if(!keys) return true;
  return keys.includes(genderOf(r));
}
function matchQuery(r,q){
  if(!q) return true;
  const hay=(nameOf(r)+' '+String(r.username||'')+' '+tagsOf(r).join(' ')+' '+subjectOf(r)).toLowerCase();
  return hay.includes(q);
}

function readFilters(){
  const p=new URLSearchParams(location.search);
  let g=p.get('g')||'all';
  if(g==='s') g='t';
  return{
    g:GENDERS[g]?g:'all',
    nl:p.get('nl')==='1',
    sort:p.get('sort')==='new'?'new':'popular',
    q:(p.get('q')||'').trim()
  };
}
function writeFilters(f){
  const p=new URLSearchParams(location.search);
  if(f.g&&f.g!=='all') p.set('g',f.g); else p.delete('g');
  if(f.nl) p.set('nl','1'); else p.delete('nl');
  if(f.sort==='new') p.set('sort','new'); else p.delete('sort');
  if(f.q) p.set('q',f.q); else p.delete('q');
  const q=p.toString();
  const url=location.pathname+(q?'?'+q:'')+(location.hash||'');
  history.replaceState(null,'',url);
}

function feedUrl(filters, offset){
  const c=cfg();
  if(c.proxyUrl){
    const u=new URL(c.proxyUrl, location.href);
    u.searchParams.set('offset', String(offset||0));
    u.searchParams.set('limit', String(c.pageSize));
    if(filters.g&&filters.g!=='all') u.searchParams.set('gender', filters.g);
    if(filters.nl) u.searchParams.set('region', 'europe_russia');
    const tag=tagWord(filters.q);
    if(tag) u.searchParams.set('tag', tag);
    return u.toString();
  }
  const u=new URL(c.endpoint);
  u.searchParams.set('wm', c.wm);
  u.searchParams.set('client_ip', 'request_ip');
  u.searchParams.set('format', 'json');
  u.searchParams.set('limit', String(c.pageSize));
  u.searchParams.set('offset', String(offset||0));
  if(filters.g&&filters.g!=='all') u.searchParams.append('gender', filters.g);
  if(filters.nl) u.searchParams.append('region', 'europe_russia');
  const tag=tagWord(filters.q);
  if(tag) u.searchParams.append('tag', tag);
  return u.toString();
}

function card(r){
  const name=nameOf(r)||'Cam';
  const url=roomLink(r);
  if(!url) return '';
  const age=Number(r.age);
  const ageOk=Number.isFinite(age)&&age>=18&&age<80?age:null;
  const fl=flag(r.country);
  const views=fmtViewers(viewersOf(r));
  const tags=tagsOf(r).slice(0,3);
  const img=imgOf(r);
  const neu=r.is_new===true||r.is_new===1||r.is_new==='true'||r.is_new==='1';
  const hd=r.is_hd===true||r.is_hd===1||r.is_hd==='true'||r.is_hd==='1';
  const show=String(r.current_show||'').toLowerCase();
  const showLbl=show==='private'?'Privé':show==='group'?'Groep':'';
  return `<a class="pd-cams-card" href="${esc(url)}" target="_blank" rel="sponsored noopener">
    <div class="pd-cams-thumb">
      ${img?`<img src="${esc(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`:''}
      <span class="pd-cams-live"><i></i>Live</span>
      <span class="pd-cams-badges">${hd?`<span class="pd-cams-badge-hd">HD</span>`:''}${neu?`<span class="pd-cams-badge-new">Nieuw</span>`:''}${showLbl?`<span class="pd-cams-badge-show">${esc(showLbl)}</span>`:''}</span>
      ${views?`<span class="pd-cams-view"><i class="fa fa-eye"></i> ${esc(views)}</span>`:''}
    </div>
    <div class="pd-cams-body">
      <div class="pd-cams-name" title="${esc(name)}">${esc(name)}</div>
      <div class="pd-cams-sub">
        ${ageOk!=null?`<span>${ageOk}</span>`:''}
        ${fl?`<span title="${esc(String(r.country||'').toUpperCase())}">${fl}</span>`:''}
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
    pending:{t:'Live cams worden geladen',p:'Even geduld, we halen de cammers op die nu online zijn.'},
    error:{t:'Live cams zijn even niet beschikbaar',p:'De live lijst kon nu niet worden opgehaald. Je kunt wel direct naar de cams gaan, of het later opnieuw proberen.'},
    zero:{t:'Geen live cams voor deze filters',p:'Pas je filters of zoekterm aan, of bekijk alle live cams.'},
    zeroNl:{t:'Nu geen Nederlandstalige cams live',p:'Er zijn op dit moment geen cammers met Nederlands of Vlaams, en geen uit Nederland of België. Zet het filter uit om alle live cams te zien, of kijk later nog eens.'}
  };
  const m=map[kind]||map.pending;
  const retry=kind==='error'?'<button type="button" class="pd-cams-retry" data-cams-retry>Opnieuw proberen</button>':'';
  const reset=(kind==='zero'||kind==='zeroNl')?'<button type="button" class="pd-cams-retry" data-cams-reset>Alle filters wissen</button>':'';
  const cta=(kind==='error'||kind==='zero'||kind==='zeroNl'||kind==='pending')?ctaHTML():'';
  return `<div class="pd-cams-empty" data-cams-empty>
    <div class="ic" aria-hidden="true"><i class="fa fa-video"></i></div>
    <h2>${m.t}</h2>
    <p>${m.p}</p>
    <p class="pd-cams-actions">${cta}${retry}${reset}</p>
  </div>`;
}

function filterSort(rooms,f){
  let out=rooms.filter(r=>{
    const show=String(r.current_show||'').toLowerCase();
    if(show==='away') return false;
    if(!matchGender(r,f.g)) return false;
    if(f.nl&&!isNlBe(r)) return false;
    if(!matchQuery(r,f.q.toLowerCase())) return false;
    return true;
  });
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


function compactCard(r){
  const name=nameOf(r)||'Cam';
  const url=roomLink(r);
  if(!url) return '';
  const fl=flag(r.country);
  const views=fmtViewers(viewersOf(r));
  const img=imgOf(r);
  const age=Number(r.age);
  const ageOk=Number.isFinite(age)&&age>=18&&age<80?age:null;
  return `<a class="pd-cams-card pd-cams-nl-card" href="${esc(url)}" target="_blank" rel="sponsored noopener">
    <div class="pd-cams-thumb">
      ${img?`<img src="${esc(img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`:''}
      <span class="pd-cams-live"><i></i>Live</span>
      ${views?`<span class="pd-cams-view"><i class="fa fa-eye"></i> ${esc(views)}</span>`:''}
    </div>
    <div class="pd-cams-body">
      <div class="pd-cams-name" title="${esc(name)}">${esc(name)}</div>
      <div class="pd-cams-sub">${ageOk!=null?`<span>${ageOk}</span>`:''}${fl?`<span title="${esc(String(r.country||'').toUpperCase())}">${fl}</span>`:''}</div>
    </div>
  </a>`;
}

function regionUrl(offset, limit){
  const c=cfg();
  const lim=Math.max(1, Math.min(500, limit||500));
  if(c.proxyUrl){
    const u=new URL(c.proxyUrl, location.href);
    u.searchParams.set('offset', String(offset||0));
    u.searchParams.set('limit', String(lim));
    u.searchParams.set('region', 'europe_russia');
    return u.toString();
  }
  const u=new URL(c.endpoint);
  u.searchParams.set('wm', c.wm);
  u.searchParams.set('client_ip', 'request_ip');
  u.searchParams.set('format', 'json');
  u.searchParams.set('limit', String(lim));
  u.searchParams.set('offset', String(offset||0));
  u.searchParams.append('region', 'europe_russia');
  return u.toString();
}

async function fetchJson(url){
  const ctrl=typeof AbortController==='function'?new AbortController():null;
  const t=ctrl?setTimeout(()=>ctrl.abort(),15000):null;
  try{
    const res=await fetch(url,{credentials:'omit',cache:'no-store',signal:ctrl?ctrl.signal:undefined});
    if(!res.ok) throw new Error('HTTP '+res.status);
    return await res.json();
  }finally{if(t)clearTimeout(t)}
}

function renderNlRow(slot, rooms){
  if(!slot) return;
  if(!rooms.length){slot.hidden=true;slot.innerHTML='';return;}
  const n=rooms.length;
  slot.hidden=false;
  slot.innerHTML=`<div class="pd-cams-nl-h"><h2>Nu live uit NL/BE</h2><span class="pd-cams-nl-count">${n.toLocaleString('nl-NL')} live cam${n===1?'':'s'}</span></div>
    <div class="pd-cams-nl-scroller"><div class="pd-cams-nl-row">${rooms.map(compactCard).join('')}</div></div>`;
}

function collectNl(raw){
  const seen=new Set();
  let nlPool=[];
  let nlReady=false;
  let nlError=false;
  let nlPromise=null;

  async function ensureNl(force){
    if(nlPromise && !force) return nlPromise;
    if(nlReady && !force) return nlPool;
    const run=async()=>{
      try{
        const rooms=await fetchNlPool();
        nlPool=rooms;
        nlReady=true;
        nlError=false;
        renderNlRow(nlSlot, nlPool);
        return nlPool;
      }catch(e){
        nlError=true;
        if(!nlReady) renderNlRow(nlSlot, []);
        throw e;
      }finally{nlPromise=null;}
    };
    nlPromise=run();
    return nlPromise;
  }
  const uniq=[];
  (raw||[]).forEach(r=>{
    if(!r||typeof r!=='object') return;
    if(!isNlBe(r)) return;
    if(String(r.current_show||'').toLowerCase()==='away') return;
    if(!roomLink(r)) return;
    const id=String(r.username||r.slug||'');
    if(!id||seen.has(id)) return;
    seen.add(id);
    uniq.push(r);
  });
  uniq.sort((a,b)=>(viewersOf(b)||0)-(viewersOf(a)||0));
  return uniq;
}

async function fetchNlPool(){
  let raw=[], off=0, pages=0, total=null;
  const limit=500;
  while(pages<2){
    const data=await fetchJson(regionUrl(off, limit));
    const list=Array.isArray(data)?data:(Array.isArray(data.results)?data.results:Array.isArray(data.rooms)?data.rooms:null);
    if(!list) break;
    if(typeof data.count==='number') total=data.count;
    raw=raw.concat(list);
    pages++;
    off+=list.length;
    if(!list.length || list.length<limit || (total!=null && off>=total)) break;
  }
  return collectNl(raw);
}


function boot(){
  const root=$('.pd-cams');
  if(!root) return;
  const grid=$('#camsGrid',root);
  const more=$('#camsMore',root);
  const status=$('#camsStatus',root);
  const emptySlot=$('#camsEmpty',root);
  const nlSlot=$('#camsNl',root);
  const join=$('[data-cams-join]',root);
  if(join) join.href=broadcasterUrl();
  if(!grid||!emptySlot) return;

  let items=[];
  let offset=0;
  let apiCount=null;
  let exhausted=false;
  let loading=false;
  let state='pending';
  let filters=readFilters();
  const seen=new Set();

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
    const list=filterSort(items,filters);
    if(state==='pending'||(state==='loading'&&!items.length)){
      grid.hidden=false;
      grid.innerHTML=skeleton(8);
      emptySlot.innerHTML=emptyHTML('pending');
      if(status) status.textContent='';
      more.hidden=true;
      return;
    }
    if(state==='error'&&!items.length){
      grid.innerHTML=skeleton(8);
      grid.hidden=false;
      emptySlot.innerHTML=emptyHTML('error');
      if(status) status.textContent='';
      more.hidden=true;
      const btn=$('[data-cams-retry]',emptySlot);
      if(btn) btn.onclick=()=>refresh(true);
      return;
    }
    if(status){
      const n=list.length;
      let t=n===0?'':(n.toLocaleString('nl-NL')+' live'+(n===1?' cam':' cams'));
      if(n && filters.nl){
        const pool=nlPool.length;
        if((filters.g!=='all'||filters.q) && pool>n) t=n.toLocaleString('nl-NL')+' van '+pool.toLocaleString('nl-NL')+' cams uit NL/BE';
        else t=n.toLocaleString('nl-NL')+' live cam'+(n===1?'':'s')+' uit NL/BE';
      }else if(n && apiCount && !filters.q && apiCount>n) t=n.toLocaleString('nl-NL')+' van '+apiCount.toLocaleString('nl-NL')+' live cams';
      status.textContent=t;
    }
    if(!list.length){
      grid.innerHTML='';
      grid.hidden=true;
      emptySlot.innerHTML=emptyHTML(filters.nl?'zeroNl':'zero');
      const rst=$('[data-cams-reset]',emptySlot);
      if(rst) rst.onclick=()=>{filters={g:'all',nl:false,sort:'popular',q:''};writeFilters(filters);refresh(true);};
      more.hidden=true;
      return;
    }
    emptySlot.innerHTML='';
    grid.hidden=false;
    grid.innerHTML=list.map(card).join('');
    more.hidden=!!exhausted;
    if(!more.hidden){
      const left=apiCount!=null?Math.max(0,apiCount-offset):null;
      more.querySelector('button').textContent=left?('Meer live cams ('+left.toLocaleString('nl-NL')+' extra)'):'Meer live cams';
    }
  }

  async function fetchPage(){
    if(loading||exhausted) return {ok:true,added:0};
    loading=true;
    const url=feedUrl(filters,offset);
    const ctrl=typeof AbortController==='function'?new AbortController():null;
    const t=ctrl?setTimeout(()=>ctrl.abort(),15000):null;
    try{
      const res=await fetch(url,{credentials:'omit',cache:'no-store',signal:ctrl?ctrl.signal:undefined});
      if(!res.ok) throw new Error('HTTP '+res.status);
      const data=await res.json();
      const list=Array.isArray(data)?data:(Array.isArray(data.results)?data.results:Array.isArray(data.rooms)?data.rooms:null);
      if(!list) throw new Error('Ongeldig antwoord');
      if(typeof data.count==='number') apiCount=data.count;
      let added=0;
      list.forEach(r=>{
        if(!r||typeof r!=='object') return;
        const id=String(r.username||r.slug||roomLink(r));
        if(!id||seen.has(id)) return;
        if(!roomLink(r)) return;
        seen.add(id);
        items.push(r);
        added++;
      });
      offset+=list.length;
      if(!list.length || (apiCount!=null && offset>=apiCount) || list.length<cfg().pageSize) exhausted=true;
      writeStatus({ok:true,reason:'ok',source:cfg().proxyUrl?'proxy':'v2',count:apiCount!=null?apiCount:items.length,error:''});
      return {ok:true,added};
    }catch(e){
      const msg=(e&&e.name==='AbortError')?'timeout':(e&&e.message)||'netwerk';
      writeStatus({ok:false,reason:'fetch',source:cfg().proxyUrl?'proxy':'v2',count:0,error:String(msg)});
      return {ok:false,error:msg,added:0};
    }finally{
      if(t)clearTimeout(t);
      loading=false;
    }
  }

  async function refresh(manual){
    if(filters.nl){
      const wait=!nlReady;
      if(wait){items=[];offset=0;apiCount=null;exhausted=true;seen.clear();state='pending';render();}
      try{await ensureNl(false);}
      catch(e){
        if(!nlReady){state='error';items=[];render();return;}
      }
      items=nlPool.slice();
      apiCount=nlPool.length;
      offset=items.length;
      exhausted=true;
      seen.clear();
      items.forEach(r=>{const id=String(r.username||r.slug||'');if(id) seen.add(id);});
      state='ok';
      render();
      return;
    }
    items=[]; offset=0; apiCount=null; exhausted=false; seen.clear();
    state=manual||!items.length?'pending':'loading';
    render();
    const first=await fetchPage();
    if(!first.ok){state='error';render();return;}
    state='ok';
    render();
  }

  async function loadMore(){
    if(loading||exhausted) return;
    const btn=more.querySelector('button');
    if(btn){btn.disabled=true;btn.textContent='Laden…';}
    const res=await fetchPage();
    if(btn) btn.disabled=false;
    if(!res.ok && !items.length) state='error';
    render();
  }

  root.addEventListener('click',e=>{
    const g=e.target.closest('[data-cams-g]');
    if(g){filters.g=g.getAttribute('data-cams-g')||'all';if(filters.g==='s')filters.g='t';writeFilters(filters);refresh(true);return;}
    const nl=e.target.closest('[data-cams-nl]');
    if(nl){filters.nl=!filters.nl;writeFilters(filters);refresh(true);return;}
    const s=e.target.closest('[data-cams-sort]');
    if(s){filters.sort=s.getAttribute('data-cams-sort')||'popular';writeFilters(filters);render();return;}
    const m=e.target.closest('[data-cams-more]');
    if(m){loadMore();}
  });
  const qi=$('[data-cams-q]',root);
  if(qi){
    let t=null;
    qi.addEventListener('input',()=>{
      clearTimeout(t);
      t=setTimeout(()=>{filters.q=qi.value.trim();writeFilters(filters);refresh(true);},350);
    });
  }
  window.addEventListener('popstate',()=>{filters=readFilters();refresh(true);});

  render();
  refresh(false);
  if(!filters.nl) ensureNl(false).catch(()=>{});
  setInterval(()=>{
    if(document.hidden) return;
    if(filters.nl){ ensureNl(true).then(()=>refresh(false)).catch(()=>refresh(false)); }
    else { refresh(false); ensureNl(true).catch(()=>{}); }
  },cfg().refreshMs);
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
