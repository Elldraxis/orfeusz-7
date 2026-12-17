# Skleja gre z plikow w src/ (w kolejnosci nazw):
#   index.html              - wersja online (sql.js z CDN, czcionki Google)
#   Orfeusz-7-offline.html  - wersja offline (sql.js z lib/sql-asm.js wklejony do pliku, bez zasobow z sieci)
import io, pathlib, re
d = pathlib.Path(__file__).parent
src = d / 'src'
out = ''.join(io.open(p, encoding='utf-8').read() for p in sorted(src.iterdir()) if p.suffix in ('.html', '.js'))
io.open(d / 'index.html', 'w', encoding='utf-8', newline='\n').write(out)
print('index.html', len(out.encode()), 'B')
CDN = '<script src="https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js"></script>'
lib = d / 'lib' / 'sql-asm.js'
if lib.exists() and CDN in out:
    js = io.open(lib, encoding='utf-8').read().replace('</script', '<\\/script')
    off = out.replace(CDN, '<script>' + js + '</script>', 1)
    off = re.sub(r'<link rel="(preconnect|stylesheet)" href="https://fonts\.googleapis\.com[^"]*"[^>]*>\n?', '', off)
    assert 'https://' not in re.sub(r'<script>.*?</script>', '', off, count=1, flags=re.S).split('<style>')[0], 'zasob z sieci w naglowku'
    io.open(d / 'Orfeusz-7-offline.html', 'w', encoding='utf-8', newline='\n').write(off)
    print('Orfeusz-7-offline.html', len(off.encode()), 'B')
