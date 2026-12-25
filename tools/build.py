#!/usr/bin/env python3
"""Genera public/index.html (español) y public/<idioma>/index.html a partir de src/index.html.

El texto en español vive en src/index.html. Cada idioma extra es un i18n/<idioma>.json
con pares [texto en español, traducción]. Uso: python3 tools/build.py
"""
import json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
src = (RAIZ / 'src/index.html').read_text(encoding='utf-8')
idiomas = [json.loads(p.read_text(encoding='utf-8')) for p in sorted((RAIZ / 'i18n').glob('*.json'))]
todos = [{'lang': 'es', 'dir': '', 'nombre': 'ES', 'titulo': 'Español'}] + [
    dict(i, nombre=i['lang'].upper(), titulo={'en': 'English'}.get(i['lang'], i['lang'])) for i in idiomas]
URL = 'https://www.invtotalmining.com/'

def ruta(i):
    return i['dir'] + '/' if i['dir'] else ''

errores = 0
for actual in todos:
    html = src
    for es, tr in actual.get('pairs', []):
        n = html.count(es)
        if n == 0:
            print(f"[{actual['lang']}] no encontrado: {es[:70]}", file=sys.stderr); errores += 1
        html = html.replace(es, tr)
    pref = '../' if actual['dir'] else ''
    if pref:
        html = re.sub(r'((?:src|href|srcset|content)=")(img|css|js|vendor|docs)/', r'\1' + pref + r'\2/', html)
    propia = URL + ruta(actual)
    hreflang = f'<link rel="canonical" href="{propia}">\n<meta property="og:url" content="{propia}">\n'
    hreflang += '\n'.join(f'<link rel="alternate" hreflang="{i["lang"]}" href="{URL}{ruta(i)}">' for i in todos)
    hreflang += f'\n<link rel="alternate" hreflang="x-default" href="{URL}">'
    enlaces = ''.join(
        f'<a href="{pref}{ruta(i)}" lang="{i["lang"]}" hreflang="{i["lang"]}" title="{i["titulo"]}"'
        + (' aria-current="page"' if i is actual else '') + f'>{i["nombre"]}</a>' for i in todos)
    html = html.replace('<!--HREFLANG-->', hreflang)
    html = html.replace('<!--IDIOMAS-->', f'<div class="idiomas" aria-label="Idioma / Language">{enlaces}</div>')
    destino = RAIZ / 'public' / ruta(actual) / 'index.html'
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(html, encoding='utf-8')
    print('escrito', destino.relative_to(RAIZ))

sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
sitemap += ''.join(f'  <url><loc>{URL}{ruta(i)}</loc></url>\n' for i in todos) + '</urlset>\n'
(RAIZ / 'public/sitemap.xml').write_text(sitemap, encoding='utf-8')
(RAIZ / 'public/robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n', encoding='utf-8')
sys.exit(1 if errores else 0)
