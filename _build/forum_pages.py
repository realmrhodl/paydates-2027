#!/usr/bin/env python3
"""Genereert forum.html en forum-huisregels.html uit de bestaande shell (dashboard.html).
Idempotent. Raakt geen data aan (het forum start leeg; alleen de categorieën staan in forum-store.js)."""
import os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
tpl=open('dashboard.html',encoding='utf-8').read()
ROOT='<div class="pdx-wrap" id="pdxRoot"><div class="pdx-card pdx-card-b pdx-muted">Laden…</div></div>'
SCR='<script>window.PDX_PAGE="dashboard";</script><script src="assets/pdx.js"></script><script src="assets/pdx-account.js"></script>'
assert ROOT in tpl and SCR in tpl
def build(fn,title,desc,page,root,scripts):
    h=tpl.replace('Mijn dashboard | Paydates.nl',title).replace('Jouw Paydates-dashboard.',desc).replace('dashboard.html',fn).replace('data-page="dashboard"','data-page="%s"'%page)
    h=h.replace(ROOT,root).replace(SCR,scripts)
    open(fn,'w',encoding='utf-8').write(h)
FORUM_ROOT='<div class="pdx-wrap fr" id="pdxRoot"><div class="pdx-card pdx-card-b pdx-muted">Laden…</div><noscript><div class="pdx-card pdx-card-b"><h1 class="pdx-h1">Paydates-forum</h1><p class="pdx-sub">Voor het forum is JavaScript nodig. Lees alvast de <a href="forum-huisregels.html">huisregels</a>.</p></div></noscript></div>'
build('forum.html','Forum | Paydates.nl','Het Paydates-forum: stel vragen over adverteren en credits, deel tips en lees mededelingen van het team.','forum',FORUM_ROOT,
 '<script>window.PDX_PAGE="forum";</script><script src="assets/pdx.js"></script><script src="assets/forum-ubb.js"></script><script src="assets/forum-store.js"></script><script src="assets/forum.js"></script>')
RULES=[('fa-user-check','Alleen voor volwassenen','Het forum is voor mensen van 18 jaar en ouder. Adverteerders op Paydates zijn 21 jaar of ouder. Ben je jonger dan 18, gebruik het forum dan niet.'),
('fa-ban','Geen prijzen, seksuele diensten of expliciete inhoud','Het forum is geen advertentieplek. Noem geen prijzen of tarieven voor diensten, bied geen seksuele diensten aan en plaats geen expliciete beschrijvingen of beelden. Wil je adverteren? Plaats dan een <a href="adverteren.html">advertentie</a>.'),
('fa-user-shield','Geen persoonsgegevens en geen doxxing','Deel geen namen, adressen, telefoonnummers, e-mailadressen, foto’s of andere gegevens waaruit iemand te herleiden is. Dat geldt voor anderen én voor jezelf. Leden gebruiken een forumnaam, geen echte naam.'),
('fa-comment-slash','Geen reviews over personen','Noem geen personen, adverteerders of bedrijven bij naam in een ervaring of beoordeling. Over de werking van Paydates, adverteren of veiligheid praten kan wel, zonder iemand aan te wijzen.'),
('fa-triangle-exclamation','Dwang en minderjarigen: nultolerantie','Berichten over dwang, uitbuiting, mensenhandel of minderjarigen worden direct verwijderd en het account wordt geschorst. Meld ze meteen met de knop Melden. Bij direct gevaar bel je <b>112</b>. Anoniem tippen kan bij <b>Meld Misdaad Anoniem: 0800-7000</b>.'),
('fa-handshake','Respectvol blijven','Behandel elkaar met respect. Geen discriminatie, haat, intimidatie of bedreigingen. Je mag het oneens zijn, val de ander niet persoonlijk aan.'),
('fa-image','Avatar en foto’s','Je avatar mag geen herkenbaar gezicht van iemand anders tonen, geen naaktheid of expliciete inhoud en geen contactgegevens (telefoonnummer, e-mailadres, sociale media of een website). Een initiaal of een neutrale afbeelding is prima. Het team kan een avatar verwijderen als die de regels overtreedt.'),
('fa-filter','Geen spam of reclame','Plaats niet steeds hetzelfde bericht, geen reclame voor andere sites of diensten en maximaal 2 links per bericht. Eén onderwerp per topic, in de juiste categorie.')]
rules=''.join('<li class="fr-rule"><span class="fr-ic"><i class="fa %s"></i></span><div><h2>%s</h2><p>%s</p></div></li>'%(i,t,p) for i,t,p in RULES)
RULES_ROOT='''<div class="pdx-wrap fr fr-rules" id="pdxRoot"><nav class="fr-crumbs" aria-label="Kruimelpad"><a href="forum.html">Forum</a> <i class="fa fa-angle-right"></i> <span>Huisregels</span></nav>
<div class="fr-head"><div><h1 class="pdx-h1">Huisregels van het forum</h1><p class="pdx-sub">Zo houden we het forum prettig en veilig. Door te posten ga je akkoord met deze regels.</p></div><div class="fr-head-a"><a class="pdx-btn pd" href="forum.html"><i class="fa fa-comments"></i> Naar het forum</a></div></div>
<ol class="pdx-card fr-rule-list">'''+rules+'''</ol>
<div class="pdx-card pdx-card-b"><h2 class="fr-h2">Melden en gevolgen</h2><p class="pdx-small">Zie je een bericht dat deze regels overtreedt? Gebruik de knop <b>Melden</b> bij het bericht. Het moderatieteam kijkt naar meldingen en niet naar elk bericht vooraf. Afhankelijk van de overtreding verbergen of verwijderen we een bericht, sturen we een waarschuwing of schorsen we een account tijdelijk of permanent van het forum. Bij ernstige overtredingen kunnen we ook de autoriteiten inlichten.</p><p class="pdx-small" style="margin-top:8px">Berichten en meldingen bewaren we zolang dat nodig is voor de moderatie. Lees meer in ons <a href="privacy.html">privacybeleid</a>. Vragen? <a href="contact.html">Neem contact op</a>.</p></div></div>'''
build('forum-huisregels.html','Huisregels forum | Paydates.nl','De huisregels van het Paydates-forum: 18+, geen prijzen of seksuele diensten, geen persoonsgegevens en respectvol blijven.','forum',RULES_ROOT,'<script>window.PDX_PAGE="forum-rules";</script><script src="assets/pdx.js"></script>')
print('ok')
