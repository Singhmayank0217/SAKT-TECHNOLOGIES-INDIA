# Catalogue extraction scripts

Re-run the extraction of the original SAKT catalogue (https://www.sakttechnologiesindia.com):

```
python -I crawl.py <workdir>            # needs <workdir>/sitemap.xml downloaded first; polite 1.5 s delay, honours robots.txt paths
python -I parse.py <workdir> <workdir>/raw.json
python -I build.py <workdir> <project-root>   # writes data/*.json and public/products/<category>/*
```

`build.py` holds the category display-name/folder map, the list of chatbot-residue sentences that are excluded
from descriptions (every exclusion is logged in `data/extraction-report.json`), and the homepage showcase order
used for `featured`.
