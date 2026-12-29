#!/usr/bin/env python3
"""Збирає fito/www/index.html з частин у fito/src."""
import pathlib
src = pathlib.Path(__file__).parent
out = src.parent / 'www'
out.mkdir(exist_ok=True)
html = (src/'app.html').read_text(encoding='utf-8')
for mark, f in (('<!--DATA-->','data.js'), ('<!--ENGINE-->','engine.js'),
                ('<!--DIET-->','diet.js'), ('<!--CASES-->','cases.js'), ('<!--INTER-->','inter.js'), ('<!--COND-->','conduct.js'), ('<!--PARTS-->','parts.js'), ('<!--APP-->','qrgen.min.js'), ('<!--APP2-->','app.js')):
    html = html.replace(mark, '<script>\n' + (src/f).read_text(encoding='utf-8') + '\n</script>')
(out/'index.html').write_text(html, encoding='utf-8')
print('www/index.html:', len((out/'index.html').read_text(encoding='utf-8')), 'символів')
