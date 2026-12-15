"""Bundle the game so a saved copy works on file:// with no local server."""
from pathlib import Path
import base64
import hashlib
import json

def url(asset, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(Path('assets',asset).read_bytes()).decode()

def read(name):
    return Path('src',name).read_text()

def build():
    css='\n'.join(read(name+'.css') for name in ['style','cup','career'])
    for name in ['Jam','JamBold']:
        css=css.replace(name+'.woff2',url(name+'.woff2','font/woff2'))
    page=read('shell.html').replace('STYLES',css).replace('STUDIO_PNG',url('studio.png','image/png'))
    scripts=['sprites','app','arcade','ui','cup','career','desk','story']
    for name in scripts:
        page=page.replace('/*'+name+'*/',read(name+'.js'))
    page=page.replace('/*APP_MANIFEST*/{}',Path('manifest.webmanifest').read_text().strip())
    Path('index.html').write_text(page)
    files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','maskable-512.png']
    worker=read('worker.js').replace('ASSETS',json.dumps(files))
    digest=hashlib.sha256(worker.encode())
    for name in files:
        digest.update(Path(name).read_bytes())
    Path('sw.js').write_text(worker.replace('BUILD_ID',digest.hexdigest()[:16]))

if __name__=='__main__':
    build()
