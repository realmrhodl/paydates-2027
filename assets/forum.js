/* Paydates forum — publieke weergave. Leest en schrijft via PDXForum (forum-store.js). */
(function(){
'use strict';
const P=window.PDX,FX=window.PDXForum;if(!P||!FX||window.PDX_PAGE!=='forum')return;
const root=document.getElementById('pdxRoot');const esc=P.esc;
const Q=new URLSearchParams(location.search);const qs=k=>Q.get(k)||'';
const PER_T=20,PER_P=15;
const ld=document.title;
const here=()=>location.pathname.split('/').pop()+location.search;
const loginUrl=()=>'login.html?next='+encodeURIComponent(here());
const regUrl=()=>'register.html?next='+encodeURIComponent(here());
const url=o=>{const u=new URLSearchParams();Object.keys(o).forEach(k=>{if(o[k]!==''&&o[k]!=null&&o[k]!==false)u.set(k,o[k]);});const s=u.toString();return 'forum.html'+(s?'?'+s:'');};
const ago=s=>P.fmtDT(s);
function body(t,opt){return window.PDXUbb?PDXUbb.parse(t,opt||{}):esc(t).replace(/\n/g,'<br>');}
function pips(r){const n=r&&r.pips||0;return '<span class="fr-pips" style="color:'+(r&&r.color||'#7351c0')+'">'+[1,2,3,4,5,6].map(i=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')+'</span>';}
function roleBadges(d,au){let h='';if(au&&au.role==='admin')h+=badge('pd','Team','fa-shield-halved');else if(au&&au.role==='moderator')h+=badge('warn','Moderator','fa-shield-halved');if(FX.isVerified(au))h+=badge('ok','Geverifieerd','fa-circle-check');return h;}
function bindEd(id,opt){const box=document.querySelector('[data-ed="'+id+'"]');if(!box||!window.PDXUbb)return;PDXUbb.bind(box,opt||{});const ta=document.getElementById(id),out=document.getElementById(id+'C');if(ta&&out)counter(ta,out,FX.LIM.body[1]);}
function pager(n,per,page,mk){const pages=Math.ceil(n/per);if(pages<=1)return '';return '<nav class="fr-pager" aria-label="Paginering"><a class="pdx-btn sm'+(page<=1?' dis':'')+'" '+(page>1?'href="'+mk(page-1)+'"':'aria-disabled="true"')+'>Vorige</a><span>Pagina '+page+' van '+pages+'</span><a class="pdx-btn sm'+(page>=pages?' dis':'')+'" '+(page<pages?'href="'+mk(page+1)+'"':'aria-disabled="true"')+'>Volgende</a></nav>';}
const badge=(c,t,i)=>'<span class="pdx-badge '+c+'">'+(i?'<i class="fa '+i+'"></i>':'')+t+'</span>';
function crumbs(list){return '<nav class="fr-crumbs" aria-label="Kruimelpad"><a href="forum.html">Forum</a>'+list.map(c=>' <i class="fa fa-angle-right"></i> '+(c[1]?'<a href="'+c[1]+'">'+esc(c[0])+'</a>':'<span>'+esc(c[0])+'</span>')).join('')+'</nav>';}
function head(title,sub,extra,cr){return (cr||'')+'<div class="fr-head"><div><h1 class="pdx-h1">'+title+'</h1>'+(sub?'<p class="pdx-sub">'+sub+'</p>':'')+'</div><div class="fr-head-a">'+(extra||'')+'</div></div>';}
function topbar(u){return '<a class="pdx-btn" href="forum-huisregels.html"><i class="fa fa-scale-balanced"></i> Huisregels</a>'+(u?'<a class="pdx-btn" href="forum.html?mijn=1"><i class="fa fa-user"></i> Mijn forum</a>':'')+(u&&FX.isTeam(u)?'<a class="pdx-btn" href="admin/forum.html"><i class="fa fa-shield-halved"></i> Moderatie</a>':'');}
function guestCta(){return '<div class="pdx-card pdx-card-b fr-cta"><div><b>Lezen kan zonder account</b><p class="pdx-small pdx-muted">Om een topic te starten, te reageren of te melden log je in of maak je een gratis account. Een echte naam is niet nodig: je kiest een forumnaam.</p></div><div class="pdx-row"><a class="pdx-btn pd" href="'+loginUrl()+'">Inloggen</a><a class="pdx-btn" href="'+regUrl()+'">Account maken</a></div></div>';}
function banNote(d,u){if(!u)return '';const s=FX.activeSanction(d,u.id);return s?'<div class="fr-alert bad"><i class="fa fa-ban"></i><div><b>Je bent van het forum geschorst'+(s.until?' tot '+P.fmtD(s.until):'')+'.</b><br>Reden: '+esc(s.reason)+'. Lezen blijft mogelijk. Lees de <a href="forum-huisregels.html">huisregels</a>.</div></div>':'';}
function empty(ic,t,p,btn){return '<div class="pd-empty"><span class="ic"><i class="fa '+ic+'"></i></span><b>'+t+'</b><p>'+p+'</p>'+(btn||'')+'</div>';}
function setTitle(t){document.title=(t?t+' | ':'')+'Forum | Paydates.nl';}
function setDesc(t){const m=document.querySelector('meta[name="description"]');if(m)m.setAttribute('content',t);}
function modal(inner,wide){const m=document.createElement('div');m.className='pdx-modal';m.innerHTML='<div role="dialog" aria-modal="true" style="max-width:'+(wide||480)+'px">'+inner+'</div>';document.body.appendChild(m);const close=()=>m.remove();m.onclick=e=>{if(e.target===m)close();};m.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);return {m,close};}
function mh(t){return '<div class="pdx-card-h" style="border-radius:.6rem .6rem 0 0"><span>'+t+'</span><button type="button" class="pdx-btn sm" data-x aria-label="Sluiten">✕</button></div>';}

/* ---------- gedeelde stukken ---------- */
function handleField(u,id){if(FX.isTeam(u)||u.forumHandle)return '';return '<div><label class="pdx-lbl" for="'+id+'">Forumnaam *</label><input class="pdx-in" id="'+id+'" maxlength="20" autocomplete="off" placeholder="Bijvoorbeeld donkerblauw23"><p class="pdx-xs pdx-muted" style="margin-top:4px">Wordt getoond bij je berichten, in plaats van je naam of e-mailadres. 3 tot 20 tekens: letters, cijfers, punt, streepje of underscore.</p></div>';}
function rulesNote(){return '<p class="fr-note"><i class="fa fa-circle-info" aria-hidden="true"></i><span>Door mee te doen ga je akkoord met de <a href="forum-huisregels.html">huisregels</a>. Iets gezien dat niet klopt? Gebruik de knop Melden bij een bericht.</span></p>';}
function ensureHandle(u,id){if(FX.isTeam(u)||u.forumHandle)return '';const el=document.getElementById(id);const r=FX.setHandle(el?el.value:'');return r.ok?'':r.err;}
function counter(ta,out,max){const f=()=>{out.textContent=ta.value.length+' / '+max;out.classList.toggle('over',ta.value.length>max);};ta.addEventListener('input',f);f();}

/* ---------- index ---------- */
function viewIndex(){const d=FX.F();const u=FX.me();const cats=d.forum.cats.filter(c=>c.active).sort((a,b)=>a.order-b.order);
  setTitle('');setDesc('Het Paydates-forum: stel vragen over adverteren en credits, deel tips en lees mededelingen van het team. Lezen kan zonder account.');
  root.innerHTML=head('Forum','Praat mee over adverteren, credits, veiligheid en Paydates zelf.',topbar(u))+
   banNote(d,u)+(u?'':guestCta())+
   '<form class="fr-search" action="forum.html" role="search"><div class="pdx-pa-q"><i class="fa fa-magnifying-glass"></i><input class="pdx-in" type="search" name="zoek" value="" placeholder="Zoek in alle topics" aria-label="Zoek in het forum"></div><button class="pdx-btn pd">Zoeken</button></form>'+
   '<div class="pdx-card fr-cats">'+cats.map(c=>{const s=FX.catStats(d,c);const l=s.last;return '<a class="fr-cat" href="'+url({c:c.slug})+'"><span class="fr-ic"><i class="fa '+esc(c.icon||'fa-comments')+'"></i></span><span class="fr-cat-m"><b>'+esc(c.name)+(c.adminOnly?' '+badge('pd','Alleen team','fa-lock'):'')+'</b><span class="pdx-small pdx-muted">'+esc(c.desc)+'</span></span><span class="fr-cat-n"><span><b>'+s.topics.toLocaleString('nl-NL')+'</b> '+(s.topics===1?'topic':'topics')+'</span><span><b>'+s.posts.toLocaleString('nl-NL')+'</b> '+(s.posts===1?'bericht':'berichten')+'</span></span><span class="fr-cat-l">'+(l&&l.topic?'<span class="fr-t">'+esc(l.topic.title)+'</span><span class="pdx-xs pdx-muted">'+esc(FX.handleOf(d,l.post.author))+' · '+ago(l.post.created)+'</span>':'<span class="pdx-xs pdx-muted">Nog geen topics</span>')+'</span></a>';}).join('')+(cats.length?'':empty('fa-comments','Het forum is nog niet ingericht','Er zijn nog geen categorieën.'))+'</div>'+
   rulesNote();
}

/* ---------- topiclijst (categorie / zoeken / mijn) ---------- */
function rowsHtml(d,rows){return '<div class="fr-list" role="list">'+rows.map(t=>{const c=d.forum.cats.find(x=>x.id===t.cat);const lp=t.lastPost;return '<div class="fr-row" role="listitem"><div class="fr-r-m"><a class="fr-r-t" href="'+url({t:t.id})+'">'+esc(t.title)+'</a><div class="fr-r-b">'+(t.pinned?badge('pd','Vastgezet','fa-thumbtack'):'')+(t.locked?badge('','Gesloten','fa-lock'):'')+'<span class="pdx-xs pdx-muted">door '+esc(FX.handleOf(d,t.author))+' · '+ago(t.created)+(c&&!qs('c')?' · <a href="'+url({c:c.slug})+'">'+esc(c.name)+'</a>':'')+'</span></div></div><div class="fr-r-n"><b>'+t.replies.toLocaleString('nl-NL')+'</b><span>'+(t.replies===1?'reactie':'reacties')+'</span></div><div class="fr-r-l"><span class="pdx-xs">'+(lp?esc(FX.handleOf(d,lp.author)):'—')+'</span><span class="pdx-xs pdx-muted">'+ago(t.lastAt)+'</span></div></div>';}).join('')+'</div>';}
function viewCat(){const d=FX.F();const u=FX.me();const cat=d.forum.cats.find(c=>c.slug===qs('c')&&c.active);
  if(!cat){setTitle('Niet gevonden');root.innerHTML=head('Categorie niet gevonden','',topbar(u),crumbs([]))+'<div class="pdx-card">'+empty('fa-folder-open','Deze categorie bestaat niet','Ga terug naar het overzicht.','<a class="pdx-btn pd" href="forum.html">Naar het forum</a>')+'</div>';return;}
  if(qs('nieuw'))return viewNew(d,u,cat);
  const sort=['activiteit','nieuwste','reacties'].includes(qs('s'))?qs('s'):'activiteit';const q=qs('q').trim();const page=Math.max(1,+qs('p')||1);
  const rows=FX.listTopics({cat:cat.id,sort,q});const slice=rows.slice((page-1)*PER_T,page*PER_T);
  setTitle(cat.name);setDesc(cat.desc);
  const cp=FX.canPost(d,u,cat);
  const act=cat.adminOnly&&!FX.isTeam(u)?'<span class="pdx-xs pdx-muted">Alleen het team plaatst hier</span>':u?(cp.ok||cp.why==='handle'?'<a class="pdx-btn pd" href="'+url({c:cat.slug,nieuw:1})+'"><i class="fa fa-plus"></i> Nieuw topic</a>':'<span class="pdx-xs pdx-muted">'+esc(cp.msg||'')+'</span>'):'<a class="pdx-btn pd" href="'+loginUrl()+'">Inloggen om te posten</a>';
  root.innerHTML=head(esc(cat.name),esc(cat.desc),act,crumbs([[cat.name]]))+banNote(d,u)+(u?'':guestCta())+
   '<div class="pdx-card"><form class="fr-tool" action="forum.html" role="search"><input type="hidden" name="c" value="'+esc(cat.slug)+'"><div class="pdx-pa-q"><i class="fa fa-magnifying-glass"></i><input class="pdx-in" type="search" name="q" value="'+esc(q)+'" placeholder="Zoek in '+esc(cat.name)+'" aria-label="Zoek in deze categorie"></div><label class="fr-sort"><span class="pdx-xs pdx-muted">Sorteren</span><select class="pdx-in" name="s" aria-label="Sorteren">'+[['activiteit','Laatste activiteit'],['nieuwste','Nieuwste eerst'],['reacties','Meeste reacties']].map(o=>'<option value="'+o[0]+'"'+(o[0]===sort?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label><noscript><button class="pdx-btn">Toepassen</button></noscript></form>'+
   (slice.length?'<div class="fr-list-h"><span>Topic</span><span>Reacties</span><span>Laatste bericht</span></div>'+rowsHtml(d,slice)+pager(rows.length,PER_T,page,p=>url({c:cat.slug,q,s:sort==='activiteit'?'':sort,p:p>1?p:''})):
    q?empty('fa-magnifying-glass','Geen topics gevonden','Er is niets gevonden voor “'+esc(q)+'”. Probeer een andere zoekterm.','<a class="pdx-btn" href="'+url({c:cat.slug})+'">Zoekopdracht wissen</a>'):
    empty('fa-comments','Nog geen topics in deze categorie',cat.adminOnly?'Mededelingen van het Paydates-team verschijnen hier.':'Wees de eerste die een topic start.',cat.adminOnly?'':(u&&(cp.ok||cp.why==='handle')?'<a class="pdx-btn pd" href="'+url({c:cat.slug,nieuw:1})+'">Eerste topic starten</a>':!u?'<a class="pdx-btn pd" href="'+loginUrl()+'">Inloggen om te posten</a>':'')))+'</div>'+rulesNote();
  autoSort();
}
function autoSort(){const sel=root.querySelector('.fr-sort select');if(sel)sel.onchange=()=>sel.form.submit();}
function viewSearch(){const d=FX.F();const u=FX.me();const q=qs('zoek').trim();const page=Math.max(1,+qs('p')||1);const rows=q?FX.listTopics({q,sort:'activiteit',noPin:true}):[];const slice=rows.slice((page-1)*PER_T,page*PER_T);
  setTitle('Zoeken');
  root.innerHTML=head('Zoeken in het forum','',topbar(u),crumbs([['Zoeken']]))+'<div class="pdx-card"><form class="fr-tool" action="forum.html" role="search"><div class="pdx-pa-q"><i class="fa fa-magnifying-glass"></i><input class="pdx-in" type="search" name="zoek" value="'+esc(q)+'" placeholder="Zoek in alle topics" aria-label="Zoek in het forum"></div><button class="pdx-btn pd">Zoeken</button></form>'+
   (slice.length?'<div class="fr-list-h"><span>'+rows.length+' '+(rows.length===1?'resultaat':'resultaten')+'</span><span>Reacties</span><span>Laatste bericht</span></div>'+rowsHtml(d,slice)+pager(rows.length,PER_T,page,p=>url({zoek:q,p:p>1?p:''})):
   empty('fa-magnifying-glass',q?'Geen topics gevonden':'Typ een zoekterm',q?'Er is niets gevonden voor “'+esc(q)+'”.':'Zoek op een woord uit een titel of bericht.'))+'</div>'+rulesNote();}

/* ---------- nieuw topic ---------- */
function viewNew(d,u,cat){setTitle('Nieuw topic in '+cat.name);
  const cr=crumbs([[cat.name,url({c:cat.slug})],['Nieuw topic']]);
  if(!u){root.innerHTML=head('Nieuw topic','',topbar(u),cr)+guestCta();return;}
  const cp=FX.canPost(d,u,cat);
  if(!cp.ok&&cp.why!=='handle'){root.innerHTML=head('Nieuw topic','',topbar(u),cr)+'<div class="fr-alert bad"><i class="fa fa-ban"></i><div>'+esc(cp.msg||'Je kunt nu niet posten.')+'</div></div>';return;}
  root.innerHTML=head('Nieuw topic in '+esc(cat.name),'Lees eerst even de <a href="forum-huisregels.html">huisregels</a>: geen prijzen, seksuele diensten, persoonsgegevens of reviews over personen.',topbar(u),cr)+
  '<form class="pdx-card pdx-card-b pdx-f fr-form" id="nF" novalidate>'+handleField(u,'nH')+'<div><label class="pdx-lbl" for="nT">Titel *</label><input class="pdx-in" id="nT" maxlength="'+FX.LIM.title[1]+'" placeholder="Waar gaat je topic over?"></div><div><label class="pdx-lbl" for="nB">Bericht *</label>'+PDXUbb.editorHtml('nB',8,'Beschrijf je vraag of onderwerp. Je kunt de tekst opmaken met de knoppen of met UBB-codes.')+'</div><div class="kyc-err" id="nE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><a class="pdx-btn" href="'+url({c:cat.slug})+'">Annuleren</a><button class="pdx-btn pd" id="nS">Topic plaatsen</button></div></form>'+rulesNote();
  bindEd('nB');
  document.getElementById('nF').onsubmit=e=>{e.preventDefault();const E=document.getElementById('nE');E.textContent='';const he=ensureHandle(u,'nH');if(he){E.textContent=he;return;}
    const r=FX.createTopic({cat:cat.slug,title:document.getElementById('nT').value,body:document.getElementById('nB').value});if(!r.ok){E.textContent=r.err||'Plaatsen is niet gelukt.';return;}location.href=url({t:r.topic.id});};
}

/* ---------- topic ---------- */
function viewTopic(){const d=FX.F();const u=FX.me();const t=d.forum.topics.find(x=>x.id===qs('t')&&!x.hidden);
  if(!t){setTitle('Niet gevonden');root.innerHTML=head('Topic niet gevonden','',topbar(u),crumbs([]))+'<div class="pdx-card">'+empty('fa-comment-slash','Dit topic bestaat niet (meer)','Het is verwijderd of de link klopt niet.','<a class="pdx-btn pd" href="forum.html">Naar het forum</a>')+'</div>';return;}
  const cat=d.forum.cats.find(c=>c.id===t.cat);const team=FX.isTeam(u);
  const all=d.forum.posts.filter(p=>p.topic===t.id).sort((a,b)=>+new Date(a.created)-+new Date(b.created));
  let page=Math.max(1,+qs('p')||1);const hash=location.hash.slice(1);if(hash){const i=all.findIndex(p=>p.id===hash);if(i>=0&&!qs('p'))page=Math.floor(i/PER_P)+1;}
  const pages=Math.max(1,Math.ceil(all.length/PER_P));page=Math.min(page,pages);
  const slice=all.slice((page-1)*PER_P,page*PER_P);
  setTitle(t.title);setDesc((all[0]?PDXUbb.strip(all[0].body).replace(/\s+/g,' ').slice(0,150):t.title));
  const canReply=!cat.adminOnly;
  const tm=team?'<button class="pdx-btn sm" data-mt="pin"><i class="fa fa-thumbtack"></i> '+(t.pinned?'Losmaken':'Vastzetten')+'</button><button class="pdx-btn sm" data-mt="lock"><i class="fa fa-'+(t.locked?'lock-open':'lock')+'"></i> '+(t.locked?'Heropenen':'Sluiten')+'</button>':'';
  const postHtml=p=>{const hidden=p.hidden;const au=d.users.find(x=>x.id===p.author);const rk=FX.rankOf(d,p.author);const idx=all.indexOf(p)+1;const nPosts=FX.postCount(d,p.author);
    const tools=[];if(!hidden&&u&&canReply&&(!t.locked||team))tools.push('<button class="fr-act" data-q="'+p.id+'"><i class="fa fa-quote-left"></i> Citeren</button>');
    if(u&&u.id!==p.author&&!hidden)tools.push('<button class="fr-act" data-rep="'+p.id+'"><i class="fa fa-flag"></i> Melden</button>');if(!u&&!hidden)tools.push('<a class="fr-act" href="'+loginUrl()+'"><i class="fa fa-flag"></i> Melden</a>');
    if(u&&FX.canEdit(d,u,p))tools.push('<button class="fr-act" data-edp="'+p.id+'"><i class="fa fa-pen"></i> Bewerken</button>');
    if(team){if(hidden)tools.push('<button class="fr-act" data-mp="restore:'+p.id+'"><i class="fa fa-eye"></i> Herstellen</button>');else tools.push('<button class="fr-act" data-mp="hide:'+p.id+'"><i class="fa fa-eye-slash"></i> Verbergen</button>');tools.push('<button class="fr-act red" data-mp="delete:'+p.id+'"><i class="fa fa-trash"></i> Verwijderen</button>');if(au&&au.forumAvatar)tools.push('<button class="fr-act red" data-av="'+au.id+'"><i class="fa fa-image"></i> Avatar verwijderen</button>');}
    const permalink=url({t:t.id,p:page>1?page:''})+'#'+p.id;
    const meta='<a class="fr-no" href="'+permalink+'">#'+idx+'</a><time datetime="'+esc(p.created)+'">'+ago(p.created)+'</time>'+(p.edited?'<span class="fr-edited">bewerkt '+ago(p.edited)+'</span>':'');
    const side='<aside class="fr-side">'+FX.avatarHtml(d,p.author,'lg')+'<b class="fr-name">'+esc(FX.handleOf(d,p.author))+'</b><span class="fr-rank" style="color:'+rk.color+'">'+esc(rk.name)+'</span>'+pips(rk)+'<div class="fr-roles">'+roleBadges(d,au)+'</div><span class="fr-meta">'+nPosts.toLocaleString('nl-NL')+' '+(nPosts===1?'bericht':'berichten')+'</span>'+(au&&au.created?'<span class="fr-meta">Lid sinds '+P.fmtD(au.created)+'</span>':'')+'</aside>';
    const bar='<div class="fr-post-h fr-mob">'+FX.avatarHtml(d,p.author,'sm')+'<div class="fr-who"><b class="fr-name">'+esc(FX.handleOf(d,p.author))+'</b><span class="fr-rank" style="color:'+rk.color+'">'+esc(rk.name)+'</span>'+roleBadges(d,au)+'</div><div class="fr-post-m">'+meta+'</div></div>';
    const desk='<div class="fr-desk-h">'+meta+'</div>';
    const sig=(!hidden||team)&&au&&au.forumSigOn&&au.forumSig?'<div class="fr-sig">'+body(au.forumSig,{sig:true,url:!FX.isNieuw(d,au)})+'</div>':'';
    const content=hidden&&!team?'<div class="fr-body pdx-muted"><i class="fa fa-eye-slash"></i> Dit bericht is verborgen door de moderatie.</div>':(hidden?'<div class="fr-hid pdx-xs">Verborgen door '+esc(p.hiddenBy||'moderatie')+': '+esc(p.hideReason||'')+'</div>':'')+(p.quote?'<blockquote class="fr-quote"><cite>'+esc(p.quote.handle)+' schreef:</cite> '+esc(p.quote.text)+(p.quote.text.length>=200?'…':'')+'</blockquote>':'')+'<div class="fr-body">'+body(p.body,{img:team&&au&&FX.isTeam(au)})+'</div>'+sig;
    return '<article class="pdx-card fr-post'+(hidden?' is-hidden':'')+'" id="'+p.id+'">'+side+'<div class="fr-main">'+bar+desk+content+(tools.length?'<footer class="fr-foot">'+tools.join('')+'</footer>':'')+'</div></article>';};
  const replyBox=!canReply?'<div class="fr-alert"><i class="fa fa-bell"></i><div>In deze categorie kunnen alleen teamleden reageren.</div></div>':
    t.locked&&!team?'<div class="fr-alert"><i class="fa fa-lock"></i><div>Dit topic is gesloten. Reageren is niet meer mogelijk.</div></div>':
    !u?guestCta():(()=>{const cp=FX.canPost(d,u,null);if(!cp.ok&&cp.why!=='handle')return '<div class="fr-alert bad"><i class="fa fa-ban"></i><div>'+esc(cp.msg||'Je kunt nu niet reageren.')+'</div></div>';
      return '<form class="pdx-card pdx-card-b pdx-f fr-form" id="rF" novalidate><h2 class="fr-h2">Reageer op dit topic</h2>'+handleField(u,'rH')+'<div><label class="pdx-lbl" for="rB">Je reactie *</label>'+PDXUbb.editorHtml('rB',6,'Schrijf je reactie. Houd het respectvol en volg de huisregels.')+'</div><div class="kyc-err" id="rE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><button class="pdx-btn pd" id="rS">Reactie plaatsen</button></div></form>';})();
  root.innerHTML=head(esc(t.title),'In <a href="'+url({c:cat.slug})+'">'+esc(cat.name)+'</a> · gestart door '+esc(FX.handleOf(d,t.author))+' · '+(all.length-1)+' '+(all.length-1===1?'reactie':'reacties'),(t.pinned?badge('pd','Vastgezet','fa-thumbtack'):'')+(t.locked?badge('','Gesloten','fa-lock'):'')+tm,crumbs([[cat.name,url({c:cat.slug})],[t.title]]))+banNote(d,u)+
   '<div class="fr-posts">'+slice.map(postHtml).join('')+'</div>'+pager(all.length,PER_P,page,p=>url({t:t.id,p:p>1?p:''}))+replyBox+rulesNote();
  if(hash){const el=document.getElementById(hash);if(el){el.scrollIntoView();el.classList.add('fr-flash');}}
  bindEd('rB');
  const rB=document.getElementById('rB');
  root.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(!rB){location.href=loginUrl();return;}const p=all.find(x=>x.id===b.dataset.q);const name=FX.handleOf(d,p.author);const raw=(window.PDXUbb?PDXUbb.strip(p.body):p.body).trim().slice(0,800);PDXUbb.insert(rB,'[quote='+name+']\n', '\n[/quote]\n',raw);document.getElementById('rF').scrollIntoView({behavior:'smooth',block:'center'});});
  const rF=document.getElementById('rF');if(rF)rF.onsubmit=e=>{e.preventDefault();const E=document.getElementById('rE');E.textContent='';const he=ensureHandle(u,'rH');if(he){E.textContent=he;return;}
    const r=FX.reply({topic:t.id,body:rB.value});if(!r.ok){E.textContent=r.err||'Plaatsen is niet gelukt.';return;}history.replaceState(null,'',url({t:t.id})+'#'+r.post.id);location.reload();};
  root.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>reportDlg(b.dataset.rep));
  root.querySelectorAll('[data-edp]').forEach(b=>b.onclick=()=>editDlg(b.dataset.edp,()=>viewTopic()));
  root.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{if(!confirm('Avatar van dit lid verwijderen? Dit wordt vastgelegd in het auditlog.'))return;const r=FX.clearAvatar(b.dataset.av);if(r.ok){P.toast('Avatar verwijderd');viewTopic();}else P.toast(r.err);});
  root.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{const r=FX.modTopic(t.id,b.dataset.mt);if(r.ok)viewTopic();else P.toast(r.err);});
  root.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{const [a,id]=b.dataset.mp.split(':');if(a==='restore'){const r=FX.modPost(id,'restore','');if(r.ok)viewTopic();return;}
    const dd=modal(mh(a==='hide'?'Bericht verbergen':'Bericht verwijderen')+'<form class="pdx-card-b pdx-f" novalidate><p class="pdx-small pdx-muted">'+(a==='delete'?'Dit kan niet ongedaan worden gemaakt'+(all[0]&&all[0].id===id?' en verwijdert het hele topic met alle reacties.':'.'):'Het bericht blijft zichtbaar voor het team en is te herstellen.')+'</p><div><label class="pdx-lbl" for="mR">Reden *</label><textarea class="pdx-in" id="mR" rows="3" maxlength="500"></textarea></div><div class="kyc-err" id="mE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><button type="button" class="pdx-btn" data-x>Annuleren</button><button class="pdx-btn '+(a==='delete'?'red':'pd')+'">'+(a==='hide'?'Verbergen':'Verwijderen')+'</button></div></form>');
    dd.m.querySelectorAll('[data-x]').forEach(x=>x.onclick=dd.close);dd.m.querySelector('form').onsubmit=e=>{e.preventDefault();const r=FX.modPost(id,a,dd.m.querySelector('#mR').value);if(!r.ok){dd.m.querySelector('#mE').textContent=r.err;return;}dd.close();if(a==='delete'&&all[0]&&all[0].id===id){location.href=url({c:cat.slug});}else viewTopic();};});
}
function editDlg(postId,after){const d=FX.F();const p=d.forum.posts.find(x=>x.id===postId);if(!p)return;
  const dd=modal(mh('Bericht bewerken')+'<form class="pdx-card-b pdx-f" novalidate><div><label class="pdx-lbl" for="eB">Je bericht *</label>'+PDXUbb.editorHtml('eB',7,'')+'</div><div class="kyc-err" id="eE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><button type="button" class="pdx-btn" data-x>Annuleren</button><button class="pdx-btn pd">Opslaan</button></div></form>',720);
  dd.m.querySelectorAll('[data-x]').forEach(x=>x.onclick=dd.close);
  const ta=dd.m.querySelector('#eB');ta.value=p.body;PDXUbb.bind(dd.m.querySelector('[data-ed="eB"]'));const out=dd.m.querySelector('#eBC');if(out)counter(ta,out,FX.LIM.body[1]);
  dd.m.querySelector('form').onsubmit=e=>{e.preventDefault();const r=FX.editPost(postId,ta.value);if(!r.ok){dd.m.querySelector('#eE').textContent=r.err;return;}dd.close();P.toast('Bericht bijgewerkt');after&&after();};
}

function reportDlg(postId){const d=modal(mh('Bericht melden')+'<form class="pdx-card-b pdx-f" novalidate><p class="pdx-small pdx-muted">Meld alleen berichten die de <a href="forum-huisregels.html">huisregels</a> overtreden. Het team bekijkt je melding; de schrijver ziet niet wie hij heeft gemeld.</p><div><label class="pdx-lbl" for="rpR">Reden *</label><select class="pdx-in" id="rpR"><option value="">Kies een reden…</option>'+FX.REASONS.map(r=>'<option value="'+r[0]+'">'+esc(r[1])+'</option>').join('')+'</select></div><div><label class="pdx-lbl" for="rpN">Toelichting</label><textarea class="pdx-in" id="rpN" rows="3" maxlength="'+FX.LIM.note[1]+'" placeholder="Optioneel. Verplicht bij ‘Anders’."></textarea></div><div class="pdx-small fr-urgent"><i class="fa fa-triangle-exclamation"></i> Gaat het om dwang of een minderjarige? Bel ook <b>112</b> bij direct gevaar, of anoniem <b>Meld Misdaad Anoniem 0800-7000</b>.</div><div class="kyc-err" id="rpE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><button type="button" class="pdx-btn" data-x>Annuleren</button><button class="pdx-btn pd">Melding versturen</button></div></form>');
  d.m.querySelector('form').onsubmit=e=>{e.preventDefault();const r=FX.report({post:postId,reason:d.m.querySelector('#rpR').value,note:d.m.querySelector('#rpN').value});if(!r.ok){d.m.querySelector('#rpE').textContent=r.err||'Melden is niet gelukt.';return;}d.close();P.toast('Bedankt, we bekijken je melding.');};}

/* ---------- mijn forum ---------- */
function viewMine(){const u=P.requireLogin({next:'forum.html?mijn=1'});if(!u)return;const d=FX.F();setTitle('Mijn forum');
  const mine=FX.listTopics({author:u.id,sort:'nieuwste',noPin:true});const nPosts=FX.postCount(d,u.id);const rk=FX.rankOf(d,u.id);
  const notes=d.forum.notes.filter(n=>n.userId===u.id);const next=FX.ranks().find(r=>r.min>nPosts);
  root.innerHTML=head('Mijn forum','Je profiel, topics en instellingen voor het forum.',topbar(u),crumbs([['Mijn forum']]))+banNote(d,u)+
   '<div class="fr-two"><div class="fr-mine-main">'+
    '<div class="pdx-card"><div class="pdx-card-h"><span>Mijn topics</span><span class="pdx-xs pdx-muted">'+mine.length+' · '+nPosts+' '+(nPosts===1?'bericht':'berichten')+'</span></div>'+(mine.length?rowsHtml(d,mine):empty('fa-comments','Je hebt nog geen topics gestart','Stel een vraag of deel een tip met andere leden.','<a class="pdx-btn pd" href="forum.html">Naar het forum</a>'))+'</div>'+
    '<div class="pdx-card"><div class="pdx-card-h"><span>Meldingen</span><a class="pdx-xs" href="berichten.html" style="color:#7351c0">Naar Berichten</a></div><div class="pdx-card-b pdx-small">'+(notes.length?'Je hebt '+notes.length+' forum'+(notes.length===1?'melding':'meldingen')+' in je berichten, zoals reacties op je topics.':'Reacties op je topics verschijnen in je Berichten.')+'</div></div></div>'+
   '<div class="fr-mine-side">'+
    '<div class="pdx-card"><div class="pdx-card-h">Profiel</div><div class="pdx-card-b fr-prof">'+
      '<div class="fr-prof-av" id="avPrev">'+FX.avatarHtml(d,u.id,'lg')+'</div>'+
      '<div><div class="fr-name" style="font-size:16px">'+esc(FX.handleOf(d,u.id))+'</div><div class="fr-rank" style="color:'+rk.color+'">'+esc(rk.name)+'</div>'+pips(rk)+'<div class="fr-roles" style="margin-top:6px">'+roleBadges(d,u)+'</div>'+
      '<p class="pdx-xs pdx-muted" style="margin-top:8px">'+nPosts.toLocaleString('nl-NL')+' '+(nPosts===1?'bericht':'berichten')+(u.created?' · Lid sinds '+P.fmtD(u.created):'')+(next?' · Vanaf '+next.min+' berichten: '+esc(next.name):'')+'</p></div></div>'+
      '<div class="pdx-card-b" style="border-top:1px solid #eef1f7"><label class="pdx-lbl">Avatar</label><p class="pdx-xs pdx-muted" style="margin-bottom:8px">Vierkante foto, maximaal 2 MB (jpg, png of webp). Geen herkenbaar gezicht van iemand anders, geen naaktheid en geen contactgegevens. Zie de <a href="forum-huisregels.html">huisregels</a>.</p>'+
      '<div class="pdx-row"><label class="pdx-btn sm" for="avF"><i class="fa fa-upload"></i> Foto kiezen</label><input id="avF" type="file" accept="image/jpeg,image/png,image/webp" hidden>'+(u.forumAvatar?'<button type="button" class="pdx-btn sm" id="avDel">Verwijderen</button>':'')+'</div><div class="kyc-err" id="avE" role="alert"></div></div></div>'+
    '<form class="pdx-card" id="hF" novalidate><div class="pdx-card-h">Forumnaam</div><div class="pdx-card-b pdx-f"><div><label class="pdx-lbl" for="hN">Zo zien anderen je</label><input class="pdx-in" id="hN" maxlength="20" autocomplete="off" value="'+esc(u.forumHandle||'')+'" placeholder="Kies een forumnaam"><p class="pdx-xs pdx-muted" style="margin-top:4px">Gebruik geen echte naam. Je e-mailadres en accountnaam zijn nooit zichtbaar op het forum.</p></div><div class="kyc-err" id="hE" role="alert"></div><button class="pdx-btn pd">Opslaan</button></div></form>'+
    '<form class="pdx-card" id="sF" novalidate><div class="pdx-card-h">Handtekening</div><div class="pdx-card-b pdx-f"><p class="pdx-xs pdx-muted">Optioneel, maximaal '+FX.LIM.sig+' tekens. UBB-opmaak mag, '+(FX.isNieuw(d,u)?'maar als nieuw lid nog geen links.':'links tellen mee.')+'</p><div><label class="pdx-lbl" for="sB">Tekst</label>'+PDXUbb.editorHtml('sB',4,'Bijvoorbeeld een korte groet.')+'</div><label class="fr-check"><input type="checkbox" id="sOn"'+(u.forumSigOn?' checked':'')+'> Toon onder mijn berichten</label><div class="kyc-err" id="sE" role="alert"></div><button class="pdx-btn pd">Opslaan</button></div></form>'+
   '</div></div>';
  document.getElementById('hF').onsubmit=e=>{e.preventDefault();const r=FX.setHandle(document.getElementById('hN').value);if(!r.ok){document.getElementById('hE').textContent=r.err;return;}P.toast('Forumnaam opgeslagen');viewMine();};
  const sB=document.getElementById('sB');sB.value=u.forumSig||'';PDXUbb.bind(document.querySelector('[data-ed="sB"]'),{sig:true,url:!FX.isNieuw(d,u)});const sC=document.getElementById('sBC');if(sC)counter(sB,sC,FX.LIM.sig);
  document.getElementById('sF').onsubmit=e=>{e.preventDefault();const r=FX.setSig(sB.value,document.getElementById('sOn').checked);if(!r.ok){document.getElementById('sE').textContent=r.err;return;}P.toast('Handtekening opgeslagen');viewMine();};
  const avE=document.getElementById('avE');
  document.getElementById('avF').onchange=ev=>{const f=ev.target.files&&ev.target.files[0];ev.target.value='';if(!f)return;resizeAvatar(f).then(url=>{const r=FX.setAvatar(url);if(!r.ok){avE.textContent=r.err;return;}P.toast('Avatar opgeslagen');viewMine();}).catch(err=>{avE.textContent=err.message||err;});};
  const del=document.getElementById('avDel');if(del)del.onclick=()=>{const r=FX.setAvatar('');if(r.ok){P.toast('Avatar verwijderd');viewMine();}};
}
function resizeAvatar(file){return new Promise((resolve,reject)=>{
  if(file.size>FX.LIM.avBytes)return reject(Error('De foto mag maximaal 2 MB zijn.'));
  if(!/^image\/(jpeg|png|webp)$/i.test(file.type))return reject(Error('Gebruik een jpg, png of webp.'));
  const img=new Image();const src=URL.createObjectURL(file);
  img.onload=()=>{try{const s=FX.LIM.avSize;const side=Math.min(img.width,img.height);if(side<32){URL.revokeObjectURL(src);return reject(Error('De foto is te klein.'));}
    const c=document.createElement('canvas');c.width=c.height=s;c.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,s,s);URL.revokeObjectURL(src);resolve(c.toDataURL('image/jpeg',.84));}catch(e){URL.revokeObjectURL(src);reject(Error('Deze afbeelding kan niet worden verwerkt.'));}};
  img.onerror=()=>{URL.revokeObjectURL(src);reject(Error('Deze afbeelding kan niet worden gelezen.'));};
  img.src=src;});}

function route(){FX.F();if(qs('mijn'))return viewMine();if(qs('t'))return viewTopic();if(qs('c'))return viewCat();if(Q.has('zoek'))return viewSearch();return viewIndex();}
route();
})();
