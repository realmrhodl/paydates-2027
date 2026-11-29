#!/usr/bin/env python3
"""Pornsterren-hub en detailpagina's (data-gedreven via pornstars.json).
Patcht ook footer (mobiele steden-accordion + Pornsterren-link) en interne links.
Idempotent. Gebruikt woordenboek-pse.html als chrome-donor (geen layout.page(),
die een verouderde footer schrijft).
"""
import json, os, re, html as H, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = H.escape
DATA = json.load(open(os.path.join(os.path.dirname(__file__), 'pornstars.json'), encoding='utf-8'))
DONOR_NAME = 'woordenboek-pse.html'
MARKER = 'pd-pornsterren'
BASE = 'https://paydates.nl'


def _esc_attr(s):
    return E(s, quote=True)


def set_head(html, *, title, desc, page, og_image=None, jsonld=''):
    html = re.sub(r'<title>.*?</title>', f'<title>{_esc_attr(title)}</title>', html, count=1, flags=re.S)
    def meta(attr, key, val, s):
        return re.sub(
            r'(<meta\s+%s="%s"\s+content=")[^"]*' % (attr, re.escape(key)),
            lambda m: m.group(1) + _esc_attr(val),
            s, count=1)
    html = meta('name', 'description', desc, html)
    html = meta('property', 'og:title', title, html)
    html = meta('property', 'og:description', desc, html)
    html = meta('name', 'twitter:title', title, html)
    html = meta('name', 'twitter:description', desc, html)
    html = meta('name', 'theme-color', '#7351c0', html)
    html = re.sub(r'<link rel="canonical" href="[^"]*"',
                  f'<link rel="canonical" href="{BASE}/{page}">', html, count=1)
    html = meta('property', 'og:url', f'{BASE}/{page}', html)
    if og_image:
        absu = og_image if og_image.startswith('http') else f'{BASE}/{og_image.lstrip("/")}'
        html = meta('property', 'og:image', absu, html)
        html = meta('name', 'twitter:image', absu, html)
        html = meta('property', 'og:image:alt', title, html)
        # drop stale width/height; seo_meta vult ze opnieuw
        html = re.sub(r'<meta property="og:image:width" content="[^"]*">', '', html)
        html = re.sub(r'<meta property="og:image:height" content="[^"]*">', '', html)
    html = re.sub(r'(<body[^>]*)\s+data-page="[^"]*"', r'\1', html, count=1)
    html = html.replace('<body ', '<body data-page="pornsterren" ', 1)
    if jsonld:
        html = html.replace('</head>', jsonld + '\n</head>', 1)
    return html


def wrap(body, *, title, desc, page, og_image=None, jsonld=''):
    donor = open(os.path.join(ROOT, DONOR_NAME), encoding='utf-8').read()
    start = donor.find('<div class="max-w-[1100px] mx-auto px-3 lg:px-6 py-5">')
    foot = donor.find('<!-- FOOTER -->')
    if start < 0 or foot < 0:
        raise SystemExit('pornstars: donor chrome niet gevonden in %s' % DONOR_NAME)
    html = donor[:start] + body + '\n' + donor[foot:]
    return set_head(html, title=title, desc=desc, page=page, og_image=og_image, jsonld=jsonld)


def crumbs(*parts):
    # parts: (href or None, label)
    out = ['<nav class="crumbs flex flex-wrap items-center gap-1.5" aria-label="Broodkruimel">',
           '<a href="index.html"><i class="fa fa-house"></i></a>']
    for href, label in parts:
        out.append('<i class="fa fa-angle-right text-[9px] text-ink-soft"></i>')
        if href:
            out.append(f'<a href="{_esc_attr(href)}">{E(label)}</a>')
        else:
            out.append(f'<span class="text-ink">{E(label)}</span>')
    out.append('</nav>')
    return ''.join(out)


def jsonld_script(obj):
    return '<script type="application/ld+json">%s</script>' % json.dumps(obj, ensure_ascii=False, separators=(',', ':'))


def cta():
    return '''
<aside class="mt-8 rounded-lg border border-line bg-[#7351c00d] p-5">
  <h2 class="text-[18px] font-bold text-[#212529]">Ben jij pornoster?</h2>
  <p class="text-[14px] text-ink-muted mt-1 leading-relaxed">Bied je ook escort of een pornstar experience (PSE) aan? Plaats je advertentie op Paydates.nl.</p>
  <a href="adverteren.html" class="btn btn-pd mt-3 inline-flex"><i class="fa fa-plus"></i> Adverteer je escort- of PSE-aanbod</a>
</aside>'''


def sidebar(star=None):
    items = [
        ('pornsterren.html', 'fa-clapperboard', 'Alle pornsterren'),
        ('woordenboek-pse.html', 'fa-book-open', 'Wat is PSE?'),
        ('woordenboek-escort.html', 'fa-book', 'Wat is escort?'),
        ('videos.html', 'fa-play', "Video's"),
        ('nieuws.html', 'fa-newspaper', 'Nieuws & interviews'),
        ('adverteren.html', 'fa-rectangle-ad', 'Adverteren'),
    ]
    lis = ''.join(
        f'<li><a href="{h}" class="flex items-center gap-2 px-2 py-2 rounded hover:bg-[#7351c017] hover:text-pd"><i class="fa {ic} w-4 text-pd text-center"></i>{E(t)}</a></li>'
        for h, ic, t in items)
    extra = ''
    if star:
        links = ''.join(
            f'<li><a href="{_esc_attr(c["href"])}" class="flex gap-2 px-2 py-2 rounded hover:bg-[#7351c017] min-w-0"><span class="min-w-0 leading-snug">{E(c["title"])}</span></a></li>'
            for c in star.get('contents') or [])
        if links:
            extra = f'<div class="block"><div class="block-h">Op Paydates</div><ul class="p-2 text-[13px]">{links}</ul></div>'
    return f'''<aside class="space-y-3">
{extra}
<div class="block"><div class="block-h">Verder kijken</div><ul class="p-2 text-[13px]">{lis}</ul></div>
</aside>'''


def content_card(c):
    kind = 'Interview' if c['type'] == 'interview' else 'Video'
    img = c.get('image') or c.get('thumb') or ''
    date = f'<span class="block text-[11px] text-ink-muted mt-0.5">{E(c["date"])}</span>' if c.get('date') else ''
    return f'''<a href="{_esc_attr(c["href"])}" class="flex gap-3 group min-w-0 p-3 rounded-lg border border-line hover:border-pd bg-white">
  <img src="{_esc_attr(img)}" alt="" width="160" height="100" loading="lazy" decoding="async" class="w-28 sm:w-40 h-20 rounded object-cover shrink-0 bg-pd-lighter">
  <span class="min-w-0"><span class="text-[11px] font-bold uppercase tracking-wider text-pd">{kind}</span>
  <span class="block text-[14px] font-semibold text-[#212529] leading-snug mt-0.5 group-hover:text-pd">{E(c["title"])}</span>{date}</span>
</a>'''


def hub_body():
    hub = DATA['hub']
    cards = []
    for s in DATA['stars']:
        img = s.get('image') or ''
        cards.append(f'''<a href="{_esc_attr(s["file"])}" class="pd-ps-card group block bg-white rounded-lg overflow-hidden shadow-block hover:shadow-pill min-w-0">
  <img src="{_esc_attr(img)}" alt="{_esc_attr(s.get("image_alt") or s["name"])}" width="640" height="400" loading="lazy" decoding="async" class="w-full aspect-[16/10] object-cover bg-pd-lighter">
  <div class="p-4">
    <div class="text-[11px] font-bold uppercase tracking-wider text-pd">{E(s.get("role") or "Pornoster")}</div>
    <h2 class="text-[18px] font-bold text-[#212529] mt-0.5 group-hover:text-pd">{E(s["name"])}</h2>
    <p class="text-[13px] text-ink-muted mt-1 leading-relaxed">{E(s.get("card_summary") or "")}</p>
    <span class="inline-flex items-center gap-1 mt-3 text-[13px] font-semibold text-pd">Bekijk pagina <i class="fa fa-angle-right"></i></span>
  </div>
</a>''')
    grid = '<div class="pd-ps-grid mt-5">' + ''.join(cards) + '</div>'
    body = f'''<div class="max-w-[1100px] mx-auto px-3 lg:px-6 py-5">
{crumbs((None, hub['h1']))}
<div class="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-4 mt-3">
<article class="block p-5 sm:p-8 min-w-0">
  <div class="text-[11px] font-bold uppercase tracking-wider text-pd"><i class="fa fa-clapperboard mr-1"></i>Paydates</div>
  <h1 class="text-[26px] sm:text-[30px] font-bold text-[#212529] leading-tight mt-1">{E(hub['h1'])}</h1>
  <div class="prose-pd mt-4">
    <p>Op Paydates.nl verzamelen we interviews, video's en andere pagina's van pornsterren. Sommige pornsterren in Nederland werken ook als escort of bieden een pornstar experience (PSE) aan. Dat is geen vast gegeven: of iemand boekbaar is, en tegen welke voorwaarden, zie je alleen in een actuele advertentie.</p>
    <p>We beginnen dit overzicht met pornsterren die al op Paydates staan, bijvoorbeeld in een interview of in video's. Er komen pagina's bij zodra er meer te tonen is vanuit de site zelf.</p>
    <h2>Wat is een pornstar experience (PSE)?</h2>
    <p>Een <a href="woordenboek-pse.html">pornstar experience (PSE)</a> is een afspraak in de stijl van een pornofilm. Wat iemand aanbiedt, staat onder <b>Mogelijkheden</b> in de advertentie. Zie ook <a href="woordenboek-escort.html">escort</a>.</p>
    <h2>Pornsterren op Paydates</h2>
  </div>
  {grid}
  <div class="prose-pd mt-6">
    <h2>Kan ik een pornoster boeken als escort?</h2>
    <p>Alleen als die persoon daar een actuele advertentie voor heeft. Een interview of video op Paydates is geen boeking. Kijk in de advertentie voor beschikbaarheid, plaats en voorwaarden.</p>
  </div>
  {cta()}
</article>
{sidebar()}
</div></div>'''
    return body


def star_body(star):
    facts = ''.join(f'<p>{E(f)}</p>' for f in star.get('facts') or [])
    cards = ''.join(content_card(c) for c in star.get('contents') or [])
    same = star.get('same_as') or []
    same_html = ''
    if same:
        lis = ''.join(
            f'<li><a href="{_esc_attr(x["url"])}" target="_blank" rel="noopener nofollow" class="text-pd font-semibold inline-flex items-center gap-1 min-h-10">{E(x["label"])} <i class="fa fa-arrow-up-right-from-square text-[9px]"></i></a></li>'
            for x in same)
        same_html = f'''<h2>Links uit het interview</h2>
    <p>In het interview van 28 maart 2025 staan ook deze links naar haar eigen website en profielen. We nemen ze hier over zoals ze daar stonden; we controleren ze niet doorlopend.</p>
    <ul class="pd-ps-ext">{lis}</ul>'''
    note = star.get('listing_note') or ''
    cap = star.get('image_caption') or ''
    body = f'''<div class="max-w-[1100px] mx-auto px-3 lg:px-6 py-5">
{crumbs(('pornsterren.html', 'Pornsterren'), (None, star['name']))}
<div class="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-4 mt-3">
<article class="block p-5 sm:p-8 min-w-0">
  <div class="text-[11px] font-bold uppercase tracking-wider text-pd"><i class="fa fa-clapperboard mr-1"></i>{E(star.get("role") or "Pornoster")}</div>
  <h1 class="text-[26px] sm:text-[30px] font-bold text-[#212529] leading-tight mt-1">{E(star["name"])}</h1>
  <figure class="mt-4 rounded-lg overflow-hidden bg-pd-lighter">
    <img src="{_esc_attr(star["image"])}" alt="{_esc_attr(star.get("image_alt") or star["name"])}" width="1164" height="860" fetchpriority="high" decoding="async" class="w-full aspect-[16/10] sm:aspect-[16/9] object-cover">
    <figcaption class="text-[12px] text-ink-muted px-3 py-2">{E(cap)}</figcaption>
  </figure>
  <div class="prose-pd mt-4">
    <p>{E(star["name"])} is een pornoster. Op Paydates.nl staan een interview en video's van haar. Hieronder staat wat er op deze site over haar te vinden is.</p>
    {facts}
    <h2>Escort en PSE</h2>
    <p>{E(note)}</p>
    <p>In het algemeen geldt: sommige pornsterren bieden ook <a href="woordenboek-escort.html">escort</a> of een <a href="woordenboek-pse.html">pornstar experience (PSE)</a> aan. Dat zie je alleen in een actuele advertentie, niet automatisch omdat iemand pornoster is.</p>
    <h2>Op Paydates</h2>
  </div>
  <div class="mt-3 space-y-2">{cards}</div>
  <div class="prose-pd mt-6">{same_html}</div>
  {cta()}
</article>
{sidebar(star)}
</div></div>'''
    return body


def star_jsonld(star):
    same = [x['url'] for x in star.get('same_as') or []]
    person = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        'name': star['name'],
        'url': f"{BASE}/{star['file']}",
        'jobTitle': star.get('role') or 'Pornoster',
    }
    if star.get('image'):
        person['image'] = f"{BASE}/{star['image']}"
    if same:
        person['sameAs'] = same
    crumbs = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': BASE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Pornsterren', 'item': f'{BASE}/pornsterren.html'},
            {'@type': 'ListItem', 'position': 3, 'name': star['name'], 'item': f"{BASE}/{star['file']}"},
        ]
    }
    return jsonld_script(person) + '\n' + jsonld_script(crumbs)


def hub_jsonld():
    items = []
    for i, s in enumerate(DATA['stars'], 1):
        items.append({
            '@type': 'ListItem',
            'position': i,
            'url': f"{BASE}/{s['file']}",
            'name': s['name'],
        })
    col = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        'name': DATA['hub']['h1'],
        'url': f"{BASE}/{DATA['hub']['file']}",
        'description': DATA['hub']['description'],
        'mainEntity': {'@type': 'ItemList', 'itemListElement': items, 'numberOfItems': len(items)},
    }
    crumbs = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': BASE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Pornsterren', 'item': f"{BASE}/{DATA['hub']['file']}"},
        ]
    }
    return jsonld_script(col) + '\n' + jsonld_script(crumbs)


def write_pages():
    hub = DATA['hub']
    path = os.path.join(ROOT, hub['file'])
    html = wrap(hub_body(), title=hub['title'], desc=hub['description'], page=hub['file'], jsonld=hub_jsonld())
    open(path, 'w', encoding='utf-8').write(html)
    n = 1
    for s in DATA['stars']:
        html = wrap(
            star_body(s),
            title=s['title'],
            desc=s['description'],
            page=s['file'],
            og_image=s.get('image'),
            jsonld=star_jsonld(s),
        )
        open(os.path.join(ROOT, s['file']), 'w', encoding='utf-8').write(html)
        n += 1
    print('pornstars: %d pagina\'s geschreven' % n)


# ----- footer + interne links -----

CITY_RE = re.compile(
    r'(<section class="border-b border-line bg-body-light">\s*'
    r'<div class="max-w-\[1920px\] mx-auto px-3 lg:px-6 py-8">\s*'
    r'<div class="flex items-end justify-between gap-3 mb-4">\s*'
    r'<h2 class="text-\[15px\] font-semibold text-\[#212529\]">Escorts &amp; paydates per stad</h2>\s*'
    r'(<a href="locaties\.html"[^>]*>Alle locaties <i class="fa fa-angle-right"></i></a>)\s*'
    r'</div>\s*'
    r'(<ul class="grid[^"]*">)(.*?)(</ul>)\s*'
    r'</div>\s*</section>)',
    re.S,
)

VID_RE = re.compile(
    r'(<li><a href="videos\.html" class="hover:text-pd">Video\'s</a></li>)'
    r'(?!<li><a href="pornsterren\.html")'
)


def _city_repl(m):
    ul_open, inner, ul_close = m.group(3), m.group(4), m.group(5)
    n = len(re.findall(r'<li>', inner))
    loc = m.group(2)
    return (
        f'<section class="border-b border-line bg-body-light pd-foot-cities">\n'
        f'    <div class="max-w-[1920px] mx-auto px-3 lg:px-6 py-8">\n'
        f'      <div class="flex items-end justify-between gap-3 mb-3">\n'
        f'        <h2 class="text-[15px] font-semibold text-[#212529]">Escorts &amp; paydates per stad</h2>\n'
        f'        {loc}\n'
        f'      </div>\n'
        f'      <details class="pd-foot-acc">\n'
        f'        <summary class="pd-foot-acc-sum"><span class="pd-foot-acc-closed">{n} steden tonen</span><span class="pd-foot-acc-open">{n} steden verbergen</span></summary>\n'
        f'        {ul_open}{inner}{ul_close}\n'
        f'      </details>\n'
        f'    </div>\n'
        f'  </section>'
    )


def patch_footer(s):
    if 'class="pd-foot-acc"' not in s and 'pd-foot-acc' not in s:
        s2, n = CITY_RE.subn(_city_repl, s, count=1)
        if n:
            s = s2
    if 'pornsterren.html' not in s[s.find('Ontdekken'):s.find('Ontdekken')+4000] if 'Ontdekken' in s else True:
        # still try the videos insert even if Ontdekken window missed
        pass
    # Insert Pornsterren after Video's in footer Ontdekken, once
    def add_ps(text):
        # only in footer
        i = text.find('<!-- FOOTER -->')
        if i < 0:
            i = text.find('<footer')
        if i < 0:
            return text
        head, foot = text[:i], text[i:]
        if 'href="pornsterren.html"' in foot:
            return text
        foot2, n = VID_RE.subn(
            r'\1<li><a href="pornsterren.html" class="hover:text-pd">Pornsterren</a></li>',
            foot, count=1)
        return head + (foot2 if n else foot)
    return add_ps(s)


INTERVIEW = 'blog-een-exclusief-interview-met-pornoster-romy-indy.html'
VIDEO_LINKS = {
    'video-661-romy-indy-wordt-geneukt-door-een-pik-van-35-cm.html':
        '<h1 class="text-[18px] sm:text-[22px] font-bold text-[#212529] leading-snug mt-3">Romy Indy wordt geneukt door een pik van 35 cm</h1>',
    'video-764-diep-in-romy-indy.html':
        '<h1 class="text-[18px] sm:text-[22px] font-bold text-[#212529] leading-snug mt-3">Diep in Romy Indy</h1>',
}

BOX_INTERVIEW = (
    '<!-- pd-pornsterren -->'
    '<p class="mt-3 text-[13px] leading-relaxed rounded-lg border border-line bg-[#7351c00d] px-3 py-2.5">'
    '<a href="pornster-romy-indy.html" class="text-pd font-semibold">Romy Indy in Pornsterren</a>'
    ' — interview, video\'s en wat er op Paydates over haar staat.</p>'
    '<!-- /pd-pornsterren -->'
)

BOX_VIDEO = (
    '<!-- pd-pornsterren -->'
    '<p class="mt-3 text-[13px] leading-relaxed">'
    '<a href="pornster-romy-indy.html" class="text-pd font-semibold">Meer over Romy Indy</a>'
    ' in ons overzicht van <a href="pornsterren.html" class="text-pd">pornsterren</a>. '
    'Ook in het <a href="blog-een-exclusief-interview-met-pornoster-romy-indy.html" class="text-pd">interview</a>.</p>'
    '<!-- /pd-pornsterren -->'
)

PSE_PARA = (
    '<!-- pd-pornsterren -->'
    '<p>Sommige pornsterren in Nederland werken ook als escort of bieden een PSE aan. '
    'Op de pagina <a href="pornsterren.html">Pornsterren</a> verzamelen we wat daarover op Paydates staat.</p>'
    '<!-- /pd-pornsterren -->'
)

VIDEOS_BTN = (
    '<!-- pd-pornsterren -->'
    '<a href="pornsterren.html" class="btn border border-white/40 text-white hover:bg-white/10">'
    '<i class="fa fa-clapperboard"></i> Pornsterren</a>'
    '<!-- /pd-pornsterren -->'
)


def patch_internal(s, fname):
    if MARKER in s and 'pd-pornsterren' in s:
        # already patched for this file type; still allow missing pieces
        pass
    if fname == INTERVIEW and MARKER not in s:
        needle = '<h1 class="text-[24px] sm:text-[28px] font-bold text-[#212529] leading-tight mt-2">Een Exclusief Interview Met Pornoster Romy Indy</h1>'
        if needle in s:
            s = s.replace(needle, needle + '\n' + BOX_INTERVIEW, 1)
    if fname in VIDEO_LINKS and MARKER not in s:
        needle = VIDEO_LINKS[fname]
        if needle in s:
            s = s.replace(needle, needle + '\n  ' + BOX_VIDEO, 1)
    if fname == 'woordenboek-pse.html' and MARKER not in s:
        needle = 'Maak altijd vooraf duidelijke afspraken en respecteer de grenzen van de ander.</p>'
        if needle in s:
            s = s.replace(needle, needle + '\n ' + PSE_PARA, 1)
    if fname == 'videos.html' and MARKER not in s:
        needle = '<a href="search.html?f=video" class="btn border border-white/40'
        # insert before the search button, after "Bekijk alle video's"
        close = s.find('Bekijk alle video\'s</a>')
        if close > 0:
            ins = close + len('Bekijk alle video\'s</a>')
            s = s[:ins] + VIDEOS_BTN + s[ins:]
    return s


SKIP = {'_old-dark-concept.html'}


def patch_all():
    n_foot = n_int = 0
    for path in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
        fname = os.path.basename(path)
        if fname in SKIP:
            continue
        s = open(path, encoding='utf-8').read()
        o = s
        s = patch_footer(s)
        s = patch_internal(s, fname)
        if s != o:
            open(path, 'w', encoding='utf-8').write(s)
            if 'pd-foot-acc' in s and 'pd-foot-acc' not in o:
                n_foot += 1
            elif 'pornsterren.html' in s and 'pornsterren.html' not in o:
                n_foot += 1
            n_int += 1
    print('pornstars: %d html-bestanden bijgewerkt (footer en/of interne links)' % n_int)


def build():
    write_pages()
    patch_all()
    # newly written pages also need the footer patch (donor may already be patched)
    # write_pages runs first; patch_all then updates them too if donor wasn't patched yet.
    # If donor was already patched, new pages inherit accordion. If we then ran
    # write_pages again after patch, they inherit it. Run patch_all after write always.


if __name__ == '__main__':
    os.chdir(ROOT)
    build()
