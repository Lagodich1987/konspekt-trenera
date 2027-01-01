"""Импорт «Статей дня» (HTML-страницы) на сайт.

Использование: python3 tools/import_articles.py <оглавление.html> <статья.html> [<статья.html> ...]
- номер, дату и рубрику берёт из оглавления (массив A), описание — из p.deck статьи;
- убирает личные пункты «Ты. …» (про забеги автора), служебные claude-метатеги;
- ссылки на claude.ai/artifact/… между статьями переписывает на локальные N.html;
- чистит внутренние пометки, название курса и «для экзамена» (clean_article.py); строки «ПЕРЕПИСАТЬ» в выводе поправить руками;
- добавляет noindex и полоску «‹ Все статьи»;
- пишет articles/N.html и обновляет content/articles.json (существующие записи сохраняет).
"""
import json, os, re, sys, html
from clean_article import clean, left

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def parse_toc(path):
    s = open(path, encoding='utf-8').read()
    items = []
    for m in re.finditer(r'\{\s*n:\s*(\d+),\s*t:\s*"([^"]*)",\s*d:\s*"([^"]*)",\s*k:\s*"([^"]*)",\s*u:\s*"([^"]*)"\s*\}', s):
        items.append({'n': int(m.group(1)), 't': m.group(2), 'd': m.group(3), 'k': m.group(4), 'u': m.group(5)})
    return items

BAR = ('<div id="kt-bar" style="position:sticky;top:0;z-index:50;display:flex;align-items:center;'
       'padding:calc(8px + env(safe-area-inset-top,0px)) 14px 8px;background:rgba(246,245,241,.92);'
       '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid rgba(0,0,0,.08);'
       'font:600 16px -apple-system,BlinkMacSystemFont,sans-serif">'
       '<a href="../#/articles" style="color:#1f6f5c;text-decoration:none;padding:6px 4px">‹ Все статьи</a></div>'
       '<style>@media (prefers-color-scheme:dark){#kt-bar{background:rgba(16,22,20,.92)!important;border-color:rgba(255,255,255,.08)!important}#kt-bar a{color:#5cc4a6!important}}'
       ':root{padding-top:0!important}</style>')

def transform(s, url_to_n):
    # личные пункты автора
    s = re.sub(r'<(li|p|div)[^>]*>\s*<(b|strong)[^>]*>\s*(Ты|Тебе|Лично)[^<]*</\2>.*?</\1>\s*', '', s, flags=re.S)
    s = re.sub(r'<meta name="claude:[^"]*"[^>]*>', '', s)
    for u, n in url_to_n.items():
        s = s.replace(u, f'{n}.html')
    s = re.sub(r'target="_blank"(\s+rel="[^"]*")?(?=[^>]*href="\d+\.html")', '', s)
    if '<body' not in s:  # нет <body>: иначе пропадают ширина под телефон и кнопка «назад»
        i = s.index('<main'); s = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0}</style>' + s[:i] + '</head><body>' + s[i:] + '</body></html>'
    s = s.replace('<head>', '<head><meta name="robots" content="noindex, nofollow">', 1)
    s = re.sub(r'(<body[^>]*>)', r'\1' + BAR.replace('\\', '\\\\'), s, count=1)
    return s

def main():
    toc = parse_toc(sys.argv[1])
    by_n = {a['n']: a for a in toc}
    url_to_n = {a['u']: a['n'] for a in toc}
    out_dir = os.path.join(ROOT, 'articles'); os.makedirs(out_dir, exist_ok=True)
    idx_path = os.path.join(ROOT, 'content', 'articles.json')
    idx = {a['n']: a for a in json.load(open(idx_path, encoding='utf-8'))} if os.path.exists(idx_path) else {}
    for f in sys.argv[2:]:
        s = open(f, encoding='utf-8').read()
        m = re.search(r'<title>\s*Статья\s+(\d+)\.\s*([^<]+)</title>', s)
        if not m:
            print('пропуск (нет заголовка «Статья N.»):', f); continue
        n = int(m.group(1))
        meta = by_n.get(n, {'t': m.group(2).strip(), 'd': '', 'k': ''})
        deck = re.search(r'<p class="deck">(.*?)</p>', s, re.S)
        desc = html.unescape(re.sub(r'<[^>]+>', '', deck.group(1))).strip() if deck else ''
        mins = re.search(r'·\s*(\d+)\s*минут', s)
        out = clean(transform(s, url_to_n))
        for l in left(out): print('ПЕРЕПИСАТЬ', n, '|', l)
        open(os.path.join(out_dir, f'{n}.html'), 'w', encoding='utf-8').write(out)
        idx[n] = {'n': n, 't': meta['t'], 'd': meta['d'], 'k': meta['k'], 'desc': desc, 'min': int(mins.group(1)) if mins else None}
        print('ок', n, meta['t'])
    json.dump([idx[k] for k in sorted(idx)], open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
