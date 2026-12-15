"""Bundle the game so a saved copy works on file:// with no local server."""
from pathlib import Path
import base64

def url(asset, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(Path('assets',asset).read_bytes()).decode()

def read(name):
    return Path('src',name).read_text()

def build():
    css=read('style.css')
    for name in ['Jam','JamBold']:
        css=css.replace(name+'.woff2',url(name+'.woff2','font/woff2'))
    page=read('shell.html').replace('STYLES',css).replace('STUDIO_PNG',url('studio.png','image/png'))
    scripts=['sprites','arcade','ui','story']
    for name in scripts:
        page=page.replace('/*'+name+'*/',read(name+'.js'))
    Path('index.html').write_text(page)

if __name__=='__main__':
    build()
