"""Copy index.html into about/, projects/, stack/, experience/ and contact/.

GitHub Pages only serves files, so /stack needs a real stack/index.html. Each copy is the
full home page: assets/js/routes.js reads the address and jumps to the right section, with
no redirect. Run this after every change to index.html:  python _tools/build_routes.py
"""
from pathlib import Path

root = Path(__file__).resolve().parent.parent
home = (root / 'index.html').read_bytes()
for route in ('about', 'projects', 'stack', 'experience', 'contact'):
    (root / route).mkdir(exist_ok=True)
    (root / route / 'index.html').write_bytes(home)
    print('wrote', f'{route}/index.html')
