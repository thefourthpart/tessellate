"""Build the public release of Tessellate: the First Degree only, behind a password.

The ceremony data (lodge, shared building blocks and the First Degree) is joined into one script and
encrypted with the password (PBKDF2-SHA256 key, AES-256-GCM). The page asks for the password and
decrypts it in the browser, so the floorwork can't be read on the website without it.

    TESSELLATE_PASSWORD=... python tools/build_release.py --out _site [--version v1.0]

Needs the 'cryptography' package (pip install cryptography).
"""
import argparse
import base64
import json
import os
import re
import secrets
import shutil
import sys
from pathlib import Path

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ROOT = Path(__file__).resolve().parent.parent
# What the release offers, and the data scripts it needs (in load order).
AVAILABLE = ['first-single', 'first-multiple']
DATA = ['data/lodge.js', 'data/ritual.js', 'data/first-degree.js']
# Copied as they are: the app itself holds no ceremony content.
PLAIN = ['css', 'favicon.svg', 'js/engine.js', 'js/app.js']
ITERATIONS = 310_000


def encrypt(text, password):
    salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITERATIONS).derive(password.encode())
    ct = AESGCM(key).encrypt(iv, text.encode(), None)  # ciphertext followed by the tag, as WebCrypto expects
    b64 = lambda b: base64.b64encode(b).decode()
    return {'v': 1, 'iter': ITERATIONS, 'salt': b64(salt), 'iv': b64(iv), 'data': b64(ct)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='_site')
    ap.add_argument('--version', default=os.environ.get('GITHUB_REF_NAME', 'dev'))
    args = ap.parse_args()
    password = os.environ.get('TESSELLATE_PASSWORD')
    if not password:
        sys.exit('Set TESSELLATE_PASSWORD (in GitHub: Settings > Secrets and variables > Actions).')

    out = Path(args.out)
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    for p in PLAIN:
        src, dst = ROOT / p, out / p
        dst.parent.mkdir(parents=True, exist_ok=True)
        (shutil.copytree if src.is_dir() else shutil.copy2)(src, dst)
    for p in ['gate.js', 'gate.css']:
        (out / 'js' if p.endswith('.js') else out / 'css').mkdir(exist_ok=True)
        shutil.copy2(ROOT / 'release' / p, out / ('js' if p.endswith('.js') else 'css') / p)

    config = f'window.TessellateConfig = {json.dumps({"available": AVAILABLE, "version": args.version})};\n'
    bundle = config + '\n'.join((ROOT / p).read_text(encoding='utf-8') for p in DATA)
    (out / 'data.enc.json').write_text(json.dumps(encrypt(bundle, password)), encoding='utf-8')

    # The page: the data scripts and the app give way to the gate, which loads them once unlocked.
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    html = re.sub(r'\s*<script src="data/[^"]+"></script>', '', html)
    html = html.replace('<script src="js/app.js"></script>', '<script src="js/gate.js"></script>')
    # The Locations tick box is for working on the floorwork, not for the release.
    html, n = re.subn(r'\s*<label class="opt check"><input type="checkbox" id="optPlaces"> Locations</label>', '', html)
    assert n == 1, 'Locations tick box not found in index.html'
    html = html.replace('</head>', '  <link rel="stylesheet" href="css/gate.css">\n</head>')
    gate = (ROOT / 'release' / 'gate.html').read_text(encoding='utf-8').replace('{{version}}', args.version)
    html = html.replace('<body>', '<body class="locked">\n' + gate, 1)
    (out / 'index.html').write_text(html, encoding='utf-8')
    (out / '.nojekyll').write_text('')
    print(f'Built {args.version} into {out}')


if __name__ == '__main__':
    main()
