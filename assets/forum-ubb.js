/* Paydates forum — UBB/BBCode-parser en editor. HTML wordt eerst geëscaped; alleen een witte lijst tags komt erdoor. */
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COLORS={'paars':'#7351c0','inkt':'#212529','grijs':'#5d738d','groen':'#2b8a3e','rood':'#c92a2a','oranje':'#b35c00'};
const COLOR_HEX=new Set(Object.values(COLORS));
const SIZES={'klein':'13px','normaal':'14.5px','groot':'18px'};
const SMILE=[[/:-?D/g,'😃'],[/;-?\)/g,'😉'],[/:-?\)/g,'🙂'],[/:-?\(/g,'🙁'],[/:-?P/gi,'😛'],[/:-?o/gi,'😮'],[/&lt;3/g,'❤️']];
function safeHref(u){u=String(u||'').trim().replace(/&amp;/g,'&');if(/^www\./i.test(u))u='https://'+u;if(!/^https?:\/\//i.test(u))return '';try{const x=new URL(u);if(x.protocol!=='http:'&&x.protocol!=='https:')return '';return x.href;}catch(e){return '';}}
function a(href,text){const h=safeHref(href);if(!h)return text||esc(href);return '<a href="'+esc(h)+'" target="_blank" rel="nofollow ugc noopener">'+((text&&text.trim())?text:esc(h.replace(/^https?:\/\//i,'')))+'</a>';}
function linkCount(t){t=String(t||'');let n=0;t.replace(/\[url(?:=[^\]]+)?\][\s\S]*?\[\/url\]/gi,()=>{n++;return '';});
  const rest=t.replace(/\[url(?:=[^\]]+)?\][\s\S]*?\[\/url\]/gi,' ');
  return n+(rest.match(/(https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(com|nl|net|org|eu|be|de|io|xxx|me|co)\b/gi)||[]).length;}
function parse(src,opt){opt=opt||{};const allowUrl=opt.url!==false,allowImg=!!opt.img,sig=!!opt.sig;
  let s=esc(src||'');
  const hold=[];const park=(html)=>{hold.push(html);return '\0H'+(hold.length-1)+'\0';};
  s=s.replace(/\[code\]([\s\S]*?)\[\/code\]/gi,(_,c)=>sig?'':park('<pre class="fr-code"><code>'+c.replace(/^\n/,'').replace(/\n$/,'')+'</code></pre>'));
  function quotes(t,depth){let out='',i=0;
    while(i<t.length){const rest=t.slice(i);const m=rest.match(/^\[quote(?:=([^\]]+))?\]/i);
      if(m){let d=1,j=i+m[0].length;while(j<t.length&&d>0){const r=t.slice(j);const op=r.match(/^\[quote(?:=[^\]]+)?\]/i),cl=r.match(/^\[\/quote\]/i);
        if(op){d++;j+=op[0].length;}else if(cl){d--;if(d>0)j+=cl[0].length;}else j++;}
        if(d===0){const inner=t.slice(i+m[0].length,j);const close=(t.slice(j).match(/^\[\/quote\]/i)||['[/quote]'])[0];
          if(depth>=3) out+=quotes(inner,depth); else{const who=m[1]?'<cite>'+m[1].trim()+' schreef:</cite>':'';out+='<blockquote class="fr-quote">'+who+quotes(inner,depth+1)+'</blockquote>';}
          i=j+close.length;continue;}}
      out+=t[i];i++;}
    return out;}
  if(!sig)s=quotes(s,0);
  if(!sig)s=s.replace(/\[list(?:=1)?\]([\s\S]*?)\[\/list\]/gi,(m,inner)=>{const ol=/^\[list=1\]/i.test(m);const items=inner.split(/\[\*\]/).slice(1).map(i=>'<li>'+i.replace(/^\s+|\s+$/g,'')+'</li>').join('');return ol?'<ol class="fr-ul">'+items+'</ol>':'<ul class="fr-ul">'+items+'</ul>';});
  if(!sig)s=s.replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi,'<details class="fr-spoiler"><summary>Toon spoiler</summary><div>$1</div></details>');
  const simple=[[/\[b\]([\s\S]*?)\[\/b\]/gi,'<strong>$1</strong>'],[/\[i\]([\s\S]*?)\[\/i\]/gi,'<em>$1</em>'],[/\[u\]([\s\S]*?)\[\/u\]/gi,'<u>$1</u>'],[/\[s\]([\s\S]*?)\[\/s\]/gi,'<s>$1</s>']];
  for(let i=0;i<6;i++) simple.forEach(([re,rep])=>{s=s.replace(re,rep);});
  s=s.replace(/\[color=([^\]]+)\]([\s\S]*?)\[\/color\]/gi,(_,c,t)=>{c=c.trim().toLowerCase();const hex=COLORS[c]||(COLOR_HEX.has(c)?c:'');return hex?'<span style="color:'+hex+'">'+t+'</span>':t;});
  s=s.replace(/\[size=([^\]]+)\]([\s\S]*?)\[\/size\]/gi,(_,k,t)=>{const sz=SIZES[k.trim().toLowerCase()];return sz?'<span style="font-size:'+sz+'">'+t+'</span>':t;});
  if(allowUrl){s=s.replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi,(_,h,t)=>a(h,t));s=s.replace(/\[url\]([\s\S]*?)\[\/url\]/gi,(_,h)=>a(h,''));
    s=s.replace(/(^|>)([^<]+)/g,(_,pre,txt)=>pre+txt.replace(/\b((?:https?:\/\/|www\.)[^\s<]+)/gi,m=>{const trail=(m.match(/[.,;:!?)]+$/)||[''])[0];const u=trail?m.slice(0,-trail.length):m;const h=safeHref(u);return h?a(h,esc(u))+trail:m;}));}
  else s=s.replace(/\[url(?:=[^\]]+)?\]([\s\S]*?)\[\/url\]/gi,'$1');
  if(allowImg)s=s.replace(/\[img\]([\s\S]*?)\[\/img\]/gi,(_,h)=>{const u=safeHref(h);return u?'<img class="fr-img" src="'+esc(u)+'" alt="">':'';});
  else s=s.replace(/\[img\][\s\S]*?\[\/img\]/gi,'');
  SMILE.forEach(([re,ch])=>{s=s.replace(re,ch);});
  s=s.replace(/\n/g,'<br>');
  s=s.replace(/\0H(\d+)\0/g,(_,i)=>hold[+i]||'');
  return s;}
function strip(t){return String(t||'').replace(/\[\/?(?:b|i|u|s|code|list(?:=1)?|spoiler|quote(?:=[^\]]+)?|url(?:=[^\]]+)?|img|color=[^\]]+|size=[^\]]+)\]/gi,'').replace(/\[\*\]/g,'');}
function insert(ta,before,after,ph){if(!ta)return;const a=ta.selectionStart,b=ta.selectionEnd;const sel=ta.value.slice(a,b)||ph||'';
  ta.value=ta.value.slice(0,a)+before+sel+after+ta.value.slice(b);const s=a+before.length;ta.focus();ta.setSelectionRange(s,s+sel.length);ta.dispatchEvent(new Event('input',{bubbles:true}));}
const BTNS=[
  {t:'b',icon:'fa-bold',tip:'Vet (Ctrl+B)',wrap:['[b]','[/b]','vet']},
  {t:'i',icon:'fa-italic',tip:'Cursief (Ctrl+I)',wrap:['[i]','[/i]','cursief']},
  {t:'u',icon:'fa-underline',tip:'Onderstrepen (Ctrl+U)',wrap:['[u]','[/u]','']},
  {t:'s',icon:'fa-strikethrough',tip:'Doorhalen',wrap:['[s]','[/s]','']},
  {div:1},
  {t:'quote',icon:'fa-quote-left',tip:'Citaat',wrap:['[quote]','[/quote]','citaat']},
  {t:'url',icon:'fa-link',tip:'Link',fn:'url'},
  {t:'list',icon:'fa-list-ul',tip:'Lijst',wrap:['[list]\n[*]','\n[/list]','item']},
  {t:'code',icon:'fa-code',tip:'Code',wrap:['[code]','[/code]','']},
  {t:'spoiler',icon:'fa-eye-slash',tip:'Spoiler',wrap:['[spoiler]','[/spoiler]','verborgen tekst']},
  {div:1},
  {t:'color',icon:'fa-palette',tip:'Kleur',menu:'color'},
  {t:'size',icon:'fa-text-height',tip:'Grootte',menu:'size'},
  {t:'smile',icon:'fa-face-smile',tip:'Smiley',menu:'smile'},
  {t:'help',icon:'fa-circle-question',tip:'UBB-hulp',fn:'help'}
];
const HELP='<div class="fr-ubb-help"><h3>Opmaak met UBB</h3><p>Selecteer tekst en klik op een knop, of typ de codes zelf.</p><table><tr><td>[b]tekst[/b]</td><td><strong>vet</strong></td></tr><tr><td>[i]tekst[/i]</td><td><em>cursief</em></td></tr><tr><td>[u]tekst[/u]</td><td><u>onderstrepen</u></td></tr><tr><td>[s]tekst[/s]</td><td><s>doorhalen</s></td></tr><tr><td>[quote=naam]…[/quote]</td><td>citaat</td></tr><tr><td>[url=https://…]tekst[/url]</td><td>link (max. 2 per bericht)</td></tr><tr><td>[list][*]item[/list]</td><td>lijst · [list=1] voor nummers</td></tr><tr><td>[code]…[/code]</td><td>code, zonder opmaak</td></tr><tr><td>[spoiler]…[/spoiler]</td><td>verborgen tekst</td></tr><tr><td>[color=paars]…[/color]</td><td>paars, inkt, grijs, groen, rood of oranje</td></tr><tr><td>[size=groot]…[/size]</td><td>klein, normaal of groot</td></tr></table><p>Afbeeldingen met [img] zijn niet toegestaan. Smileys: :) :D ;) :( :P :o</p></div>';
function editorHtml(id,rows,ph,cls){return '<div class="fr-ed" data-ed="'+id+'"><div class="fr-ed-bar" role="toolbar" aria-label="Opmaak">'+BTNS.map(b=>b.div?'<span class="fr-ed-div"></span>':b.menu?`<div class="fr-ed-drop"><button type="button" class="fr-ed-b" data-m="${b.t}" title="${b.tip}" aria-label="${b.tip}" aria-haspopup="true"><i class="fa ${b.icon}"></i></button><div class="fr-ed-menu" hidden></div></div>`:`<button type="button" class="fr-ed-b" data-t="${b.t}" title="${b.tip}" aria-label="${b.tip}"><i class="fa ${b.icon}"></i></button>`).join('')+'</div><div class="fr-ed-tabs" role="tablist"><button type="button" class="on" data-ed-tab="schrijven" aria-selected="true">Schrijven</button><button type="button" data-ed-tab="voorbeeld" aria-selected="false">Voorbeeld</button></div><textarea class="pdx-in" id="'+id+'" rows="'+(rows||6)+'" placeholder="'+(ph||'')+'"></textarea><div class="fr-ed-preview fr-body" hidden></div><div class="fr-count pdx-xs" id="'+id+'C"></div></div>';}
function bind(root,opt){opt=opt||{};const wrap=typeof root==='string'?document.querySelector(root):root;if(!wrap)return;const ta=wrap.querySelector('textarea');const prev=wrap.querySelector('.fr-ed-preview');const bar=wrap.querySelector('.fr-ed-bar');
  const closeMenus=()=>wrap.querySelectorAll('.fr-ed-menu').forEach(m=>m.hidden=true);
  function doUrl(){const sel=ta.value.slice(ta.selectionStart,ta.selectionEnd);const href=prompt('Adres van de link (https://…):',/^https?:\/\//i.test(sel)?sel:'https://');if(!href)return;const h=safeHref(href);if(!h){alert('Alleen links die met http:// of https:// beginnen.');return;}const text=sel&&!/^https?:\/\//i.test(sel)?sel:prompt('Tekst van de link (optioneel):','')||h;insert(ta,'[url='+h+']','[/url]',text);}
  function help(){const d=document.createElement('div');d.className='pdx-modal';d.innerHTML='<div role="dialog" aria-modal="true" style="max-width:520px"><div class="pdx-card-h" style="border-radius:.6rem .6rem 0 0"><span>UBB-hulp</span><button type="button" class="pdx-btn sm" data-x aria-label="Sluiten">✕</button></div><div class="pdx-card-b">'+HELP+'</div></div>';document.body.appendChild(d);const close=()=>d.remove();d.onclick=e=>{if(e.target===d)close();};d.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);}
  bar.addEventListener('click',e=>{
    const drop=e.target.closest('.fr-ed-drop');const btn=e.target.closest('.fr-ed-b');if(!btn)return;
    if(btn.dataset.m){const menu=btn.nextElementSibling;const open=!menu.hidden;closeMenus();if(open)return;menu.hidden=false;
      if(btn.dataset.m==='color')menu.innerHTML=Object.keys(COLORS).map(k=>`<button type="button" data-wrap="[color=${k}]|[/color]" style="color:${COLORS[k]}"><i class="fa fa-circle"></i> ${k}</button>`).join('');
      if(btn.dataset.m==='size')menu.innerHTML=Object.keys(SIZES).map(k=>`<button type="button" data-wrap="[size=${k}]|[/size]">${k}</button>`).join('');
      if(btn.dataset.m==='smile')menu.innerHTML=[':) :D ;) :( :P :o'].join(' ').split(' ').map(s=>`<button type="button" data-ins="${s}">${parse(s)}</button>`).join('');
      return;}
    const spec=BTNS.find(x=>x.t===btn.dataset.t);if(!spec)return;
    if(spec.fn==='url')return doUrl();if(spec.fn==='help')return help();
    if(spec.wrap)insert(ta,spec.wrap[0],spec.wrap[1],spec.wrap[2]);
  });
  wrap.addEventListener('click',e=>{const w=e.target.closest('[data-wrap]');const ins=e.target.closest('[data-ins]');
    if(w){const [a,b]=w.dataset.wrap.split('|');insert(ta,a,b,'');closeMenus();}
    if(ins){insert(ta,ins.dataset.ins,'','');closeMenus();}});
  document.addEventListener('click',e=>{if(!wrap.contains(e.target))closeMenus();});
  ta.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();if(k==='b'){e.preventDefault();insert(ta,'[b]','[/b]','vet');}if(k==='i'){e.preventDefault();insert(ta,'[i]','[/i]','cursief');}if(k==='u'){e.preventDefault();insert(ta,'[u]','[/u]','');}});
  wrap.querySelectorAll('[data-ed-tab]').forEach(b=>b.onclick=()=>{const v=b.dataset.edTab;wrap.querySelectorAll('[data-ed-tab]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b);});
    const show=v==='voorbeeld';ta.hidden=show;prev.hidden=!show;if(show)prev.innerHTML=ta.value.trim()?parse(ta.value,opt):'<span class="pdx-muted">Nog niets om weer te geven.</span>';});
  return {ta,parse:()=>parse(ta.value,opt),value:()=>ta.value};}
window.PDXUbb={parse,linkCount,strip,esc,safeHref,insert,editorHtml,bind,COLORS,SIZES,HELP};
})();
