#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بناء نسخ اللغات لقالبي.

المصدر: صفحات -en (الإنجليزية) + صفحات العربية + i18n/qb-cat.json + i18n/meta.json
الناتج: dist/ — العربي زي ما هو في الجذر، الإنجليزي في *-en.html زي ما هو،
        و10 لغات في مسارات حقيقية /fr/ /de/ ... (ملف HTML لكل صفحة).

كل صفحة بتطلع بـ:
  - <html lang dir> مكتوب في الملف (مش بعد الجافاسكريبت)
  - canonical self-referencing
  - hreflang متبادل للـ12 + x-default = العربي
  - العنوان والوصف بلغة الصفحة
  - سكربت مبكر بيحوّل ?lang=xx لمسار اللغة الصح
"""
import json, os, re, shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')
SRC = os.path.join(ROOT, 'i18n', 'src')
BASE = 'https://qalabi.github.io/qalabi'

LANGS = ['ar', 'en', 'fr', 'es', 'de', 'pt', 'ru', 'zh', 'hi', 'id', 'tr', 'ur']
RTL = {'ar', 'ur'}
# (اسم الصفحة، ملف العربي، ملف الإنجليزي)
PAGES = [('index', 'index.html', 'index-en.html'),
         ('about', 'about.html', 'about-en.html'),
         ('build', 'build.html', 'build-en.html'),
         ('builder', 'builder.html', 'builder-en.html')]
KEEP = {'.git', 'dist', 'i18n', 'node_modules'}

cat = json.load(open(os.path.join(ROOT, 'i18n', 'qb-cat.json'), encoding='utf-8'))
meta = json.load(open(os.path.join(ROOT, 'i18n', 'meta.json'), encoding='utf-8'))


def url(page, lang):
    if lang == 'ar':
        return BASE + '/' if page == 'index' else BASE + '/' + page + '.html'
    if lang == 'en':
        return BASE + '/index-en.html' if page == 'index' else BASE + '/' + page + '-en.html'
    return BASE + '/' + lang + '/' + ('' if page == 'index' else page + '.html')


def out_path(page, lang):
    if lang == 'ar':
        return page + '.html'
    if lang == 'en':
        return ('index' if page == 'index' else page) + '-en.html'
    return lang + '/' + page + '.html'


def home(lang):
    return '/' if lang == 'ar' else ('/en/' if False else None)


def prefix(lang, page):
    """المسار النسبي للصفحة داخل اللغة، للاستخدام في اللينكات الداخلية"""
    if lang == 'ar':
        return BASE + '/' if page == 'index' else BASE + '/' + page + '.html'
    if lang == 'en':
        return BASE + '/index-en.html' if page == 'index' else BASE + '/' + page + '-en.html'
    return BASE + '/' + lang + '/' + ('' if page == 'index' else page + '.html')


def tr(text, lang):
    if lang == 'ar' or not text:
        return text
    key = re.sub(r'\s+', ' ', text).strip()
    if not key:
        return text
    d = cat.get(lang, {})
    v = d.get(key)
    if v is None:
        return text
    lead = re.match(r'^\s*', text).group(0)
    trail = re.search(r'\s*$', text).group(0)
    return lead + v + trail


TOK = re.compile(r'(<script[\s\S]*?</script\s*>|<style[\s\S]*?</style\s*>|<!--[\s\S]*?-->|<[^>]+>)', re.I)
ATTRS = ('placeholder', 'aria-label', 'title', 'alt')
ASSET = re.compile(r'(?P<a>\b(?:href|src)=")(?P<u>(?:brand|img|downloads)/[^"]*|[A-Za-z0-9_.-]+\.(?:css|js|webmanifest|json|svg|jpg|webp|png)(?:\?[^"]*)?)(?P<b>")')


def alts_js(page):
    return '{' + ','.join('"%s":"%s"' % (l, url(page, l)) for l in LANGS) + '}'


EARLY_BODY = """window.QB_ALTS=%(alts)s;window.QB_THIS='%(lang)s';window.QB_PAGE='%(page)s';
(function(){var q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}
if(q&&window.QB_ALTS[q]&&q!==window.QB_THIS){var u=window.QB_ALTS[q];var s=location.search.replace(/([?&])lang=[^&]*/,'').replace(/^[?&]/,'');location.replace(u+(s?'?'+s:'')+location.hash);return;}
document.documentElement.lang=window.QB_THIS;document.documentElement.dir=(window.QB_THIS==='ar'||window.QB_THIS==='ur')?'rtl':'ltr';})();"""
EARLY = '<script>' + EARLY_BODY + '</script>'


def fix_tag(tag, lang, page):
    # مسارات الأصول مطلقة على جذر الموقع
    tag = ASSET.sub(lambda m: m.group('a') + '/qalabi/' + m.group('u') + m.group('b'), tag)
    # لينكات داخلية بين صفحات الموقع تتحول لنسخة اللغة
    for p, _ar, _en in PAGES:
        for cand in (p + '.html', p + '-en.html', ('' if p == 'index' else p + '.html')):
            if not cand:
                continue
            tag = tag.replace('href="%s"' % cand, 'href="%s"' % url(p, lang))
    tag = tag.replace('href="index-en.html"', 'href="%s"' % url('index', lang))
    tag = tag.replace('href="index.html"', 'href="%s"' % url('index', lang))
    tag = tag.replace('href="./"', 'href="%s"' % url('index', lang))
    # خصائص بتتترجم
    if lang != 'ar':
        for a in ATTRS:
            pat = re.compile(r'(\b%s=")([^"]*)(")' % re.escape(a))

            def rep(m):
                return m.group(1) + tr(m.group(2), lang).replace('"', '&quot;') + m.group(3)
            tag = pat.sub(rep, tag)
    return tag


def head_block(page, lang):
    out = ['<link rel="canonical" href="%s">' % url(page, lang)]
    for l in LANGS:
        out.append('<link rel="alternate" hreflang="%s" href="%s">' % (l, url(page, l)))
    out.append('<link rel="alternate" hreflang="x-default" href="%s">' % url(page, 'ar'))
    return ''.join(out)


def render(page, lang):
    src_file = os.path.join(SRC, ('index.html' if page == 'index' else page + '.html') if lang == 'ar'
                            else (('index-en.html') if page == 'index' else page + '-en.html'))
    html = open(src_file, encoding='utf-8').read()
    m = meta[page][lang]

    # 1) كشف اللغة: مسار ثابت + تحويل ?lang=
    html = re.sub(r'<script>\s*window\.__qlang=\(function\(\)\{[\s\S]*?\}\)\(\);',
                  lambda _: ('<script>' + EARLY_BODY % {'alts': alts_js(page), 'lang': lang, 'page': page}) + "\nwindow.__qlang='ar';",
                  html, count=1)
    html = re.sub(r'window\.QB_LANG=\(function\(\)\{[\s\S]*?return window\.QB_LANGS\.indexOf\(l\)>=0\?l:\'en\'\}\)\(\);',
                  lambda _: (EARLY_BODY % {'alts': alts_js(page), 'lang': lang, 'page': page}) + "\nwindow.QB_LANG=window.QB_THIS;window.__qlang=(window.QB_LANG==='ar')?'ar':'en';",
                  html, count=1)

    # 2) الترجمة وإصلاح المسارات
    if lang not in ('ar', 'en'):
        parts = TOK.split(html)
        for i, tok in enumerate(parts):
            if not tok or tok.startswith('<!--'):
                continue
            if tok.startswith('<'):
                parts[i] = fix_tag(tok, lang, page)
            else:
                parts[i] = tr(tok, lang)
        html = ''.join(parts)
    else:
        parts = TOK.split(html)
        for i, tok in enumerate(parts):
            if tok and tok.startswith('<') and not tok.startswith('<!--'):
                parts[i] = fix_tag(tok, lang, page)
        html = ''.join(parts)

    # 3) العنوان والوصف
    html = re.sub(r'<title>[\s\S]*?</title>', lambda _: '<title>%s</title>' % m['title'], html, count=1)
    html = re.sub(r'(<meta name="description" content=")[^"]*(")',
                  lambda mm: mm.group(1) + m['desc'].replace('"', '&quot;') + mm.group(2), html, count=1)
    html = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
                  lambda mm: mm.group(1) + m['title'].replace('"', '&quot;') + mm.group(2), html, count=1)
    html = re.sub(r'(<meta property="og:description" content=")[^"]*(")',
                  lambda mm: mm.group(1) + m['desc'].replace('"', '&quot;') + mm.group(2), html, count=1)

    if lang != 'ar':
        html = re.sub(r'(<meta property="og:site_name" content=")[^"]*(")',
                      lambda mm: mm.group(1) + 'Qalabi' + mm.group(2), html, count=1)
        html = re.sub(r'(<meta property="og:locale" content=")[^"]*(")',
                      lambda mm: mm.group(1) + {'en':'en_US','fr':'fr_FR','es':'es_ES','de':'de_DE','pt':'pt_BR','ru':'ru_RU','zh':'zh_CN','hi':'hi_IN','id':'id_ID','tr':'tr_TR','ur':'ur_PK'}.get(lang, 'en_US') + mm.group(2), html, count=1)

    def dedupe_og(html):
        head_end = html.find('</head>')
        if head_end < 0:
            return html
        head, rest = html[:head_end], html[head_end:]
        for prop in ('og:title', 'og:description', 'og:site_name', 'og:locale', 'og:type', 'og:url'):
            seen = []
            def keep_first(m, prop=prop, seen=seen):
                if seen:
                    return ''
                seen.append(1)
                return m.group(0)
            head = re.sub(r'<meta property="%s"[^>]*>' % re.escape(prop), keep_first, head)
        return head + rest
    html = dedupe_og(html)

    # 4) canonical + hreflang
    html = re.sub(r'<link rel="canonical"[^>]*>', '', html)
    html = re.sub(r'<link rel="alternate" hreflang="[^"]*"[^>]*>', '', html)
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + head_block(page, lang), 1)

    # 4b) الـservice worker بمسار مطلق
    html = html.replace("navigator.serviceWorker.register('sw.js')", "navigator.serviceWorker.register('/qalabi/sw.js')")

    # 5) lang/dir على العنصر
    def fix_html_tag(mm):
        tag = mm.group(0)
        tag = re.sub(r'\blang="[^"]*"', 'lang="%s"' % lang, tag)
        tag = re.sub(r'\bdir="[^"]*"', 'dir="%s"' % ('rtl' if lang in RTL else 'ltr'), tag)
        return tag
    html = re.sub(r'<html\b[^>]*>', fix_html_tag, html, count=1)
    return html


def sitemap():
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    prio = {'index': '1.0', 'about': '0.7', 'build': '0.6', 'builder': '0.8'}
    for page, _, _ in PAGES:
        for lang in LANGS:
            out.append('  <url><loc>%s</loc><priority>%s</priority>' % (url(page, lang), prio[page]))
            for l in LANGS:
                out.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (l, url(page, l)))
            out.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % url(page, 'ar'))
            out.append('  </url>')
    out.append('</urlset>')
    return '\n'.join(out) + '\n'


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    shutil.copytree(ROOT, DIST, ignore=shutil.ignore_patterns(*KEEP))
    for page, _ar, _en in PAGES:
        for lang in LANGS:
            rel = out_path(page, lang)
            dest = os.path.join(DIST, rel)
            os.makedirs(os.path.dirname(dest) or DIST, exist_ok=True)
            open(dest, 'w', encoding='utf-8').write(render(page, lang))
    open(os.path.join(DIST, 'sitemap.xml'), 'w', encoding='utf-8').write(sitemap())
    # نسخة الـservice worker
    swp = os.path.join(DIST, 'sw.js')
    sw = open(swp, encoding='utf-8').read()
    sw = re.sub(r"const VER = 'v\d+'", "const VER = 'v5'", sw, count=1)
    open(swp, 'w', encoding='utf-8').write(sw)
    n = sum(len(f) for _, _, f in os.walk(DIST))
    print('dist ok:', n, 'files')


if __name__ == '__main__':
    main()
