#!/usr/bin/env python3
"""Genereert cams.html (live cams). Niet via all.sh aanroepen."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from layout import page, crumbs

TITLE = "Live cams | Paydates.nl"
DESC = "Bekijk live cams, los van de escortadvertenties op Paydates.nl. Filter op vrouwen, mannen, trans, stellen of Nederlands/Vlaams."
SEO = """<!-- pd-seo -->
<link rel="canonical" href="https://paydates.nl/cams.html">
<meta property="og:type" content="website"><meta property="og:locale" content="nl_NL">
<meta property="og:url" content="https://paydates.nl/cams.html">
<meta property="og:image" content="https://paydates.nl/img/og/paydates-default.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Live cams | Paydates.nl">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Live cams | Paydates.nl"><meta name="twitter:description" content="Bekijk live cams, los van de escortadvertenties op Paydates.nl. Filter op vrouwen, mannen, trans, stellen of Nederlands/Vlaams."><meta name="twitter:image" content="https://paydates.nl/img/og/paydates-default.jpg">
<!-- /pd-seo -->"""

chips = "".join(
    '<button type="button" class="pd-cams-chip%s" data-cams-g="%s" aria-pressed="%s">%s</button>'
    % ((" on" if k == "all" else ""), k, ("true" if k == "all" else "false"), lbl)
    for k, lbl in (("all", "Alle"), ("f", "Vrouwen"), ("m", "Mannen"), ("s", "Trans"), ("c", "Stellen"))
)

body = """<div class="max-w-[1280px] mx-auto px-3 lg:px-6 py-5">
  %s
  <div class="pd-cams">
    <header class="pd-cams-h">
      <div>
        <h1>Live cams</h1>
        <p class="pd-cams-lead">Bekijk cammers die op dit moment live zijn. Deze sectie staat los van de escortadvertenties op Paydates.</p>
        <div class="pd-cams-sep"><i class="fa fa-video"></i> Geen escortoverzicht &middot; alleen live cams</div>
      </div>
    </header>
    <div id="camsNl" class="pd-cams-nl" hidden></div>
    <div class="pd-cams-bar" data-cams-bar>
      <div class="pd-cams-seg" role="group" aria-label="Filter op soort">%s</div>
      <div class="pd-cams-tools">
        <button type="button" class="pd-cams-chip pd-cams-nlbtn" data-cams-nl aria-pressed="false" aria-label="Alleen cams uit Nederland, België of met Nederlands of Vlaams">Nederlands/Vlaams</button>
        <div class="pd-cams-sort" role="group" aria-label="Sorteren">
          <button type="button" class="on" data-cams-sort="popular" aria-pressed="true">Populair</button>
          <button type="button" data-cams-sort="new" aria-pressed="false">Nieuw</button>
        </div>
        <label class="pd-cams-search"><i class="fa fa-magnifying-glass"></i><input type="search" data-cams-q placeholder="Zoek op naam of tag&hellip;" autocomplete="off" enterkeyhint="search" aria-label="Zoek op naam of tag"></label>
      </div>
    </div>
    <div class="pd-cams-meta"><span id="camsStatus"></span></div>
    <div id="camsEmpty"></div>
    <div id="camsGrid" class="pd-cams-grid" aria-live="polite"></div>
    <div id="camsMore" class="pd-cams-more" hidden><button type="button" data-cams-more>Meer live cams</button></div>
    <aside class="pd-cams-join" aria-labelledby="camsJoinT">
      <div class="pd-cams-join-copy">
        <h2 id="camsJoinT">Zelf geld verdienen met cammen?</h2>
        <ul>
          <li>Je bepaalt zelf wanneer je online bent.</li>
          <li>Je verdient aan tips en tokens van kijkers.</li>
          <li>Aanmelden kan vanaf 18 jaar; bij registratie is een identiteitscontrole verplicht.</li>
        </ul>
      </div>
      <div class="pd-cams-join-cta">
        <a class="pd-cams-cta" data-cams-join href="https://chaturbate.com/in/?tour=NwNd&amp;campaign=dO72t&amp;track=paydates-cammer" target="_blank" rel="sponsored noopener">Aanmelden als cammer</a>
        <p class="pd-cams-join-alt">Liever adverteren als escort of sekswerker? <a href="adverteren.html">Naar Adverteren</a></p>
      </div>
    </aside>
    <p class="pd-cams-disc">Links op deze pagina zijn partnerlinks. Als je via zo&rsquo;n link een account opent, kan Paydates daar een vergoeding voor ontvangen. Dat kost jou niets. Deze sectie is geen onderdeel van de escortadvertenties.</p>
    <noscript><div class="pd-cams-empty"><h2>Live cams</h2><p>Zet JavaScript aan om de live lijst te zien, of ga direct naar de cams.</p><p class="pd-cams-actions"><a class="pd-cams-cta" href="https://chaturbate.com/in/?tour=YSRU&amp;campaign=dO72t&amp;track=paydates-cams" target="_blank" rel="sponsored noopener">Bekijk live cams</a></p></div></noscript>
  </div>
</div>""" % (crumbs([("Cams", None)]), chips)

page("cams.html", TITLE, DESC, body, "cams", scripts='<script src="assets/cams.js"></script>', extra_head=SEO)
print("cams.html geschreven")
