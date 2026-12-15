"""Run behavior checks on the packed game with an isolated, offscreen WebEngine page."""
import os
import tempfile
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix="prompt-jam-check-") as work:
    os.environ.update(QT_QPA_PLATFORM='offscreen',
                      QTWEBENGINE_CHROMIUM_FLAGS='--disable-gpu --mute-audio',
                      XDG_CACHE_HOME=work+'/cache', XDG_CONFIG_HOME=work+'/config',
                      XDG_DATA_HOME=work+'/data')
    from PySide6.QtCore import QUrl, QTimer
    from PySide6.QtWidgets import QApplication
    from PySide6.QtWebEngineWidgets import QWebEngineView
    app=QApplication([])
    browser=QWebEngineView()
    browser.resize(1280,720)
    browser.show()
    def finish(result):
        print(result)
        app.exit(0 if result and json.loads(result).get('passed') else 1)
    def run(ok):
        if not ok:
            app.exit(1)
            return
        browser.page().runJavaScript((root/'tests/checks.js').read_text(),finish)
    browser.loadFinished.connect(run)
    browser.load(QUrl.fromLocalFile(str(root/'index.html')))
    QTimer.singleShot(20000,lambda:app.exit(2))
    code=app.exec()
    browser.close()
    raise SystemExit(code)
