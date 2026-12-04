# Genereert online.html (Gebruikers online). Los draaien: python3 _build/online_page.py
import json,re,html,subprocess,os,hashlib
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
D=json.loads(subprocess.check_output(['node','-e',"global.window={};require('./assets/data.js');process.stdout.write(JSON.stringify(window.PD_DATA.L))"]))
E=lambda s:html.escape(str(s),quote=True)
src=open('nieuws.html',encoding='utf-8').read().split('\n')
_e=next(k for k,l in enumerate(src) if 'id="pdBottomNav"' in l); _e=next(k for k in range(_e,len(src)) if src[k].strip()=='</nav>'); HEAD='\n'.join(src[:_e+1]); i=next(k for k,l in enumerate(src) if '<!-- FOOTER -->' in l); j=next(k for k,l in enumerate(src) if 'assets/app.js' in l)
FOOT='\n'.join(src[i:j+1])
h=HEAD.replace('data-page="nieuws"','data-page="online"')
T='Wie is er online | Paydates.nl'; DS='Binnenkort zie je op Paydates.nl wie er online is.'
h=re.sub(r'<title>.*?</title>',f'<title>{T}</title>',h)
for k in ['meta name="description" content="','og:title" content="','og:description" content="','twitter:title" content="','twitter:description" content="']:
  h=re.sub('('+re.escape(k)+')[^"]*',lambda m:m.group(1)+E(T if 'title' in k else DS),h)
# Geen echte online-data: pagina niet indexeren (staat ook niet in sitemap/nav)
h=re.sub(r'<meta name="robots"[^>]*>','',h)
h=h.replace('<meta name="description"','<meta name="robots" content="noindex,follow">\n<meta name="description"',1)
body='''<div class="max-w-[1040px] mx-auto px-3 lg:px-6 py-5">
<nav class="crumbs flex flex-wrap items-center gap-1.5"><a href="index.html"><i class="fa fa-house"></i></a><i class="fa fa-angle-right text-[9px] text-ink-soft"></i><span class="text-ink">Wie is er online</span></nav>
<header class="adv-hero">
 <div class="kicker">Online</div>
 <h1>Wie is er online</h1>
 <p class="lead">Binnenkort zie je hier wie er online is. Tot die tijd vind je adverteerders via zoeken en praat je mee in de chatrooms.</p>
 <div class="btns"><a href="search.html" class="btn btn-pd">Advertenties bekijken</a><a href="chatten.html" class="btn btn-ghost">Naar de chat</a></div>
</header>
</div>
'''
open('online.html','w',encoding='utf-8').write(h+'\n'+body+FOOT+'\n</body>\n</html>\n'); print('online.html')
