"""Parse crawled SAKT pages into raw structured records.
Usage: python -I parse.py <crawl_dir> <out_json>
"""
import html as H, json, os, re, sys

crawl, out_path = sys.argv[1], sys.argv[2]
pages = os.path.join(crawl, 'pages')
log = json.load(open(os.path.join(crawl, 'crawl-log.json'), encoding='utf-8'))
SITE = 'https://www.sakttechnologiesindia.com'
PROD_RE = re.compile(r'^/(.+?)-(\d{6,})\.html$')


def read(name):
    return open(os.path.join(pages, name), encoding='utf-8').read()


def text(s):
    s = re.sub(r'(?s)<script.*?</script>|<style.*?</style>', '', s)
    s = re.sub(r'(?i)<br\s*/?>', '\n', s)
    s = re.sub(r'(?i)</(p|div|h\d|li|ul|ol|tr)>', '\n', s)
    s = re.sub(r'<[^>]+>', '', s)
    s = H.unescape(s).replace('\xa0', ' ')
    lines = [re.sub(r'[ \t]+', ' ', l).strip() for l in s.split('\n')]
    out, blank = [], False
    for l in lines:
        if l:
            out.append(l); blank = False
        elif not blank and out:
            out.append(''); blank = True
    return '\n'.join(out).strip()


def inline(s):
    return re.sub(r'\s+', ' ', text(s)).strip()


def meta(t, name):
    m = re.search(r'<meta\s+name="%s"\s+content="(.*?)"' % name, t, re.S | re.I)
    return H.unescape(m.group(1)).strip() if m else None


def title(t):
    m = re.search(r'<title>(.*?)</title>', t, re.S)
    return H.unescape(m.group(1)).strip() if m else None


def pairs(block):
    res = []
    for ul in re.findall(r'(?s)<ul class="pro_details_list">(.*?)</ul>', block):
        lis = [inline(x) for x in re.findall(r'(?s)<li[^>]*>(.*?)</li>', ul)]
        if len(lis) >= 2 and lis[0]:
            res.append({'label': lis[0], 'value': ' '.join(lis[1:]).strip()})
    return res


# ---- navigation tree (category -> products) from homepage
idx = read('index.html')
nav = {}
m = re.search(r'(?s)Our Products\s*</a>\s*<ul>(.*?)</ul>\s*</li>\s*<li><a href="?/contact-us', idx)
navblock = m.group(1) if m else ''
for cm in re.finditer(r'(?s)<li><a href=["\']?([^ >"\']+)["\']?>([^<]+)</a>\s*<ul id="myDiv">(.*?)</ul></li>', navblock):
    href, cname, inner = cm.groups()
    prods = [{'url': SITE + (h if h.startswith('/') else '/' + h), 'name': H.unescape(n).strip()}
             for h, n in re.findall(r'<a href=["\']?([^ >"\']+)["\']?>([^<]+)</a>', inner)]
    nav[H.unescape(cname).strip()] = {'url': SITE + '/' + href.lstrip('/'), 'products': prods}

# ---- category pages
cat_pages = {}
for e in log:
    path = e['url'][len(SITE):]
    if e.get('status') != 200 or PROD_RE.match(path) or path in ('/', '/company-profile.html', '/contact-us.html', '/products.html'):
        continue
    t = read(e['file'])
    h1 = re.search(r'<h1>(.*?)</h1>', t, re.S)
    desc = re.search(r'(?s)<div class="prod_descr_matter">(.*?)</div>', t)
    listed = sorted(set(SITE + h for h in re.findall(r'<h2 title="[^"]*">\s*<a href="(/[^"]+-\d{6,}\.html)"', t)))
    cat_pages[e['url']] = {
        'url': e['url'], 'h1': inline(h1.group(1)) if h1 else None,
        'description': text(desc.group(1)).replace("''", "'") if desc else None,
        'seoTitle': title(t), 'seoDescription': meta(t, 'description'), 'listedProducts': listed,
    }

# ---- product pages
products, failed = [], []
for e in log:
    path = e['url'][len(SITE):]
    pm = PROD_RE.match(path)
    if not pm:
        continue
    if e.get('status') != 200:
        failed.append({'url': e['url'], 'status': e.get('status'), 'error': e.get('error')}); continue
    t = read(e['file'])
    rec = {'originalUrl': e['url'], 'originalSlug': pm.group(1), 'originalProductId': pm.group(2)}
    h1 = re.search(r'<div class="product_title">\s*<h1>(.*?)</h1>', t, re.S)
    rec['name'] = inline(h1.group(1)) if h1 else None
    crumbs = re.findall(r'(?s)<li itemprop="itemListElement"[^>]*>(.*?)</li>', t)
    rec['breadcrumb'] = [inline(c) for c in crumbs]
    cl = re.findall(r'itemprop="item" id="[^"]*" href="([^"]+)"\s*>([^<]+)</a>', t)
    rec['breadcrumbCategory'] = {'name': H.unescape(cl[2][1]).strip(), 'url': cl[2][0]} if len(cl) >= 3 else None
    # images: product slider thumbnails only
    slider = re.search(r'(?s)<div class="productImagesSlider">(.*?)<div class="pro_det_other"', t)
    imgs = []
    if slider:
        for src, alt in re.findall(r'<img src="(https://cpimg\.tistatic\.com/[^"]+)" alt="([^"]*)"', slider.group(1)):
            if src not in [i['url'] for i in imgs]:
                imgs.append({'url': src, 'alt': H.unescape(alt)})
    for gal in re.findall(r'(?s)<div class="gallery-image">(.*?)</div>\s*</div>', t):
        for src, alt in re.findall(r'<img src="(https://cpimg\.tistatic\.com/[^"]+)" alt="([^"]*)"', gal):
            if src not in [i['url'] for i in imgs]:
                imgs.append({'url': src, 'alt': H.unescape(alt)})
    rec['images'] = imgs
    # specification / trade info
    spec = re.search(r'(?s)<h2>[^<]*Specification</h2>\s*<div class="pro_details-div">(.*?)</div>', t)
    trade = re.search(r'(?s)<h2>[^<]*Trade Information</h2>\s*<div class="pro_details-div">(.*?)</div>', t)
    rec['specifications'] = pairs(spec.group(1)) if spec else []
    rec['tradeInformation'] = pairs(trade.group(1)) if trade else []
    # about + FAQs
    about = re.search(r"(?s)<div class=\"pro_det_about\"\s*>\s*<h2>[^<]*</h2>(.*?)(?:<h2[^>]*>\s*FAQ(?:s|&#39;s|'s)? of|<div class=\"(?:rel|more|gallery-image)|Tell us about your requirement)", t)
    rec['aboutText'] = text(about.group(1)) if about else None
    faqs = []
    fq = re.search(r"(?s)<h2[^>]*>\s*FAQ(?:s|&#39;s|'s)? of[^<]*</h2>(.*?)(?:Tell us about your requirement|<div class=\"pro_det_other|<div class=\"gallery-image|<form)", t)
    if fq:
        for q, a in re.findall(r'(?s)<h3[^>]*>(.*?)</h3>(.*?)(?=<h3|$)', fq.group(1)):
            q = re.sub(r'^Q:\s*', '', inline(q)); a = re.sub(r'^A:\s*', '', inline(a))
            if q and a:
                faqs.append({'question': q, 'answer': a})
    rec['faqs'] = faqs
    # JSON-LD product offer
    price = None
    for blob in re.findall(r'(?s)<script type="application/ld\+json">(.*?)</script>', t):
        if '"Product"' in blob:
            pm2 = re.search(r'"price"\s*:\s*"([^"]+)"\s*,\s*"priceCurrency"\s*:\s*"([^"]+)"', blob)
            if pm2:
                price = {'amount': pm2.group(1), 'currency': pm2.group(2)}
    unit = re.search(r'footer_sticky_details_pro_price_tag">([^<]+)<', t)
    if price and unit:
        price['unit'] = unit.group(1).strip()
    rec['price'] = price
    rec['seo'] = {'title': title(t), 'description': meta(t, 'description'), 'keywords': meta(t, 'keywords')}
    products.append(rec)

json.dump({'nav': nav, 'categoryPages': cat_pages, 'products': products, 'failed': failed},
          open(out_path, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print('nav categories', len(nav), 'category pages', len(cat_pages), 'products', len(products), 'failed', len(failed))
