"""Build index.html from src/.

Bundles src/main.js (with three.js) using esbuild, then inlines the script,
the stylesheet, the fonts and the favicon into one self-contained page.

    npm install
    python3 build.py
"""
import base64
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
OUT_JS = os.path.join(ROOT, 'build', 'bundle.js')

# Mirrors _headers and .htaccess, minus frame-ancestors (ignored in a meta tag).
CSP = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
       "font-src data:; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; "
       "connect-src 'self'; base-uri 'none'; form-action 'none'")


def read(*parts, mode='r'):
    with open(os.path.join(ROOT, *parts), mode) as fh:
        return fh.read()


def b64(*parts):
    return base64.b64encode(read(*parts, mode='rb')).decode()


def bundle():
    esbuild = os.path.join(ROOT, 'node_modules', '.bin', 'esbuild')
    if not os.path.exists(esbuild):
        sys.exit('esbuild not found: run "npm install" first')
    os.makedirs(os.path.dirname(OUT_JS), exist_ok=True)
    subprocess.run([esbuild, os.path.join(SRC, 'main.js'), '--bundle', '--format=iife', '--minify',
                    '--legal-comments=eof', '--log-level=warning', '--outfile=' + OUT_JS], check=True)
    js = read('build', 'bundle.js')
    if '</script' in js.lower():
        sys.exit('bundle contains "</script", which would break the inline script tag')
    return js


def main():
    js = bundle()
    css = (read('src', 'style.css')
           .replace('__FONT_BOWLBY__', b64('src', 'fonts', 'bowlby-one-latin-400-normal.woff2'))
           .replace('__FONT_OVERPASS_400__', b64('src', 'fonts', 'overpass-latin-400-normal.woff2'))
           .replace('__FONT_OVERPASS_700__', b64('src', 'fonts', 'overpass-latin-700-normal.woff2')))
    body = read('src', 'body.html')
    fav = b64('assets', 'favicon-64.png')
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#000000">
<meta name="description" content="Spoiler-gated 3D map of the Iron Tangle, floor 4 of Dungeon Crawler Carl book 3.">
<title>Iron Tangle 3D Map</title>
<link rel="icon" href="data:image/png;base64,{fav}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="assets/icon-192.png">
<style>{css}</style>
</head>
<body>
{body}
<script>{js}</script>
<script>if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{{}});</script>
</body>
</html>
"""
    with open(os.path.join(ROOT, 'index.html'), 'w', newline='\n') as fh:
        fh.write(html)
    print('index.html: %d bytes' % len(html.encode()))


if __name__ == '__main__':
    main()
