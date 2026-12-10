"""Polite crawler for www.sakttechnologiesindia.com.
Saves raw HTML into <out>/pages/<name>.html and a crawl log JSON.
Usage: python -I crawl.py <outdir>
"""
import json, re, sys, time, urllib.request, urllib.error, hashlib
from urllib.parse import urljoin, urlparse

BASE = 'https://www.sakttechnologiesindia.com/'
UA = 'Mozilla/5.0 (compatible; SAKT-catalogue-migration/1.0)'
DISALLOW = ['/Exporters_Suppliers/', '/login/', '/credit_report/', '/video/', '/registration/', '/chat/',
            '/contact-us.html?', '/take_mobile.html', '/inq_now.html', '/?fd=1', '/inquiry.html',
            '/contact_us.html?', '/send_inquiry.html', '/products_swipe.html', '/utils/', '/ads.txt']
SKIP_PAGES = {'/sitemap.html', '/terms.html'}
DELAY = 1.5

out = sys.argv[1]
import os
os.makedirs(os.path.join(out, 'pages'), exist_ok=True)


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.status, r.geturl(), r.read().decode('utf-8', errors='replace')


def norm(url):
    u = urlparse(url)
    if u.netloc not in ('www.sakttechnologiesindia.com', 'sakttechnologiesindia.com'):
        return None
    path = u.path or '/'
    if any((path + ('?' + u.query if u.query else '')).startswith(d) for d in DISALLOW):
        return None
    if u.query:  # avoid query-variant duplicates
        return None
    if path != '/' and not path.endswith('.html'):
        return None
    return 'https://www.sakttechnologiesindia.com' + path


sm = open(os.path.join(out, 'sitemap.xml'), encoding='utf-8').read()
seeds = [BASE] + re.findall(r'<loc>([^<]+)</loc>', sm)
queue, seen, log = [], set(), []
for s in seeds:
    n = norm(s)
    if n and n not in seen:
        seen.add(n); queue.append((n, 'sitemap' if s != BASE else 'seed'))

while queue:
    url, src = queue.pop(0)
    path = urlparse(url).path
    name = 'index' if path == '/' else path.strip('/').replace('/', '_')[:-5]
    entry = {'url': url, 'discoveredFrom': src}
    try:
        status, final, html = fetch(url)
        entry.update(status=status, finalUrl=final, bytes=len(html))
        open(os.path.join(out, 'pages', name + '.html'), 'w', encoding='utf-8').write(html)
        entry['file'] = name + '.html'
        for href in re.findall(r'href=["\']([^"\'#]+)', html):
            n = norm(urljoin(url, href.strip()))
            if n and n not in seen and urlparse(n).path not in SKIP_PAGES:
                seen.add(n); queue.append((n, url))
    except urllib.error.HTTPError as e:
        entry.update(status=e.code, error=str(e))
    except Exception as e:  # noqa
        entry.update(status=None, error=repr(e))
    log.append(entry)
    print(len(log), entry.get('status'), url, flush=True)
    time.sleep(DELAY)

json.dump(log, open(os.path.join(out, 'crawl-log.json'), 'w', encoding='utf-8'), indent=2)
print('done', len(log))
