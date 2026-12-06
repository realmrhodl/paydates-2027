/* Paydates forum — gegevens en regels (gedeeld door forum.html en beheer).
   Opslag via PDX.db() onder d.forum. Er worden nooit berichten of gebruikers voorgevuld: alleen de categorieën. */
(function(){
'use strict';
const P=window.PDX; if(!P)return;
const {db,save,uid,now,esc}=P;
const AUD=[];const aud=(a,t,dt)=>{AUD.push([a,t,dt]);};
const commit=d=>{save(d);AUD.splice(0).forEach(x=>P.audit(x[0],x[1],x[2]));};
const LIM={title:[8,120],body:[10,5000],links:2,gapSec:30,topicsPerHour:5,handle:[3,20],note:[10,500],sig:200,editMin:15,avBytes:2*1024*1024,avSize:256};
const CATS=[
 {id:'fc_algemeen',slug:'algemeen',name:'Algemeen',desc:'Praat mee over daten, het platform en alles wat niet in een andere categorie past.',icon:'fa-comments'},
 {id:'fc_adverteren',slug:'adverteren-credits',name:'Vragen over adverteren & credits',desc:'Hoe plaats je een advertentie, wat kost omhoog, VIP of een bundel, en hoe werkt je wallet.',icon:'fa-coins'},
 {id:'fc_veiligheid',slug:'veiligheid-verificatie',name:'Veiligheid & verificatie',desc:'Veilig afspreken, accountverificatie, oplichting herkennen en privacy.',icon:'fa-shield-heart'},
 {id:'fc_tips',slug:'tips-adverteerders',name:'Tips voor adverteerders',desc:'Ervaringen en tips over foto’s, teksten, planning en omgaan met klanten.',icon:'fa-lightbulb'},
 {id:'fc_feedback',slug:'feedback',name:'Feedback op Paydates',desc:'Mis je iets of kan het beter? Deel je idee of meld een probleem met de site.',icon:'fa-bullhorn'},
 {id:'fc_mededelingen',slug:'mededelingen',name:'Mededelingen',desc:'Nieuws en wijzigingen van het Paydates-team. Alleen het team plaatst hier; reageren kan niet.',icon:'fa-bell',adminOnly:true}
].map((c,i)=>Object.assign({order:i+1,active:true},c));
const REASONS=[['seks','Aanbod van seksuele diensten, prijzen of expliciete inhoud'],['privacy','Persoonsgegevens of doxxing'],['review','Review of ervaring met een persoon bij naam'],['dwang','Dwang, uitbuiting of minderjarigen'],['spam','Spam of reclame'],['respect','Intimidatie, haat of respectloos gedrag'],['anders','Anders']];
const RANKS=[
 {id:'r_nieuw',min:0,name:'Nieuw lid',pips:1,color:'#8a94a6'},
 {id:'r_lid',min:10,name:'Lid',pips:2,color:'#5d738d'},
 {id:'r_actief',min:50,name:'Actief lid',pips:3,color:'#7351c0'},
 {id:'r_vast',min:150,name:'Vaste gast',pips:4,color:'#5b3ba3'},
 {id:'r_kenner',min:400,name:'Kenner',pips:5,color:'#b35c00'},
 {id:'r_veteraan',min:1000,name:'Veteraan',pips:6,color:'#8a4b00'}
];
const AV_PAL=['#7351c0','#5b3ba3','#2b1d52','#3d6b8a','#2b8a3e','#b35c00','#8a4b00','#5d738d'];
const ICONS=['fa-comments','fa-coins','fa-shield-heart','fa-lightbulb','fa-bullhorn','fa-bell','fa-circle-question','fa-handshake','fa-heart','fa-star','fa-lock','fa-newspaper'];

function F(){const d=db();let c=false;
  if(!d.forum){d.forum={cats:JSON.parse(JSON.stringify(CATS)),topics:[],posts:[],reports:[],sanctions:[],notes:[],seq:0};c=true;}
  const f=d.forum;['topics','posts','reports','sanctions','notes'].forEach(k=>{if(!Array.isArray(f[k])){f[k]=[];c=true;}});if(!Array.isArray(f.cats)||!f.cats.length){f.cats=JSON.parse(JSON.stringify(CATS));c=true;}if(!Array.isArray(f.ranks)||!f.ranks.length){f.ranks=JSON.parse(JSON.stringify(RANKS));c=true;}if(c)commit(d);return d;}
const forum=()=>F().forum;
const me=()=>P.session();
const isTeam=u=>!!u&&(u.role==='admin'||u.role==='moderator');
const userById=(d,id)=>d.users.find(x=>x.id===id);
function handleOf(d,id){const u=userById(d,id);if(!u)return '(verwijderd)';return u.forumHandle||('lid-'+String(u.id).slice(-4));}
function validHandle(h){h=String(h||'').trim();if(h.length<LIM.handle[0]||h.length>LIM.handle[1])return 'Kies een naam van '+LIM.handle[0]+' tot '+LIM.handle[1]+' tekens.';if(!/^[A-Za-z0-9._-]+$/.test(h))return 'Gebruik alleen letters, cijfers, punt, streepje en underscore.';if(/^(admin|beheer|moderator|paydates|team|support)/i.test(h))return 'Deze naam is gereserveerd.';return '';}
function setHandle(h){const u=me();if(!u)return {ok:false,err:'Log eerst in.'};h=String(h||'').trim();const e=validHandle(h);if(e&&!isTeam(u))return {ok:false,err:e};
  const d=db();if(d.users.some(x=>x.id!==u.id&&String(x.forumHandle||'').toLowerCase()===h.toLowerCase()))return {ok:false,err:'Deze naam is al in gebruik.'};
  const x=userById(d,u.id);x.forumHandle=h;commit(d);return {ok:true};}
function activeSanction(d,uid_){const t=Date.now();return d.forum.sanctions.filter(s=>s.userId===uid_&&s.type==='ban'&&!s.lifted&&(!s.until||+new Date(s.until)>t)).sort((a,b)=>(b.until?+new Date(b.until):9e15)-(a.until?+new Date(a.until):9e15))[0]||null;}
function linkCount(t){if(window.PDXUbb)return PDXUbb.linkCount(t);return (String(t).match(/(https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(com|nl|net|org|eu|be|de|io|xxx|me|co)\b/gi)||[]).length;}
function canPost(d,u,cat){
  if(!u)return {ok:false,why:'login'};
  if(u.status&&u.status!=='actief')return {ok:false,why:'status',msg:'Je account kan nu niet posten.'};
  const s=activeSanction(d,u.id);if(s)return {ok:false,why:'ban',msg:'Je bent van het forum geschorst'+(s.until?' tot '+P.fmtD(s.until):'')+'. Reden: '+s.reason};
  if(cat&&cat.adminOnly&&!isTeam(u))return {ok:false,why:'team',msg:'Alleen het Paydates-team plaatst in deze categorie.'};
  if(!isTeam(u)&&!u.forumHandle)return {ok:false,why:'handle'};
  return {ok:true};}
function checkText(text,min,max,what){text=String(text||'').trim();if(text.length<min)return what+' moet minimaal '+min+' tekens zijn.';if(text.length>max)return what+' mag maximaal '+max+' tekens zijn.';if(linkCount(text)>LIM.links)return 'Maximaal '+LIM.links+' links per bericht.';return '';}
function rate(d,u,kind){if(isTeam(u))return '';const mine=d.forum.posts.filter(p=>p.author===u.id).concat(d.forum.topics.filter(t=>t.author===u.id).map(t=>({created:t.created})));
  const last=mine.reduce((m,p)=>Math.max(m,+new Date(p.created)),0);const wait=Math.ceil((LIM.gapSec*1000-(Date.now()-last))/1000);if(wait>0)return 'Even wachten: je kunt over '+wait+' seconden opnieuw plaatsen.';
  if(kind==='topic'&&d.forum.topics.filter(t=>t.author===u.id&&Date.now()-+new Date(t.created)<36e5).length>=LIM.topicsPerHour)return 'Je hebt het maximum van '+LIM.topicsPerHour+' nieuwe topics per uur bereikt.';return '';}
function dup(d,u,body){const l=d.forum.posts.filter(p=>p.author===u.id).sort((a,b)=>+new Date(b.created)-+new Date(a.created))[0];return !!l&&l.body.trim()===String(body).trim();}
const seqNo=d=>{d.forum.seq=(d.forum.seq||0)+1;return d.forum.seq;};
function addNote(d,userId,subject,body,link){d.forum.notes.unshift({id:uid('n'),userId,subject,body,link:link||'',at:now(),read:false});d.forum.notes=d.forum.notes.slice(0,300);}

function createTopic(o){const u=me();const d=F();const cat=d.forum.cats.find(c=>c.slug===o.cat&&c.active);if(!cat)return {ok:false,err:'Categorie bestaat niet.'};
  const cp=canPost(d,u,cat);if(!cp.ok)return {ok:false,why:cp.why,err:cp.msg||''};
  let e=checkText(o.title,LIM.title[0],LIM.title[1],'De titel');if(e)return {ok:false,err:e};
  e=checkText(o.body,LIM.body[0],LIM.body[1],'Je bericht');if(e)return {ok:false,err:e};
  e=rate(d,u,'topic');if(e)return {ok:false,err:e};if(dup(d,u,o.body))return {ok:false,err:'Dit bericht heb je zojuist al geplaatst.'};
  const t={id:uid('ft'),no:seqNo(d),cat:cat.id,title:String(o.title).trim().replace(/\s+/g,' '),author:u.id,created:now(),last:now(),pinned:false,locked:false,hidden:false};
  const p={id:uid('fp'),no:seqNo(d),topic:t.id,author:u.id,body:String(o.body).trim(),created:now(),hidden:false,first:true};
  d.forum.topics.unshift(t);d.forum.posts.push(p);commit(d);return {ok:true,topic:t};}
function reply(o){const u=me();const d=F();const t=d.forum.topics.find(x=>x.id===o.topic);if(!t||t.hidden)return {ok:false,err:'Dit topic bestaat niet meer.'};
  const cat=d.forum.cats.find(c=>c.id===t.cat);if(cat&&cat.adminOnly)return {ok:false,err:'In deze categorie kan niet worden gereageerd.'};
  if(t.locked&&!isTeam(u))return {ok:false,err:'Dit topic is gesloten.'};
  const cp=canPost(d,u,null);if(!cp.ok)return {ok:false,why:cp.why,err:cp.msg||''};
  let e=checkText(o.body,LIM.body[0],LIM.body[1],'Je reactie');if(e)return {ok:false,err:e};
  e=rate(d,u,'reply');if(e)return {ok:false,err:e};if(dup(d,u,o.body))return {ok:false,err:'Deze reactie heb je zojuist al geplaatst.'};
  let q=null;if(o.quote){const qp=d.forum.posts.find(x=>x.id===o.quote&&x.topic===t.id&&!x.hidden);if(qp)q={post:qp.id,handle:handleOf(d,qp.author),text:qp.body.replace(/\s+/g,' ').slice(0,200)};}
  const p={id:uid('fp'),no:seqNo(d),topic:t.id,author:u.id,body:String(o.body).trim(),created:now(),hidden:false,quote:q};
  d.forum.posts.push(p);t.last=p.created;
  if(t.author!==u.id)addNote(d,t.author,'Nieuwe reactie op “'+t.title+'”',handleOf(d,u.id)+' reageerde op je topic.','forum.html?t='+t.id+'#'+p.id);
  if(q){const qa=d.forum.posts.find(x=>x.id===q.post);if(qa&&qa.author!==u.id&&qa.author!==t.author)addNote(d,qa.author,'Je bericht is geciteerd in “'+t.title+'”',handleOf(d,u.id)+' citeerde je bericht.','forum.html?t='+t.id+'#'+p.id);}
  commit(d);return {ok:true,post:p};}
function report(o){const u=me();if(!u)return {ok:false,why:'login',err:'Log in om te melden.'};const d=F();const p=d.forum.posts.find(x=>x.id===o.post);if(!p)return {ok:false,err:'Bericht niet gevonden.'};
  if(p.author===u.id)return {ok:false,err:'Je kunt je eigen bericht niet melden.'};
  if(d.forum.reports.some(r=>r.post===p.id&&r.by===u.id&&r.status==='open'))return {ok:false,err:'Je hebt dit bericht al gemeld. We bekijken het.'};
  if(!REASONS.some(r=>r[0]===o.reason))return {ok:false,err:'Kies een reden.'};
  const note=String(o.note||'').trim();if(o.reason==='anders'&&note.length<LIM.note[0])return {ok:false,err:'Licht je melding toe (minimaal '+LIM.note[0]+' tekens).'};if(note.length>LIM.note[1])return {ok:false,err:'Toelichting mag maximaal '+LIM.note[1]+' tekens zijn.'};
  const r={id:uid('fr'),no:seqNo(d),post:p.id,topic:p.topic,by:u.id,reason:o.reason,note,at:now(),status:'open'};d.forum.reports.unshift(r);commit(d);return {ok:true,report:r};}

/* ---- moderatie (alleen team) ---- */
function guard(){const u=me();if(!isTeam(u))return null;return u;}
function resolveReports(d,postId,u,text){d.forum.reports.filter(r=>r.post===postId&&r.status==='open').forEach(r=>{r.status='afgehandeld';r.resolution=text;r.resolvedBy=u.username;r.resolvedAt=now();});}
function modPost(postId,action,reason){const u=guard();if(!u)return {ok:false,err:'Geen rechten.'};reason=String(reason||'').trim();
  const d=F();const p=d.forum.posts.find(x=>x.id===postId);if(!p)return {ok:false,err:'Bericht niet gevonden.'};const t=d.forum.topics.find(x=>x.id===p.topic);const au=handleOf(d,p.author);
  if(action==='hide'||action==='delete'){if(reason.length<LIM.note[0])return {ok:false,err:'Geef een reden (minimaal '+LIM.note[0]+' tekens).'};}
  if(action==='hide'){p.hidden=true;p.hideReason=reason;p.hiddenBy=u.username;p.hiddenAt=now();resolveReports(d,p.id,u,'Bericht verborgen: '+reason);aud('forum-verbergen','bericht #'+p.no+' van '+au,reason);}
  else if(action==='restore'){p.hidden=false;p.hideReason='';resolveReports(d,p.id,u,'Bericht hersteld');aud('forum-herstellen','bericht #'+p.no+' van '+au,'');}
  else if(action==='delete'){if(p.first&&t){d.forum.topics=d.forum.topics.filter(x=>x.id!==t.id);d.forum.posts=d.forum.posts.filter(x=>x.topic!==t.id);d.forum.reports.filter(r=>r.topic===t.id&&r.status==='open').forEach(r=>{r.status='afgehandeld';r.resolution='Topic verwijderd: '+reason;r.resolvedBy=u.username;r.resolvedAt=now();});aud('forum-topic-verwijderd','“'+t.title+'” van '+au,reason);}
    else{d.forum.posts=d.forum.posts.filter(x=>x.id!==p.id);d.forum.reports.filter(r=>r.post===p.id&&r.status==='open').forEach(r=>{r.status='afgehandeld';r.resolution='Bericht verwijderd: '+reason;r.resolvedBy=u.username;r.resolvedAt=now();});aud('forum-bericht-verwijderd','bericht #'+p.no+' van '+au,reason);}}
  else if(action==='dismiss'){resolveReports(d,p.id,u,'Geen overtreding'+(reason?': '+reason:''));aud('forum-melding-afgewezen','bericht #'+p.no+' van '+au,reason);}
  else return {ok:false,err:'Onbekende actie.'};
  commit(d);return {ok:true};}
function resolvePost(postId,text){const u=guard();if(!u)return {ok:false,err:'Geen rechten.'};const d=F();const p=d.forum.posts.find(x=>x.id===postId);if(!p)return {ok:false};resolveReports(d,postId,u,text);aud('forum-melding-afgehandeld','bericht #'+p.no+' van '+handleOf(d,p.author),text);commit(d);return {ok:true};}
function modTopic(topicId,action){const u=guard();if(!u)return {ok:false,err:'Geen rechten.'};const d=F();const t=d.forum.topics.find(x=>x.id===topicId);if(!t)return {ok:false,err:'Topic niet gevonden.'};
  if(action==='pin'){t.pinned=!t.pinned;aud(t.pinned?'forum-vastgezet':'forum-losgemaakt','“'+t.title+'”','');}
  else if(action==='lock'){t.locked=!t.locked;aud(t.locked?'forum-gesloten':'forum-heropend','“'+t.title+'”','');}
  else return {ok:false,err:'Onbekende actie.'};commit(d);return {ok:true,topic:t};}
function sanction(userId,type,reason,days){const u=guard();if(!u)return {ok:false,err:'Geen rechten.'};reason=String(reason||'').trim();if(reason.length<LIM.note[0])return {ok:false,err:'Geef een reden (minimaal '+LIM.note[0]+' tekens).'};
  const d=F();const t=userById(d,userId);if(!t)return {ok:false,err:'Gebruiker niet gevonden.'};if(t.id===u.id)return {ok:false,err:'Niet op jezelf.'};if(isTeam(t)&&u.role!=='admin')return {ok:false,err:'Alleen een admin kan teamleden beperken.'};
  const s={id:uid('fs'),userId,type,reason,at:now(),by:u.username,until:type==='ban'&&days?new Date(Date.now()+days*864e5).toISOString():null};d.forum.sanctions.unshift(s);
  const h=handleOf(d,userId);
  if(type==='warn'){addNote(d,userId,'Waarschuwing van het forum-team',reason+'\n\nLees de huisregels: forum-huisregels.html','forum-huisregels.html');aud('forum-waarschuwing',h+' ('+t.username+')',reason);}
  else{addNote(d,userId,'Je bent van het forum geschorst',(s.until?'Tot '+P.fmtD(s.until)+'. ':'Permanent. ')+'Reden: '+reason,'forum-huisregels.html');aud('forum-ban',h+' ('+t.username+')',(s.until?days+' dagen':'permanent')+' · '+reason);}
  commit(d);return {ok:true,sanction:s};}
function lift(sanctionId){const u=guard();if(!u)return {ok:false,err:'Geen rechten.'};const d=F();const s=d.forum.sanctions.find(x=>x.id===sanctionId);if(!s)return {ok:false};s.lifted=now();s.liftedBy=u.username;aud('forum-ban-opgeheven',handleOf(d,s.userId),'');commit(d);return {ok:true};}
function saveCat(o){const u=guard();if(!u||u.role!=='admin')return {ok:false,err:'Alleen een admin beheert categorieën.'};const d=F();const name=String(o.name||'').trim(),desc=String(o.desc||'').trim();
  if(name.length<3||name.length>60)return {ok:false,err:'Naam: 3 tot 60 tekens.'};if(desc.length<10||desc.length>200)return {ok:false,err:'Omschrijving: 10 tot 200 tekens.'};
  const slug=(o.slug||name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' en ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!slug)return {ok:false,err:'Ongeldige naam.'};
  let c=o.id?d.forum.cats.find(x=>x.id===o.id):null;if(d.forum.cats.some(x=>x.slug===slug&&(!c||x.id!==c.id)))return {ok:false,err:'Er is al een categorie met deze naam.'};
  if(!c){c={id:uid('fc'),order:d.forum.cats.length+1};d.forum.cats.push(c);}
  Object.assign(c,{name,desc,slug:c.id&&o.id?c.slug:slug,icon:ICONS.includes(o.icon)?o.icon:'fa-comments',adminOnly:!!o.adminOnly,active:o.active!==false});
  aud(o.id?'forum-categorie-gewijzigd':'forum-categorie-toegevoegd',name,'');commit(d);return {ok:true,cat:c};}
function moveCat(id,dir){const u=guard();if(!u||u.role!=='admin')return {ok:false};const d=F();const L=d.forum.cats.slice().sort((a,b)=>a.order-b.order);const i=L.findIndex(c=>c.id===id),j=i+dir;if(i<0||j<0||j>=L.length)return {ok:false};const t=L[i].order;L[i].order=L[j].order;L[j].order=t;commit(d);return {ok:true};}
function delCat(id){const u=guard();if(!u||u.role!=='admin')return {ok:false,err:'Alleen een admin.'};const d=F();const c=d.forum.cats.find(x=>x.id===id);if(!c)return {ok:false};if(d.forum.topics.some(t=>t.cat===id))return {ok:false,err:'Deze categorie bevat topics. Zet hem op inactief in plaats van verwijderen.'};d.forum.cats=d.forum.cats.filter(x=>x.id!==id);aud('forum-categorie-verwijderd',c.name,'');commit(d);return {ok:true};}


/* ---- rangen, avatar, handtekening, bewerken ---- */
function ranks(){return (forum().ranks&&forum().ranks.length?forum().ranks:RANKS).slice().sort((a,b)=>a.min-b.min);}
function postCount(d,id){return d.forum.posts.filter(p=>p.author===id).length;}
function rankOf(d,id){const u=userById(d,id);if(!u)return {name:'(verwijderd)',pips:0,color:'#8a94a6',staff:false};
  if(u.role==='admin')return {name:'Team',pips:6,color:'#7351c0',staff:true,role:'admin'};
  if(u.role==='moderator')return {name:'Moderator',pips:5,color:'#5b3ba3',staff:true,role:'moderator'};
  const n=postCount(d,u.id);let r=ranks()[0]||RANKS[0];ranks().forEach(x=>{if(n>=x.min)r=x;});return Object.assign({staff:false,posts:n},r);}
function isNieuw(d,u){if(!u||isTeam(u))return false;const r=rankOf(d,u.id);return r.min===0||r.id==='r_nieuw'||r.name==='Nieuw lid';}
function isVerified(u){return !!u&&u.kyc==='goedgekeurd'&&(u.role==='adverteerder'||u.role==='bedrijf');}
function avColor(h){let n=0;String(h||'').split('').forEach(c=>n=(n*31+c.charCodeAt(0))>>>0);return AV_PAL[n%AV_PAL.length];}
function avatarHtml(d,id,size){const u=userById(d,id);const h=handleOf(d,id);const letter=esc((h||'?').slice(0,1).toUpperCase());const sz=size||'md';
  if(u&&u.forumAvatar&&/^data:image\/(jpeg|jpg|png|webp);base64,/.test(u.forumAvatar))return '<span class="fr-av fr-av-'+sz+'"><img src="'+u.forumAvatar+'" alt=""></span>';
  return '<span class="fr-av fr-av-'+sz+'" style="background:'+avColor(h)+'" aria-hidden="true">'+letter+'</span>';}
function setAvatar(dataUrl){const u=me();if(!u)return {ok:false,err:'Log eerst in.'};
  if(!dataUrl){const d=db();const x=userById(d,u.id);x.forumAvatar='';commit(d);return {ok:true};}
  if(!/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl))return {ok:false,err:'Ongeldige afbeelding.'};
  if(dataUrl.length>280000)return {ok:false,err:'De foto is na verkleinen nog te groot. Kies een andere.'};
  const d=db();userById(d,u.id).forumAvatar=dataUrl;commit(d);return {ok:true};}
function clearAvatar(userId){const u=guard();if(!u)return {ok:false,err:'Geen rechten.'};const d=F();const t=userById(d,userId);if(!t||!t.forumAvatar)return {ok:false,err:'Geen avatar.'};t.forumAvatar='';aud('forum-avatar-verwijderd',handleOf(d,userId)+' ('+t.username+')','');commit(d);return {ok:true};}
function setSig(text,on){const u=me();if(!u)return {ok:false,err:'Log eerst in.'};text=String(text||'').trim();if(text.length>LIM.sig)return {ok:false,err:'De handtekening mag maximaal '+LIM.sig+' tekens zijn.'};
  const d=F();if(isNieuw(d,u)&&linkCount(text))return {ok:false,err:'Als nieuw lid mag je nog geen links in je handtekening zetten.'};
  const x=userById(d,u.id);x.forumSig=text;x.forumSigOn=!!on;commit(d);return {ok:true};}
function canEdit(d,u,p){if(!u||!p||p.hidden)return false;if(isTeam(u)&&u.id!==p.author)return false;if(u.id!==p.author)return false;return (Date.now()-+new Date(p.created))<=LIM.editMin*60*1000;}
function editPost(postId,body){const u=me();if(!u)return {ok:false,err:'Log eerst in.'};const d=F();const p=d.forum.posts.find(x=>x.id===postId);if(!p)return {ok:false,err:'Bericht niet gevonden.'};
  if(!canEdit(d,u,p))return {ok:false,err:'Je kunt dit bericht niet meer bewerken. Dat kan tot '+LIM.editMin+' minuten na plaatsen.'};
  let e=checkText(body,LIM.body[0],LIM.body[1],'Je bericht');if(e)return {ok:false,err:e};
  p.body=String(body).trim();p.edited=now();delete p.quote;commit(d);return {ok:true,post:p};}
function saveRanks(list){const u=guard();if(!u||u.role!=='admin')return {ok:false,err:'Alleen een admin beheert de rangen.'};
  if(!Array.isArray(list)||!list.length)return {ok:false,err:'Er moet minstens één rang zijn.'};
  const out=[];const seen=new Set();
  for(const r of list){const name=String(r.name||'').trim();const min=+r.min;const pips=Math.max(1,Math.min(6,+r.pips||1));const color=String(r.color||'#7351c0');
    if(name.length<2||name.length>30)return {ok:false,err:'Elke rangnaam is 2 tot 30 tekens.'};if(!Number.isFinite(min)||min<0||min>999999)return {ok:false,err:'Ongeldig aantal berichten bij “'+name+'”.'};
    if(seen.has(min))return {ok:false,err:'Twee rangen hebben hetzelfde minimum ('+min+').'};seen.add(min);
    if(!/^#[0-9a-fA-F]{6}$/.test(color))return {ok:false,err:'Kies een kleur als #123456.'};
    out.push({id:r.id&&String(r.id).indexOf('r_')===0?r.id:uid('r'),min,name,pips,color});}
  if(!out.some(r=>r.min===0))return {ok:false,err:'Er moet een rang zijn vanaf 0 berichten.'};
  out.sort((a,b)=>a.min-b.min);const d=F();d.forum.ranks=out;aud('forum-rangen','Ladder bijgewerkt',out.map(r=>r.min+'+ '+r.name).join(', '));commit(d);return {ok:true};}
function resetRanks(){const u=guard();if(!u||u.role!=='admin')return {ok:false,err:'Alleen een admin.'};const d=F();d.forum.ranks=JSON.parse(JSON.stringify(RANKS));aud('forum-rangen','Standaardladder hersteld','');commit(d);return {ok:true};}

/* ---- zoeken en lijsten ---- */
function topicStats(d,t){const ps=d.forum.posts.filter(p=>p.topic===t.id&&!p.hidden);return {replies:Math.max(0,d.forum.posts.filter(p=>p.topic===t.id).length-1),last:ps.length?ps[ps.length-1]:null};}
function listTopics(o){const d=F();const q=String(o.q||'').trim().toLowerCase();
  let L=d.forum.topics.filter(t=>!t.hidden&&(!o.cat||t.cat===o.cat)&&(!o.author||t.author===o.author));
  if(q)L=L.filter(t=>t.title.toLowerCase().includes(q)||d.forum.posts.some(p=>p.topic===t.id&&!p.hidden&&p.body.toLowerCase().includes(q)));
  const rows=L.map(t=>{const s=topicStats(d,t);return Object.assign({},t,{replies:s.replies,lastPost:s.last,lastAt:s.last?s.last.created:t.created});});
  const by=o.sort||'activiteit';const cmp={activiteit:(a,b)=>+new Date(b.lastAt)-+new Date(a.lastAt),nieuwste:(a,b)=>+new Date(b.created)-+new Date(a.created),reacties:(a,b)=>b.replies-a.replies||+new Date(b.lastAt)-+new Date(a.lastAt)}[by]||((a,b)=>0);
  rows.sort((a,b)=>(o.noPin?0:(b.pinned-a.pinned))||cmp(a,b));return rows;}
function catStats(d,c){const T=d.forum.topics.filter(t=>t.cat===c.id&&!t.hidden);const ids=new Set(T.map(t=>t.id));const posts=d.forum.posts.filter(p=>ids.has(p.topic)&&!p.hidden);const lp=posts.sort((a,b)=>+new Date(b.created)-+new Date(a.created))[0];return {topics:T.length,posts:posts.length,last:lp?{post:lp,topic:T.find(t=>t.id===lp.topic)}:null};}
function openReports(){const d=F();return d.forum.reports.filter(r=>r.status==='open').length;}
function unreadNotes(userId){try{return forum().notes.filter(n=>n.userId===userId&&!n.read).length;}catch(e){return 0;}}

window.PDXForum={LIM,REASONS,ICONS,RANKS,F,forum,me,isTeam,handleOf,validHandle,setHandle,activeSanction,canPost,createTopic,reply,report,modPost,modTopic,resolvePost,sanction,lift,saveCat,moveCat,delCat,listTopics,catStats,topicStats,openReports,unreadNotes,linkCount,userById,ranks,postCount,rankOf,isNieuw,isVerified,avColor,avatarHtml,setAvatar,clearAvatar,setSig,canEdit,editPost,saveRanks,resetRanks};
})();
