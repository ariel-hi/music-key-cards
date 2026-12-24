"""Build the silent, self-contained browser edition from treble-v1.0.0 (Python 3.11+)."""
import base64
import hashlib
import json
from pathlib import Path
import re
import sqlite3
import sys
import zipfile

deck = Path(sys.argv[1])
if hashlib.sha256(deck.read_bytes()).hexdigest() != 'aef2175b06662a7fd13f58a3efadfb2e4a44720274538ea79cb90fe9d49f385d':
    raise ValueError('Expected the original treble-v1.0.0 deck')
cards = []
with zipfile.ZipFile(deck) as z:
    names = {name: k for k, name in json.loads(z.read('media')).items()}
    db = sqlite3.connect(':memory:')
    db.deserialize(z.read('collection.anki2'))
    for row, in db.execute('SELECT flds FROM notes ORDER BY id'):
        cid, kind, q, staff, result, why, _, _, link = row.split(chr(31))
        slug = link.split('#key-')[1]
        step = sum(c['slug'] == slug for c in cards) + 1
        png = z.read(names[cid + '.png'])
        alt = re.search(r'alt="([^"]+)"', staff).group(1)
        cards.append(dict(slug=slug, step=step, q=q, alt=alt,
                          answer=result.replace('<br>', ' / '), why=why,
                          image='data:image/png;base64,' + base64.b64encode(png).decode()))
    db.close()
assert len(cards) == 45
for i in range(0, 45, 3):
    group = cards[i:i+3]
    assert [c['step'] for c in group] == [1, 2, 3]
    assert all(c['slug'] == group[0]['slug'] for c in group)
    assert 'major' in group[0]['answer']
cards = cards[3:] + cards[:3]
template = Path('treble.template.html').read_text(encoding='utf8')
data = json.dumps(cards, separators=(',', ':')).replace('<', r'\u003c')
Path('treble.html').write_text(template.replace('CARDS_JSON', data), encoding='utf8', newline='\n')
