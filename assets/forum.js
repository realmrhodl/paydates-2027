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
function body(t){let h=esc(t);h=h.replace(/\b((?:https?:\/\/|www\.)[^\s<]+)/gi,(m)=>{const trail=(m.match(/[.,;:!?)]+$/)||[''])[0];const u=trail?m.slice(0,-trail.length):m;const href=/^www\./i.test(u)?'https://'+u:u;return '<a href="'+href+'" target="_blank" rel="nofollow ugc noopener">'+u+'</a>'+trail;});return h.replace(/\n/g,'<br>');}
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
function ensureHandle(u,id){if(FX.isTeam(u)||u.forumHandle)return '';const el=document.getElementById(id);const r=FX.setHandle(el?el.value:'');return r.ok?'':r.err;}
function counter(ta,out,max){const f=()=>{out.textContent=ta.value.length+' / '+max;out.classList.toggle('over',ta.value.length>max);};ta.addEventListener('input',f);f();}

/* ---------- index ---------- */
function viewIndex(){const d=FX.F();const u=FX.me();const cats=d.forum.cats.filter(c=>c.active).sort((a,b)=>a.order-b.order);
  setTitle('');setDesc('Het Paydates-forum: stel vragen over adverteren en credits, deel tips en lees mededelingen van het team. Lezen kan zonder account.');
  root.innerHTML=head('Forum','Praat mee over adverteren, credits, veiligheid en Paydates zelf.',topbar(u))+
   banNote(d,u)+(u?'':guestCta())+
   '<form class="fr-search" action="forum.html" role="search"><div class="pdx-pa-q"><i class="fa fa-magnifying-glass"></i><input class="pdx-in" type="search" name="zoek" value="" placeholder="Zoek in alle topics" aria-label="Zoek in het forum"></div><button class="pdx-btn pd">Zoeken</button></form>'+
   '<div class="pdx-card fr-cats">'+cats.map(c=>{const s=FX.catStats(d,c);const l=s.last;return '<a class="fr-cat" href="'+url({c:c.slug})+'"><span class="fr-ic"><i class="fa '+esc(c.icon||'fa-comments')+'"></i></span><span class="fr-cat-m"><b>'+esc(c.name)+(c.adminOnly?' '+badge('pd','Alleen team','fa-lock'):'')+'</b><span class="pdx-small pdx-muted">'+esc(c.desc)+'</span></span><span class="fr-cat-n"><span><b>'+s.topics.toLocaleString('nl-NL')+'</b> '+(s.topics===1?'topic':'topics')+'</span><span><b>'+s.posts.toLocaleString('nl-NL')+'</b> '+(s.posts===1?'bericht':'berichten')+'</span></span><span class="fr-cat-l">'+(l&&l.topic?'<span class="fr-t">'+esc(l.topic.title)+'</span><span class="pdx-xs pdx-muted">'+esc(FX.handleOf(d,l.post.author))+' · '+ago(l.post.created)+'</span>':'<span class="pdx-xs pdx-muted">Nog geen topics</span>')+'</span></a>';}).join('')+(cats.length?'':empty('fa-comments','Het forum is nog niet ingericht','Er zijn nog geen categorieën.'))+'</div>'+
   '<p class="pdx-xs pdx-muted fr-foot">Door mee te doen ga je akkoord met de <a href="forum-huisregels.html">huisregels</a>. Iets gezien dat niet klopt? Gebruik de knop Melden bij een bericht.</p>';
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
    empty('fa-comments','Nog geen topics in deze categorie',cat.adminOnly?'Mededelingen van het Paydates-team verschijnen hier.':'Wees de eerste die een topic start.',cat.adminOnly?'':(u&&(cp.ok||cp.why==='handle')?'<a class="pdx-btn pd" href="'+url({c:cat.slug,nieuw:1})+'">Eerste topic starten</a>':!u?'<a class="pdx-btn pd" href="'+loginUrl()+'">Inloggen om te posten</a>':'')))+'</div>';
  autoSort();
}
function autoSort(){const sel=root.querySelector('.fr-sort select');if(sel)sel.onchange=()=>sel.form.submit();}
function viewSearch(){const d=FX.F();const u=FX.me();const q=qs('zoek').trim();const page=Math.max(1,+qs('p')||1);const rows=q?FX.listTopics({q,sort:'activiteit',noPin:true}):[];const slice=rows.slice((page-1)*PER_T,page*PER_T);
  setTitle('Zoeken');
  root.innerHTML=head('Zoeken in het forum','',topbar(u),crumbs([['Zoeken']]))+'<div class="pdx-card"><form class="fr-tool" action="forum.html" role="search"><div class="pdx-pa-q"><i class="fa fa-magnifying-glass"></i><input class="pdx-in" type="search" name="zoek" value="'+esc(q)+'" placeholder="Zoek in alle topics" aria-label="Zoek in het forum"></div><button class="pdx-btn pd">Zoeken</button></form>'+
   (slice.length?'<div class="fr-list-h"><span>'+rows.length+' '+(rows.length===1?'resultaat':'resultaten')+'</span><span>Reacties</span><span>Laatste bericht</span></div>'+rowsHtml(d,slice)+pager(rows.length,PER_T,page,p=>url({zoek:q,p:p>1?p:''})):
   empty('fa-magnifying-glass',q?'Geen topics gevonden':'Typ een zoekterm',q?'Er is niets gevonden voor “'+esc(q)+'”.':'Zoek op een woord uit een titel of bericht.'))+'</div>';}

/* ---------- nieuw topic ---------- */
function viewNew(d,u,cat){setTitle('Nieuw topic in '+cat.name);
  const cr=crumbs([[cat.name,url({c:cat.slug})],['Nieuw topic']]);
  if(!u){root.innerHTML=head('Nieuw topic','',topbar(u),cr)+guestCta();return;}
  const cp=FX.canPost(d,u,cat);
  if(!cp.ok&&cp.why!=='handle'){root.innerHTML=head('Nieuw topic','',topbar(u),cr)+'<div class="fr-alert bad"><i class="fa fa-ban"></i><div>'+esc(cp.msg||'Je kunt nu niet posten.')+'</div></div>';return;}
  root.innerHTML=head('Nieuw topic in '+esc(cat.name),'Lees eerst even de <a href="forum-huisregels.html">huisregels</a>: geen prijzen, seksuele diensten, persoonsgegevens of reviews over personen.',topbar(u),cr)+
  '<form class="pdx-card pdx-card-b pdx-f fr-form" id="nF" novalidate>'+handleField(u,'nH')+'<div><label class="pdx-lbl" for="nT">Titel *</label><input class="pdx-in" id="nT" maxlength="'+FX.LIM.title[1]+'" placeholder="Waar gaat je topic over?"></div><div><label class="pdx-lbl" for="nB">Bericht *</label><textarea class="pdx-in" id="nB" rows="8" placeholder="Beschrijf je vraag of onderwerp."></textarea><div class="fr-count pdx-xs" id="nC"></div></div><div class="kyc-err" id="nE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><a class="pdx-btn" href="'+url({c:cat.slug})+'">Annuleren</a><button class="pdx-btn pd" id="nS">Topic plaatsen</button></div></form>';
  counter(document.getElementById('nB'),document.getElementById('nC'),FX.LIM.body[1]);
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
  setTitle(t.title);setDesc((all[0]?all[0].body.replace(/\s+/g,' ').slice(0,150):t.title));
  const canReply=!cat.adminOnly;
  const tm=team?'<button class="pdx-btn sm" data-mt="pin"><i class="fa fa-thumbtack"></i> '+(t.pinned?'Losmaken':'Vastzetten')+'</button><button class="pdx-btn sm" data-mt="lock"><i class="fa fa-'+(t.locked?'lock-open':'lock')+'"></i> '+(t.locked?'Heropenen':'Sluiten')+'</button>':'';
  const postHtml=p=>{const hidden=p.hidden;const au=d.users.find(x=>x.id===p.author);const isT=au&&FX.isTeam(au);const idx=all.indexOf(p)+1;
    const tools=[];if(!hidden&&u&&canReply&&(!t.locked||team))tools.push('<button class="fr-act" data-q="'+p.id+'"><i class="fa fa-quote-left"></i> Citeer</button>');
    if(u&&u.id!==p.author&&!hidden)tools.push('<button class="fr-act" data-rep="'+p.id+'"><i class="fa fa-flag"></i> Melden</button>');if(!u&&!hidden)tools.push('<a class="fr-act" href="'+loginUrl()+'"><i class="fa fa-flag"></i> Melden</a>');
    if(team){if(hidden)tools.push('<button class="fr-act" data-mp="restore:'+p.id+'"><i class="fa fa-eye"></i> Herstellen</button>');else tools.push('<button class="fr-act" data-mp="hide:'+p.id+'"><i class="fa fa-eye-slash"></i> Verbergen</button>');tools.push('<button class="fr-act red" data-mp="delete:'+p.id+'"><i class="fa fa-trash"></i> Verwijderen</button>');}
    return '<article class="pdx-card fr-post'+(hidden?' is-hidden':'')+'" id="'+p.id+'"><header><span class="fr-av" aria-hidden="true">'+esc(FX.handleOf(d,p.author).slice(0,1).toUpperCase())+'</span><div class="fr-who"><b>'+esc(FX.handleOf(d,p.author))+'</b>'+(isT?badge('pd','Team','fa-shield-halved'):'')+'<span class="pdx-xs pdx-muted">'+ago(p.created)+'</span></div><a class="pdx-xs pdx-muted fr-no" href="'+url({t:t.id,p:page>1?page:''})+'#'+p.id+'">#'+idx+'</a></header>'+
     (hidden&&!team?'<div class="fr-body pdx-muted"><i class="fa fa-eye-slash"></i> Dit bericht is verborgen door de moderatie.</div>':(hidden?'<div class="fr-hid pdx-xs">Verborgen door '+esc(p.hiddenBy||'moderatie')+': '+esc(p.hideReason||'')+'</div>':'')+(p.quote?'<blockquote class="fr-quote"><b>'+esc(p.quote.handle)+' schreef:</b> '+esc(p.quote.text)+(p.quote.text.length>=200?'…':'')+'</blockquote>':'')+'<div class="fr-body">'+body(p.body)+'</div>')+
     (tools.length?'<footer>'+tools.join('')+'</footer>':'')+'</article>';};
  const replyBox=!canReply?'<div class="fr-alert"><i class="fa fa-bell"></i><div>In deze categorie kunnen alleen teamleden reageren.</div></div>':
    t.locked&&!team?'<div class="fr-alert"><i class="fa fa-lock"></i><div>Dit topic is gesloten. Reageren is niet meer mogelijk.</div></div>':
    !u?guestCta():(()=>{const cp=FX.canPost(d,u,null);if(!cp.ok&&cp.why!=='handle')return '<div class="fr-alert bad"><i class="fa fa-ban"></i><div>'+esc(cp.msg||'Je kunt nu niet reageren.')+'</div></div>';
      return '<form class="pdx-card pdx-card-b pdx-f fr-form" id="rF" novalidate><h2 class="fr-h2">Reageer op dit topic</h2><div id="rQ"></div>'+handleField(u,'rH')+'<div><label class="pdx-lbl" for="rB">Je reactie *</label><textarea class="pdx-in" id="rB" rows="5" placeholder="Schrijf je reactie. Houd het respectvol en volg de huisregels."></textarea><div class="fr-count pdx-xs" id="rC"></div></div><div class="kyc-err" id="rE" role="alert"></div><div class="pdx-row" style="justify-content:space-between"><span class="pdx-xs pdx-muted">Lees de <a href="forum-huisregels.html">huisregels</a></span><button class="pdx-btn pd" id="rS">Reactie plaatsen</button></div></form>';})();
  root.innerHTML=head(esc(t.title),'In <a href="'+url({c:cat.slug})+'">'+esc(cat.name)+'</a> · gestart door '+esc(FX.handleOf(d,t.author))+' · '+(all.length-1)+' '+(all.length-1===1?'reactie':'reacties'),(t.pinned?badge('pd','Vastgezet','fa-thumbtack'):'')+(t.locked?badge('','Gesloten','fa-lock'):'')+tm,crumbs([[cat.name,url({c:cat.slug})],[t.title]]))+banNote(d,u)+
   '<div class="fr-posts">'+slice.map(postHtml).join('')+'</div>'+pager(all.length,PER_P,page,p=>url({t:t.id,p:p>1?p:''}))+replyBox;
  if(hash){const el=document.getElementById(hash);if(el){el.scrollIntoView();el.classList.add('fr-flash');}}
  /* interacties */
  let quote='';
  const rB=document.getElementById('rB');if(rB)counter(rB,document.getElementById('rC'),FX.LIM.body[1]);
  root.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(!rB)return;quote=b.dataset.q;const p=all.find(x=>x.id===quote);document.getElementById('rQ').innerHTML='<div class="fr-quote-pre"><span><b>Je citeert '+esc(FX.handleOf(d,p.author))+':</b> '+esc(p.body.replace(/\s+/g,' ').slice(0,120))+(p.body.length>120?'…':'')+'</span><button type="button" class="pdx-btn sm" id="rQx" aria-label="Citaat verwijderen">✕</button></div>';document.getElementById('rQx').onclick=()=>{quote='';document.getElementById('rQ').innerHTML='';};document.getElementById('rF').scrollIntoView({behavior:'smooth',block:'center'});rB.focus();});
  const rF=document.getElementById('rF');if(rF)rF.onsubmit=e=>{e.preventDefault();const E=document.getElementById('rE');E.textContent='';const he=ensureHandle(u,'rH');if(he){E.textContent=he;return;}
    const r=FX.reply({topic:t.id,body:rB.value,quote});if(!r.ok){E.textContent=r.err||'Plaatsen is niet gelukt.';return;}history.replaceState(null,'',url({t:t.id})+'#'+r.post.id);location.reload();};
  root.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>reportDlg(b.dataset.rep));
  root.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{const r=FX.modTopic(t.id,b.dataset.mt);if(r.ok)viewTopic();else P.toast(r.err);});
  root.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{const [a,id]=b.dataset.mp.split(':');if(a==='restore'){const r=FX.modPost(id,'restore','');if(r.ok)viewTopic();return;}
    const dd=modal(mh(a==='hide'?'Bericht verbergen':'Bericht verwijderen')+'<form class="pdx-card-b pdx-f" novalidate><p class="pdx-small pdx-muted">'+(a==='delete'?'Dit kan niet ongedaan worden gemaakt'+(all[0]&&all[0].id===id?' en verwijdert het hele topic met alle reacties.':'.'):'Het bericht blijft zichtbaar voor het team en is te herstellen.')+'</p><div><label class="pdx-lbl" for="mR">Reden *</label><textarea class="pdx-in" id="mR" rows="3" maxlength="500"></textarea></div><div class="kyc-err" id="mE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><button type="button" class="pdx-btn" data-x>Annuleren</button><button class="pdx-btn '+(a==='delete'?'red':'pd')+'">'+(a==='hide'?'Verbergen':'Verwijderen')+'</button></div></form>');
    dd.m.querySelectorAll('[data-x]').forEach(x=>x.onclick=dd.close);dd.m.querySelector('form').onsubmit=e=>{e.preventDefault();const r=FX.modPost(id,a,dd.m.querySelector('#mR').value);if(!r.ok){dd.m.querySelector('#mE').textContent=r.err;return;}dd.close();if(a==='delete'&&all[0]&&all[0].id===id){location.href=url({c:cat.slug});}else viewTopic();};});
}
function reportDlg(postId){const d=modal(mh('Bericht melden')+'<form class="pdx-card-b pdx-f" novalidate><p class="pdx-small pdx-muted">Meld alleen berichten die de <a href="forum-huisregels.html">huisregels</a> overtreden. Het team bekijkt je melding; de schrijver ziet niet wie hij heeft gemeld.</p><div><label class="pdx-lbl" for="rpR">Reden *</label><select class="pdx-in" id="rpR"><option value="">Kies een reden…</option>'+FX.REASONS.map(r=>'<option value="'+r[0]+'">'+esc(r[1])+'</option>').join('')+'</select></div><div><label class="pdx-lbl" for="rpN">Toelichting</label><textarea class="pdx-in" id="rpN" rows="3" maxlength="'+FX.LIM.note[1]+'" placeholder="Optioneel. Verplicht bij ‘Anders’."></textarea></div><div class="pdx-small fr-urgent"><i class="fa fa-triangle-exclamation"></i> Gaat het om dwang of een minderjarige? Bel ook <b>112</b> bij direct gevaar, of anoniem <b>Meld Misdaad Anoniem 0800-7000</b>.</div><div class="kyc-err" id="rpE" role="alert"></div><div class="pdx-row" style="justify-content:flex-end"><button type="button" class="pdx-btn" data-x>Annuleren</button><button class="pdx-btn pd">Melding versturen</button></div></form>');
  d.m.querySelector('form').onsubmit=e=>{e.preventDefault();const r=FX.report({post:postId,reason:d.m.querySelector('#rpR').value,note:d.m.querySelector('#rpN').value});if(!r.ok){d.m.querySelector('#rpE').textContent=r.err||'Melden is niet gelukt.';return;}d.close();P.toast('Bedankt, we bekijken je melding.');};}

/* ---------- mijn forum ---------- */
function viewMine(){const u=P.requireLogin({next:'forum.html?mijn=1'});if(!u)return;const d=FX.F();setTitle('Mijn forum');
  const mine=FX.listTopics({author:u.id,sort:'nieuwste',noPin:true});const replies=d.forum.posts.filter(p=>p.author===u.id&&!p.first).length;
  const notes=d.forum.notes.filter(n=>n.userId===u.id);
  root.innerHTML=head('Mijn forum','Je topics, reacties en forumnaam.',topbar(u),crumbs([['Mijn forum']]))+banNote(d,u)+
   '<div class="fr-two"><div class="pdx-card"><div class="pdx-card-h"><span>Mijn topics</span><span class="pdx-xs pdx-muted">'+mine.length+' · '+replies+' '+(replies===1?'reactie':'reacties')+'</span></div>'+(mine.length?rowsHtml(d,mine):empty('fa-comments','Je hebt nog geen topics gestart','Stel een vraag of deel een tip met andere leden.','<a class="pdx-btn pd" href="forum.html">Naar het forum</a>'))+'</div>'+
   '<div style="display:grid;gap:16px;align-content:start"><form class="pdx-card" id="hF" novalidate><div class="pdx-card-h">Forumnaam</div><div class="pdx-card-b pdx-f"><div><label class="pdx-lbl" for="hN">Zo zien anderen je</label><input class="pdx-in" id="hN" maxlength="20" autocomplete="off" value="'+esc(u.forumHandle||'')+'" placeholder="Kies een forumnaam"><p class="pdx-xs pdx-muted" style="margin-top:4px">Gebruik geen echte naam. Je e-mailadres en accountnaam zijn nooit zichtbaar op het forum.</p></div><div class="kyc-err" id="hE" role="alert"></div><button class="pdx-btn pd">Opslaan</button></div></form>'+
   '<div class="pdx-card"><div class="pdx-card-h"><span>Meldingen</span><a class="pdx-xs" href="berichten.html" style="color:#7351c0">Naar Berichten</a></div><div class="pdx-card-b pdx-small">'+(notes.length?'Je hebt '+notes.length+' forum'+(notes.length===1?'melding':'meldingen')+' in je berichten, zoals reacties op je topics.':'Reacties op je topics verschijnen in je Berichten.')+'</div></div></div></div>';
  document.getElementById('hF').onsubmit=e=>{e.preventDefault();const r=FX.setHandle(document.getElementById('hN').value);if(!r.ok){document.getElementById('hE').textContent=r.err;return;}P.toast('Forumnaam opgeslagen');viewMine();};
}

function route(){FX.F();if(qs('mijn'))return viewMine();if(qs('t'))return viewTopic();if(qs('c'))return viewCat();if(Q.has('zoek'))return viewSearch();return viewIndex();}
route();
})();
