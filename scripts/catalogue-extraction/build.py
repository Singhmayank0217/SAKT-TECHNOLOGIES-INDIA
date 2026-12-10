"""Build categories.json, products.json, extraction-report.json and download images.
Usage: python -I build.py <scratch_dir> <project_dir>
"""
import hashlib, json, os, re, struct, sys, time, urllib.request, uuid
from datetime import datetime, timezone

scratch, project = sys.argv[1], sys.argv[2]
raw = json.load(open(os.path.join(scratch, 'raw.json'), encoding='utf-8'))
crawl_log = json.load(open(os.path.join(scratch, 'crawl', 'crawl-log.json'), encoding='utf-8'))
UA = 'Mozilla/5.0 (compatible; SAKT-catalogue-migration/1.0)'
SITE = 'https://www.sakttechnologiesindia.com'

# Display names used by the approved UI (header/homepage) -> original nav name, image folder
CATEGORY_MAP = [
    ('Safe Locker', 'Safe Locker', 'safe-locker'),
    ('Strong Room Door', 'Strong Room Door', 'strong-room-door'),
    ('RF Deactivator', 'Rf Deactivator', 'rf-deactivator'),
    ('Locker Cabinet', 'Locker Cabinet', 'locker-cabinet'),
    ('Metal Detector', 'Metal Detector', 'metal-detector'),
    ('Plastic Dustbin', 'Plastic Dustbin', 'plastic-dustbin'),
    ('Plastic Pallet And Crate', 'Plastic Pallet And Crate', 'plastic-pallet-crate'),
    ('Security Tags', 'Security Tags', 'security-tags'),
    ('Fire Extinguisher', 'Fire Extinguisher', 'fire-extinguisher'),
    ('Shopping Trolley', 'Shopping Trolley', 'shopping-trolley'),
    ('Smoke Detector', 'Smoke Detector', 'smoke-detector'),
    ('Stainless Steel Trolley', 'Stainless Steel Trolley', 'stainless-steel-trolley'),
    ('Plastic Basket', 'Plastic Basket', 'plastic-basket'),
    ('Stainless Steel Dustbin', 'Stainless Steel Dustbin', 'stainless-steel-dustbin'),
    ('Digital Signage', 'Digital Signage', 'digital-signage'),
    ('EAS System', 'EAS System', 'eas-system'),
    ('Walk Through Detector', 'Walk Through Detector', 'walk-through-detector'),
    ('Tag Detacher', 'Tag Detacher', 'tag-detacher'),
]
# Sentences on the original pages that are clearly chatbot residue, not product copy.
# They are excluded from the migrated description and logged in the report.
ARTIFACT_PATTERNS = [
    r'^Sure,? lets? break it down\.?\s*',
    r'^Sure,? lets? quickly go over what a pallet truck is!?\s*',
    r'^Awesome,? thanks for clarifying!?\s*',
    r'^Would you like\b.*$',
    r'^If you have a specific use case or environment in mind.*I can help recommend.*$',
    r'^Got it!?\s*',
    r'^Absolutely!?\s*',
    r'^---+$',
]
# Order of products in the original homepage showcase section (first 8 marked featured)
HOMEPAGE_SHOWCASE = ['shopping-basket', 'am-tag', 'acoustic-pencil-tag', 'rf-hard-tag', 'dfmd-gate-detector',
                     'security-safe-locker', 'hand-held-metal-detector', 'super-market-plastic-shopping-basket',
                     'mall-plastic-basket', 'rf-hard-detacher-tag', '120-ltr-nilkamal-dustbin',
                     'plastic-yellow-dustbins', 'portable-plastic-dustbin']

uid = lambda key: str(uuid.uuid5(uuid.NAMESPACE_URL, key))
slugify = lambda s: re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')


def first_sentence(s):
    if not s:
        return None
    s = re.sub(r'\s+', ' ', s).strip()
    m = re.match(r'(.+?[.!?])(\s|$)', s)
    return (m.group(1) if m else s).strip()


def clean_about(text, exclusions, name):
    if not text:
        return None
    paras = []
    for para in [p.strip() for p in text.split('\n\n')]:
        lines = []
        for line in para.split('\n'):
            original = line
            for pat in ARTIFACT_PATTERNS:
                line = re.sub(pat, '', line, flags=re.I).strip()
            if line != original.strip() and not re.fullmatch(r'-{3,}', original.strip()):
                exclusions.append({'product': name, 'excludedText': original.strip()[:300]})
            if line:
                lines.append(line)
        if lines:
            paras.append(' '.join(lines) if len(lines) > 1 and not any(len(l) < 60 for l in lines) else '\n'.join(lines))
    # drop leading paragraph that just repeats the product name
    if paras and paras[0].strip().lower() == name.strip().lower():
        paras = paras[1:]
    return '\n\n'.join(paras) or None


def image_info(data):
    if data[:3] == b'\xff\xd8\xff':
        i = 2
        while i < len(data) - 9:
            if data[i] != 0xFF:
                i += 1; continue
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                h, w = struct.unpack('>HH', data[i + 5:i + 9]); return 'jpg', w, h
            seg = struct.unpack('>H', data[i + 2:i + 4])[0]; i += 2 + seg
        return 'jpg', None, None
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        w, h = struct.unpack('>II', data[16:24]); return 'png', w, h
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'webp', None, None
    if data[:6] in (b'GIF87a', b'GIF89a'):
        w, h = struct.unpack('<HH', data[6:10]); return 'gif', w, h
    return None, None, None


def lookup(pairs, *patterns):
    for p in pairs:
        for pat in patterns:
            if re.search(pat, p['label'], re.I):
                return p['value']
    return None


# ---- category assignment
nav = raw['nav']
url_to_navcat = {}
for cname, c in nav.items():
    for p in c['products']:
        url_to_navcat[p['url']] = cname

categories, cat_by_orig = [], {}
for order, (display, orig, folder) in enumerate(CATEGORY_MAP):
    navc = nav.get(orig)
    page = raw['categoryPages'].get(navc['url']) if navc else None
    full = page['description'] if page else None
    cat = {
        'id': uid(SITE + '/category/' + slugify(display)),
        'name': display,
        'originalName': orig,
        'slug': slugify(display),
        'description': first_sentence(full),
        'fullDescription': full,
        'image_url': None,
        'imageFolder': folder,
        'sort_order': order + 1,
        'originalUrl': navc['url'] if navc else None,
        'hasOriginalCategoryPage': bool(page),
        'seo': {'title': page['seoTitle'] if page else None, 'description': page['seoDescription'] if page else None},
        'status': 'published',
        'productCount': 0,
    }
    categories.append(cat); cat_by_orig[orig] = cat

# ---- products
exclusions, issues, products, img_ok, img_fail = [], [], [], [], []
seen_hash = {}
os.makedirs(os.path.join(project, 'public', 'products'), exist_ok=True)
slug_seen = {}
for rec in raw['products']:
    url = rec['originalUrl']
    navcat = url_to_navcat.get(url)
    bc = rec['breadcrumbCategory']['name'] if rec['breadcrumbCategory'] else None
    catname = bc if bc in cat_by_orig else navcat
    if bc and navcat and bc in cat_by_orig and bc != navcat:
        issues.append({'product': rec['name'], 'issue': f'breadcrumb category "{bc}" differs from menu category "{navcat}"'})
    cat = cat_by_orig.get(catname)
    if not cat:
        issues.append({'product': rec['name'], 'issue': 'could not determine category'})
    slug = slugify(rec['originalSlug'])
    if slug in slug_seen:
        slug = f"{slug}-{rec['originalProductId']}"
    slug_seen[slug] = url
    specs, trade = rec['specifications'], rec['tradeInformation']
    both = specs + trade
    description = clean_about(rec['aboutText'], exclusions, rec['name'])
    seo_desc = rec['seo']['description']
    generic_seo = bool(seo_desc and seo_desc.startswith('Sakt Technologies India - Manufacturer'))
    short = None
    if seo_desc and not generic_seo:
        short = first_sentence(seo_desc)
    elif description:
        short = next((first_sentence(p) for p in description.split('\n\n') if len(p) >= 60), None)
    usage = lookup(specs, r'^usage$', r'^application$')
    applications = [a.strip() for a in re.split(r',', usage) if a.strip()] if usage else []

    # images
    images = []
    for n, im in enumerate(rec['images']):
        folder = cat['imageFolder'] if cat else 'uncategorised'
        os.makedirs(os.path.join(project, 'public', 'products', folder), exist_ok=True)
        entry = {'sourceUrl': im['url'], 'product': rec['name']}
        try:
            req = urllib.request.Request(im['url'], headers={'User-Agent': UA, 'Referer': url})
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read()
            ext, w, h = image_info(data)
            if not ext or len(data) < 1024:
                raise ValueError(f'not a valid image ({len(data)} bytes)')
            digest = hashlib.sha256(data).hexdigest()
            if digest in seen_hash:
                local = seen_hash[digest]
                entry.update(status='duplicate-reused', localPath=local)
            else:
                fname = f"{slug}{'' if n == 0 else '-' + str(n + 1)}.{ext}"
                rel = f"/products/{folder}/{fname}"
                open(os.path.join(project, 'public', 'products', folder, fname), 'wb').write(data)
                seen_hash[digest] = rel; local = rel
                entry.update(status='downloaded', localPath=rel, bytes=len(data), width=w, height=h, sha256=digest)
            if any(x['image_url'] == local for x in images):
                img_ok.append(entry); continue
            images.append({'image_url': local, 'alt_text': im['alt'] or rec['name'], 'sort_order': len(images) + 1,
                           'source_url': im['url'], 'width': w, 'height': h})
            img_ok.append(entry)
        except Exception as e:  # noqa
            entry.update(status='failed', error=repr(e)); img_fail.append(entry)
        time.sleep(0.6)
    if cat:
        cat['productCount'] += 1

    showcase = rec['originalSlug'] in HOMEPAGE_SHOWCASE
    products.append({
        'id': uid(url),
        'name': rec['name'],
        'slug': slug,
        'category': cat['name'] if cat else None,
        'category_id': cat['id'] if cat else None,
        'categorySlug': cat['slug'] if cat else None,
        'shortDescription': short,
        'description': description,
        'images': images,
        'specifications': specs,
        'material': lookup(specs, r'^material$', r'metal type'),
        'dimensions': lookup(specs, r'dimension', r'^size', r'diameter', r'height', r'width', r'length'),
        'applications': applications,
        'tradeInformation': {p['label']: p['value'] for p in trade},
        'moq': lookup(both, r'minimum order quantity'),
        'warranty': lookup(both, r'^warranty$'),
        'delivery': {'deliveryTime': lookup(both, r'delivery time'), 'supplyAbility': lookup(both, r'supply ability'),
                     'mainDomesticMarket': lookup(both, r'main domestic market'), 'paymentTerms': lookup(both, r'payment terms')},
        'price': rec['price'],
        'faqs': rec['faqs'],
        'seo': {'title': rec['seo']['title'], 'description': seo_desc, 'keywords': rec['seo']['keywords']},
        'featured': showcase and HOMEPAGE_SHOWCASE.index(rec['originalSlug']) < 8,
        'sort_order': 0,
        'originalUrl': url,
        'originalProductId': rec['originalProductId'],
        'status': 'published',
    })

# sort: category order, then original menu order
menu_order = {p['url']: i for c in nav.values() for i, p in enumerate(c['products'])}
cat_order = {c['id']: c['sort_order'] for c in categories}
products.sort(key=lambda p: (cat_order.get(p['category_id'], 99), menu_order.get(p['originalUrl'], 99)))
for i, p in enumerate(products):
    p['sort_order'] = i + 1
    c = next((c for c in categories if c['id'] == p['category_id']), None)
    if c and not c['image_url'] and p['images']:
        c['image_url'] = p['images'][0]['image_url']

# ---- report
product_urls_in_log = [e['url'] for e in crawl_log if re.search(r'-\d{6,}\.html$', e['url'])]
sitemap_urls = re.findall(r'<loc>([^<]+)</loc>', open(os.path.join(scratch, 'crawl', 'sitemap.xml'), encoding='utf-8').read())
dup_sitemap = sorted({u for u in sitemap_urls if sitemap_urls.count(u) > 1})
manual = []
for p in products:
    reasons = []
    if not p['description'] or len(p['description']) < 300:
        reasons.append('description missing or very short on original site')
    if not p['specifications']:
        reasons.append('no specifications on original site')
    if not p['tradeInformation']:
        reasons.append('no trade information on original site')
    if not p['faqs']:
        reasons.append('no FAQs on original site')
    if any(x['product'] == p['name'] for x in exclusions):
        reasons.append('chatbot-style text was excluded from the description (see editorialExclusions)')
    if p['seo']['description'] and p['seo']['description'].startswith('Sakt Technologies India - Manufacturer'):
        reasons.append('original SEO description is generic')
    if p['name'] != p['name'].strip() or p['name'].isupper() or p['name'][0].islower():
        reasons.append(f'name casing kept as on original site ("{p["name"]}")')
    if reasons:
        manual.append({'product': p['name'], 'slug': p['slug'], 'originalUrl': p['originalUrl'], 'reasons': reasons})

report = {
    'generatedAt': datetime.now(timezone.utc).isoformat(timespec='seconds'),
    'source': SITE + '/',
    'method': 'robots.txt checked; sitemap.xml + recursive same-site link discovery; 1.5 s between page requests; no login, forms or anti-bot bypass. Disallowed robots.txt paths were not requested.',
    'platformNote': 'The original site is a TradeIndia-hosted catalogue (Infocom Network Pvt Ltd); product images are served from cpimg.tistatic.com.',
    'totals': {
        'pagesCrawled': len(crawl_log),
        'categoriesDiscovered': len(categories),
        'categoriesWithOwnListingPage': sum(c['hasOriginalCategoryPage'] for c in categories),
        'productPagesDiscovered': len(set(product_urls_in_log)),
        'productsExtracted': len(products),
        'imagesDownloaded': sum(1 for x in img_ok if x['status'] == 'downloaded'),
        'imagesReusedDuplicate': sum(1 for x in img_ok if x['status'] == 'duplicate-reused'),
        'imagesFailed': len(img_fail),
    },
    'productsMissingDescription': [p['name'] for p in products if not p['description']],
    'productsWithShortDescriptionUnder300Chars': [p['name'] for p in products if p['description'] and len(p['description']) < 300],
    'productsMissingImages': [p['name'] for p in products if not p['images']],
    'productsMissingSpecifications': [p['name'] for p in products if not p['specifications']],
    'productsMissingTradeInformation': [p['name'] for p in products if not p['tradeInformation']],
    'productsMissingFaqs': [p['name'] for p in products if not p['faqs']],
    'duplicateProductUrls': {'inSitemap': dup_sitemap, 'note': 'Duplicates were crawled once.'},
    'failedProductUrls': raw['failed'],
    'failedPages': [e for e in crawl_log if e.get('status') != 200],
    'imagesDownloaded': img_ok,
    'imagesNotRetrieved': img_fail,
    'imageUsageRights': {
        'status': 'needs-confirmation',
        'note': 'All images were taken from the company\'s own TradeIndia catalogue. Confirm SAKT owns or is licensed to reuse each photo (some may be manufacturer/brand photos, e.g. Nilkamal) before publishing.',
    },
    'categoryIssues': issues,
    'editorialExclusions': exclusions,
    'notExtracted': {
        'prices': 'Prices shown on the original site are stored in products.json (price field) but are not rendered by the redesigned UI, which states specifications and availability are confirmed on enquiry.',
        'categoriesWithoutListingPage': [c['name'] for c in categories if not c['hasOriginalCategoryPage']],
    },
    'manualReview': manual,
}

os.makedirs(os.path.join(project, 'data'), exist_ok=True)
dump = lambda name, obj: json.dump(obj, open(os.path.join(project, 'data', name), 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
dump('categories.json', categories)
dump('products.json', products)
dump('extraction-report.json', report)
print(json.dumps(report['totals'], indent=1))
print('exclusions', len(exclusions), 'issues', issues, 'manual', len(manual))
