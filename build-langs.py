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

ATTR_TX = {"مثال: متجر نجد": {"en": "e.g. Najd Store", "fr": "ex. boutique Najd", "es": "p. ej. tienda Najd", "de": "z. B. Laden Najd", "pt": "ex.: loja Najd", "ru": "напр. магазин «Надж»", "zh": "例如：Najd 商店", "hi": "जैसे: Najd स्टोर", "id": "mis. toko Najd", "tr": "örn. Najd Mağazası", "ur": "مثلاً: نجد اسٹور"}, "مثال: جلد طبيعي، صناعة يد": {"en": "e.g. genuine leather, handmade", "fr": "ex. cuir véritable, fait main", "es": "p. ej. cuero genuino, hecho a mano", "de": "z. B. echtes Leder, handgemacht", "pt": "ex.: couro legítimo, feito à mão", "ru": "напр. натуральная кожа, ручная работа", "zh": "例如：真皮、手工制作", "hi": "जैसे: असली चमड़ा, हाथ से बना", "id": "mis. kulit asli, buatan tangan", "tr": "örn. gerçek deri, el yapımı", "ur": "مثلاً: اصلی چمڑا، ہاتھ سے بنا"}, "مثال: شنطة جلد طبيعي": {"en": "e.g. genuine leather bag", "fr": "ex. sac en cuir véritable", "es": "p. ej. bolso de cuero genuino", "de": "z. B. Tasche aus echtem Leder", "pt": "ex.: bolsa de couro legítimo", "ru": "напр. сумка из натуральной кожи", "zh": "例如：真皮包", "hi": "जैसे: असली चमड़े का बैग", "id": "mis. tas kulit asli", "tr": "örn. gerçek deri çanta", "ur": "مثلاً: اصلی چمڑے کا بیگ"}, "سطرين عن المنتج: إيه هو، ولمين، وإيه اللي يميّزه.": {"en": "Two lines about the product: what it is, who it is for, and what makes it different.", "fr": "Deux lignes sur le produit : ce que c'est, pour qui, et ce qui le distingue.", "es": "Dos líneas sobre el producto: qué es, para quién y qué lo distingue.", "de": "Zwei Zeilen zum Produkt: was es ist, für wen, und was es besonders macht.", "pt": "Duas linhas sobre o produto: o que é, para quem e o que o distingue.", "ru": "Две строки о товаре: что это, для кого и чем он отличается.", "zh": "用两行介绍产品：是什么、给谁用、有什么特别。", "hi": "उत्पाद के बारे में दो पंक्तियाँ: क्या है, किसके लिए है, और क्या ख़ास है।", "id": "Dua baris tentang produk: apa itu, untuk siapa, dan apa istimewanya.", "tr": "Ürün hakkında iki satır: ne olduğu, kime uygun olduğu ve onu neyin ayırdığı.", "ur": "مصنوعات کے بارے میں دو سطریں: کیا ہے، کس کے لیے ہے، اور کیا خاص ہے۔"}, "جلد طبيعي مدبوغ نباتيًا&#10;خياطة يد&#10;ضمان سنة على الخياطة": {"en": "Genuine vegetable-tanned leather&#10;Hand stitching&#10;One-year stitching warranty", "fr": "Cuir véritable tanné végétal&#10;Cousu main&#10;Garantie d'un an sur la couture", "es": "Cuero genuino curtido al vegetal&#10;Cosido a mano&#10;Un año de garantía en la costura", "de": "Echtes pflanzlich gegerbtes Leder&#10;Handnaht&#10;Ein Jahr Garantie auf die Naht", "pt": "Couro legítimo curtido a vegetal&#10;Costura à mão&#10;Um ano de garantia na costura", "ru": "Натуральная кожа растительного дубления&#10;Ручная прошивка&#10;Гарантия на шов один год", "zh": "植鞣真皮&#10;手工缝制&#10;缝线保修一年", "hi": "असली वनस्पति-टैन चमड़ा&#10;हाथ की सिलाई&#10;सिलाई पर एक साल की गारंटी", "id": "Kulit asli samak nabati&#10;Jahitan tangan&#10;Garansi jahitan satu tahun", "tr": "Gerçek bitkisel tabaklanmış deri&#10;El dikişi&#10;Dikişte bir yıl garanti", "ur": "اصلی سبزی تراش چمڑا&#10;ہاتھ کی سلائی&#10;سلائی پر ایک سال کی ضمانت"}, "الخامة: جلد بقري&#10;المقاس: 30 × 20 سم&#10;الوزن: 600 جم": {"en": "Material: cowhide&#10;Size: 30 × 20 cm&#10;Weight: 600 g", "fr": "Matière : cuir de vache&#10;Taille : 30 × 20 cm&#10;Poids : 600 g", "es": "Material: cuero vacuno&#10;Medidas: 30 × 20 cm&#10;Peso: 600 g", "de": "Material: Rindsleder&#10;Größe: 30 × 20 cm&#10;Gewicht: 600 g", "pt": "Material: couro bovino&#10;Tamanho: 30 × 20 cm&#10;Peso: 600 g", "ru": "Материал: коровья кожа&#10;Размер: 30 × 20 см&#10;Вес: 600 г", "zh": "材质：牛皮&#10;尺寸：30 × 20 厘米&#10;重量：600 克", "hi": "सामग्री: गाय का चमड़ा&#10;आकार: 30 × 20 सेमी&#10;वज़न: 600 ग्राम", "id": "Bahan: kulit sapi&#10;Ukuran: 30 × 20 cm&#10;Berat: 600 g", "tr": "Malzeme: sığır derisi&#10;Ölçü: 30 × 20 cm&#10;Ağırlık: 600 g", "ur": "مواد: گائے کا چمڑا&#10;سائز: 30 × 20 سینٹی میٹر&#10;وزن: 600 گرام"}, "مثال: الشحن خلال 3 أيام عمل، والدفع عند الاستلام.": {"en": "e.g. shipping within 3 working days, cash on delivery.", "fr": "ex. livraison sous 3 jours ouvrés, paiement à la livraison.", "es": "p. ej. envío en 3 días laborables, pago contra reembolso.", "de": "z. B. Versand in 3 Werktagen, Zahlung bei Lieferung.", "pt": "ex.: envio em 3 dias úteis, pagamento na entrega.", "ru": "напр. доставка за 3 рабочих дня, оплата при получении.", "zh": "例如：3 个工作日内发货，货到付款。", "hi": "जैसे: 3 कार्यदिवसों में शिपिंग, डिलीवरी पर भुगतान।", "id": "mis. pengiriman dalam 3 hari kerja, bayar saat diterima.", "tr": "örn. 3 iş günü içinde kargo, kapıda ödeme.", "ur": "مثلاً: 3 کاروباری دنوں میں شپنگ، ڈیلیوری پر ادائیگی۔"}, "اطلب دلوقتي": {"en": "Order now", "fr": "Commander", "es": "Pedir ahora", "de": "Jetzt bestellen", "pt": "Pedir agora", "ru": "Заказать сейчас", "zh": "立即下单", "hi": "अभी ऑर्डर करें", "id": "Pesan sekarang", "tr": "Şimdi sipariş ver", "ur": "ابھی آرڈر کریں"}, "ارفع صورة المنتج": {"en": "Upload the product photo", "fr": "Téléverser la photo du produit", "es": "Sube la foto del producto", "de": "Produktfoto hochladen", "pt": "Enviar a foto do produto", "ru": "Загрузить фото товара", "zh": "上传产品照片", "hi": "उत्पाद की फ़ोटो अपलोड करें", "id": "Unggah foto produk", "tr": "Ürün fotoğrafını yükle", "ur": "پروڈکٹ کی تصویر اپ لوڈ کریں"}, "اختيار الصورة الرئيسية": {"en": "Choose the main photo", "fr": "Choisir la photo principale", "es": "Elegir la foto principal", "de": "Hauptfoto wählen", "pt": "Escolher a foto principal", "ru": "Выбрать главное фото", "zh": "选择主图", "hi": "मुख्य फ़ोटो चुनें", "id": "Pilih foto utama", "tr": "Ana fotoğrafı seç", "ur": "مرکزی تصویر منتخب کریں"}, "اختيار صور المعرض": {"en": "Choose the gallery photos", "fr": "Choisir les photos de la galerie", "es": "Elegir las fotos de la galería", "de": "Galeriefotos wählen", "pt": "Escolher as fotos da galeria", "ru": "Выбрать фото галереи", "zh": "选择图库照片", "hi": "गैलरी की फ़ोटो चुनें", "id": "Pilih foto galeri", "tr": "Galeri fotoğraflarını seç", "ur": "گیلری کی تصاویر منتخب کریں"}, "معاينة الصفحة": {"en": "Page preview", "fr": "Aperçu de la page", "es": "Vista previa de la página", "de": "Seitenvorschau", "pt": "Prévia da página", "ru": "Предпросмотр страницы", "zh": "页面预览", "hi": "पेज पूर्वावलोकन", "id": "Pratinjau halaman", "tr": "Sayfa önizlemesi", "ur": "صفحے کا پیش منظر"}, "حجم المعاينة": {"en": "Preview size", "fr": "Taille de l'aperçu", "es": "Tamaño de la vista previa", "de": "Vorschaugröße", "pt": "Tamanho da prévia", "ru": "Размер предпросмотра", "zh": "预览尺寸", "hi": "पूर्वावलोकन का आकार", "id": "Ukuran pratinjau", "tr": "Önizleme boyutu", "ur": "پیش منظر کا سائز"}, "صورة المنتج": {"en": "Product photo", "fr": "Photo du produit", "es": "Foto del producto", "de": "Produktfoto", "pt": "Foto do produto", "ru": "Фото товара", "zh": "产品照片", "hi": "उत्पाद की फ़ोटो", "id": "Foto produk", "tr": "Ürün fotoğrafı", "ur": "پروڈکٹ کی تصویر"}, "معاينة صفحة المتجر": {"en": "Store page preview", "fr": "Aperçu de la page boutique", "es": "Vista previa de la página de la tienda", "de": "Vorschau der Shopseite", "pt": "Prévia da página da loja", "ru": "Предпросмотр страницы магазина", "zh": "商店页面预览", "hi": "स्टोर पेज का पूर्वावलोकन", "id": "Pratinjau halaman toko", "tr": "Mağaza sayfası önizlemesi", "ur": "اسٹور صفحے کا پیش منظر"}}


def localize_attrs(html, lang):
    if lang == 'ar':
        return html
    for ar, table in ATTR_TX.items():
        v = table.get(lang)
        if v:
            html = html.replace('"%s"' % ar, '"%s"' % v)
    return html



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
    html = localize_attrs(html, lang)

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
