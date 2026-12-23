"""Build a standalone, offline-only HTML preview from the zero-dependency app."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
from html import escape
import re
root = Path(__file__).resolve().parent
app = root / "app"
def hash_src(s):
    return "'sha256-" + b64encode(sha256(s.encode()).digest()).decode() + "'"
def b64file(name):
    return b64encode((app / name).read_bytes()).decode()
doc = (app / 'index.html').read_text().replace('<html lang="en">','<html lang="en" data-offline-preview>')
css = (app / 'style.css').read_text().replace('"hindi.ttf"', '"data:font/ttf;base64,' + b64file('hindi.ttf') + '"')
doc = doc.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
scripts = []
for name in ('core','pay','ui'):
    s = (app / (name + '.js')).read_text()
    if '</script' in s.lower(): raise RuntimeError('Unexpected script closing sequence.')
    doc = doc.replace('<script defer src="' + name + '.js"></script>','<script>' + s + '</script>')
    scripts.append(hash_src(s))
policy = "default-src 'none'; script-src " + ' '.join(scripts) + "; style-src "+hash_src(css)+"; img-src data:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'"
doc = re.sub(r'(?<=Security-Policy" content=")[^"]+',lambda _:policy,doc)
doc = doc.replace('</body>','<template id="font-license">' + escape((app / 'FONT-LICENSE.txt').read_text()) + '</template></body>')
(root / 'Parrot-Post-Preview.html').write_text(doc)
