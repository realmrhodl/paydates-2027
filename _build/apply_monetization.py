#!/usr/bin/env python3
"""V2-verdienmodel op adverteren.html (idempotent, tussen markers). Draait in all.sh na pages3/pages4.
Model: plaatsen is gratis; extra zichtbaarheid is prepaid (credits vooraf, 10 cr = EUR 1, of 1x omhoog via bellen/SMS EUR 2).
VIP is een eenmalige aankoop (300 cr, 7 dagen zichtbaar). Auto-omhoog gaat van saldo. Beheer in Admin -> Betalingen & tarieven."""
import os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=os.path.join(R,'adverteren.html')
TIERS='''<!-- PDX-MODEL -->
 <section class="adv-sec" id="prijzen"><h2>Prijzen</h2>
  <p class="lead">10 credits = € 1. Credits verlopen niet. Geen abonnement.</p>
  <table class="adv-price"><thead><tr><th>Wat</th><th>Prijs</th></tr></thead><tbody>
   <tr><td>Plaatsen</td><td>Gratis</td></tr>
   <tr><td>1× omhoog<span class="muted">In Nederland ook via bellen of sms, zonder saldo</span></td><td>20 credits · € 2</td></tr>
   <tr><td>Bundel 10× omhoog<span class="muted">Inzetten wanneer je wilt</span></td><td>150 credits · € 15</td></tr>
   <tr><td>Automatisch omhoog<span class="muted">Van je saldo; stopt als het saldo op is of als je het uitzet</span></td><td>15 credits / dag · € 1,50</td></tr>
   <tr id="vip"><td id="top-plaatsing">VIP-plaatsing<span class="muted">Eenmalig, 7 dagen: gouden kader, VIP-rij, stories en dagelijkse gratis bump</span></td><td>300 credits · € 30</td></tr>
   <tr><td>Creditbundels<span class="muted">Bonus bij grotere bundels</span></td><td>vanaf € 50</td></tr>
  </tbody></table>
  <p class="more"><a href="credits.html" class="text-pd font-semibold">Credits kopen</a> · <a href="#bedrijf" class="text-pd">Bedrijfspakketten</a></p>
 </section>
<!-- /PDX-MODEL -->
'''
BEDRIJF='''<!-- PDX-BEDRIJF -->
  <details class="faq" id="bedrijf"><summary>Agencies, clubs en bedrijven</summary>
   <div class="faq-body">
    <span id="bedrijf-clubs" class="sr-only">Clubs</span>
    <p>Eén bedrijfsaccount voor al je profielen of je locatie, met één factuur per maand. We controleren KvK en vergunning.</p>
    <div class="gseg gseg-2 pd-pkg-seg adv-seg" role="tablist" aria-label="Soort pakket">
     <button type="button" role="tab" class="on" id="pdPkgAgencyBtn" aria-controls="pdPkgAgency" aria-selected="true" data-pkg="agency">Agency</button>
     <button type="button" role="tab" id="pdPkgClubsBtn" aria-controls="pdPkgClubs" aria-selected="false" data-pkg="clubs">Clubs</button>
    </div>
    <div id="pdPkgAgency" role="tabpanel" data-pkg-panel="agency" aria-labelledby="pdPkgAgencyBtn">
     <table class="adv-pkg"><tbody>
      <tr><td>Agency S<span class="muted">tot 10 profielen, bedrijfslabel</span></td><td>€ 99 / mnd</td></tr>
      <tr><td>Agency M<span class="muted">tot 30 profielen, 30× omhoog incl.</span></td><td>€ 249 / mnd</td></tr>
      <tr><td>Agency L<span class="muted">onbeperkt, 1 VIP ad per dag incl.</span></td><td>€ 499 / mnd</td></tr>
     </tbody></table>
     <p><a href="register.html?type=bedrijf" class="text-pd font-semibold">Agency aanmelden</a> · <a href="agency.html" class="text-pd">Naar agencies</a></p>
    </div>
    <div id="pdPkgClubs" role="tabpanel" data-pkg-panel="clubs" aria-labelledby="pdPkgClubsBtn" hidden>
     <table class="adv-pkg"><tbody>
      <tr><td>Club Basic<span class="muted">clubprofiel, adres en openingstijden</span></td><td>gratis</td></tr>
      <tr><td>Club Premium<span class="muted">foto’s, statistieken, hoger in je provincie</span></td><td>€ 49 / mnd</td></tr>
      <tr><td>Club Spotlight<span class="muted">bovenaan de seksclubs-pagina en je provincie</span></td><td>€ 99 / mnd</td></tr>
     </tbody></table>
     <p><a href="register.html?type=bedrijf" class="text-pd font-semibold">Club aanmelden</a> · <a href="seksclubs.html" class="text-pd">Naar seksclubs</a></p>
    </div>
    <p>Prijzen excl. 21% btw.</p>
   </div>
  </details>
  <script>
  (function(){
    var root=document.getElementById('bedrijf');
    function show(k){
      if(!root) return;
      root.querySelectorAll('[data-pkg]').forEach(function(b){var on=b.getAttribute('data-pkg')===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
      root.querySelectorAll('[data-pkg-panel]').forEach(function(p){p.hidden=p.getAttribute('data-pkg-panel')!==k;});
    }
    if(root){root.querySelectorAll('[data-pkg]').forEach(function(b){b.addEventListener('click',function(){show(b.getAttribute('data-pkg'));});});}
    function openHash(){
      var h=(location.hash||'').replace('#','');
      if(!h) return;
      var el=document.getElementById(h);
      if(!el) return;
      var d=el.closest('details');
      if(el.tagName==='DETAILS') d=el;
      if(d) d.open=true;
      var target=el;
      if(h==='bedrijf-clubs' || h==='bedrijf'){
        if(h==='bedrijf-clubs') show('clubs');
        else show('agency');
        if(root) target=root;
      }
      requestAnimationFrame(function(){ target.scrollIntoView({block:'start'}); });
    }
    openHash();
    window.addEventListener('hashchange',openHash);
    window.addEventListener('load',function(){ openHash(); setTimeout(openHash,120); });
  })();
  </script>
<!-- /PDX-BEDRIJF -->'''

C=os.path.join(R,'credits.html')
CARDS='<!-- PDX-CR-MODEL --><div class="cr-use"><div class="flex items-center justify-between gap-2"><span class="cr-ic"><i class="fa fa-layer-group"></i></span><span class="cr-cost"><i class="fa fa-coins text-gold"></i> 150</span></div><div class="font-semibold text-[#212529] mt-3">10× omhoog</div><p class="text-[12px] text-ink-muted mt-1 leading-snug">Bundel van tien bumps, zelf in te zetten wanneer je wilt.</p><div class="text-[11px] text-ink-soft mt-2">≈ € 15 (25% voordeel)</div></div><div class="cr-use"><div class="flex items-center justify-between gap-2"><span class="cr-ic"><i class="fa fa-rotate"></i></span><span class="cr-cost"><i class="fa fa-coins text-gold"></i> 15 / dag</span></div><div class="font-semibold text-[#212529] mt-3">Automatisch omhoog</div><p class="text-[12px] text-ink-muted mt-1 leading-snug">Elke dag op jouw tijdstip bovenaan, van je prepaid saldo. Stopt als je saldo op is of als je het uitzet.</p><div class="text-[11px] text-ink-soft mt-2">≈ € 1,50 per dag</div></div><!-- /PDX-CR-MODEL -->'
def credits():
    s=open(C,encoding='utf-8').read()
    if '<!-- PDX-CR-CALM -->' in s:
        s=s.replace('Credits kopen – boost, TOP &amp; VIP | Paydates.nl','Credits kopen – prepaid omhoog en VIP | Paydates.nl')
        s=s.replace('Credits kopen – boost, TOP & VIP | Paydates.nl','Credits kopen – prepaid omhoog en VIP | Paydates.nl')
        open(C,'w',encoding='utf-8').write(s)
        print('credits.html: rustige layout, kaarten niet teruggezet')
        return
    s=s.replace('Credits kopen – boost, TOP &amp; VIP | Paydates.nl','Credits kopen – prepaid omhoog en VIP | Paydates.nl')
    s=s.replace('Credits kopen – boost, TOP & VIP | Paydates.nl','Credits kopen – prepaid omhoog en VIP | Paydates.nl')
    oldd='Koop credits op Paydates.nl om je advertentie te boosten, TOP of VIP te worden en toegang te krijgen tot de drukke chatrooms.'
    newd='Koop credits vooraf op Paydates.nl. Zet je advertentie omhoog of koop een VIP-plaatsing per keer. Credits verlopen niet.'
    s=s.replace(oldd,newd)
    s=re.sub(r'<!-- PDX-CR-MODEL -->.*?<!-- /PDX-CR-MODEL -->','',s,flags=re.S)
    s=s.replace('Zet je advertentie direct weer bovenaan de lijst.</p>','Zet je advertentie direct weer bovenaan de lijst. Zonder credits: 1× bellen of sms (€ 2).</p>')
    k='<div class="font-semibold text-[#212529] mt-3">Extra video</div>'
    if k not in s or '≈ € 2</div>' not in s[s.find(k):]:
        print('credits.html: Extra video-kaart niet gevonden, overgeslagen'); open(C,'w',encoding='utf-8').write(s); return
    i=s.index(k)
    # einde van de Extra video-kaart: na de laatste div van die kaart
    j=s.index('≈ € 2</div>',i)+len('≈ € 2</div>')
    assert s.startswith('</div>',j); j+=6
    s=s[:j]+CARDS+s[j:]
    open(C,'w',encoding='utf-8').write(s)
def bridge():
    a=os.path.join(R,'advertentie.html');s=open(a,encoding='utf-8').read()
    if 'assets/ad-bridge.js' not in s:
        s=s.replace('<script src="assets/data.js"></script>','<script src="assets/data.js"></script>\n<script src="assets/ad-bridge.js"></script>',1)
        open(a,'w',encoding='utf-8').write(s)
def run():
    bridge()
    credits()
    s=open(P,encoding='utf-8').read()
    s=re.sub(r'<!-- PDX-MODEL -->.*?<!-- /PDX-MODEL -->\n?','',s,flags=re.S)
    m=re.search(r'<section[^>]*id="betalen"',s)
    if not m: print('adverteren.html: #betalen niet gevonden, overgeslagen'); return
    i=s.rindex('\n',0,m.start())+1
    s=s[:i]+TIERS+s[i:]
    if '<!-- PDX-BEDRIJF -->' in s: s=re.sub(r'<!-- PDX-BEDRIJF -->.*?<!-- /PDX-BEDRIJF -->',lambda m:BEDRIJF,s,flags=re.S)
    else: s=re.sub(r'<section[^>]*id="bedrijf"[^>]*>.*?</section>|<details[^>]*id="bedrijf"[^>]*>.*?</details>',lambda m:BEDRIJF,s,count=1,flags=re.S)
    open(P,'w',encoding='utf-8').write(s)
if __name__=='__main__': run(); print('adverteren.html: verdienmodel')
