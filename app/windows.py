"""Qt WebEngine host for Windows. Run with start-windows.cmd."""
import json
import os
from pathlib import Path
import sys
from PySide6.QtCore import QFile, QIODevice, QObject, QProcess, QTimer, QUrl, Slot
from PySide6.QtGui import QIcon
from PySide6.QtWidgets import QApplication
from PySide6.QtWebChannel import QWebChannel
from PySide6.QtWebEngineCore import QWebEnginePage, QWebEngineScript
from PySide6.QtWebEngineWidgets import QWebEngineView

ROOT = Path(__file__).resolve().parent
INDEX = QUrl.fromLocalFile(str(ROOT / 'ui/index.html'))
STATE = Path(os.environ.get('LOCALAPPDATA', Path.home())) / 'FlippingCalc/state.json'
TEST = '--smoke' in sys.argv


class Page(QWebEnginePage):
    def acceptNavigationRequest(self, url, kind, main):
        return main and url == INDEX


class Host(QObject):
    def __init__(self, page):
        super().__init__(page)
        self.page = page
        self.process = None
        self.failed = TEST

    def stop(self):
        if self.process is not None:
            proc, self.process = self.process, None
            proc.kill()
            proc.waitForFinished(500)

    def calculate(self, number, args):
        self.stop()
        proc = self.process = QProcess(self)
        timer = QTimer(proc)
        timer.setSingleShot(True)
        timer.timeout.connect(proc.kill)

        def finish(*_):
            timer.stop()
            proc.deleteLater()
            if self.process is not proc:
                return
            self.process = None
            try:
                result = json.loads(bytes(proc.readAllStandardOutput()))
            except ValueError:
                result = {'error': 'Beräkningen avbröts eller tog för lång tid.'}
            self.page.runJavaScript(f'answer({int(number)},{json.dumps(result)})')

        proc.finished.connect(finish)
        proc.errorOccurred.connect(lambda e: finish() if e == QProcess.ProcessError.FailedToStart else None)
        proc.start(sys.executable, ['-I', str(ROOT / 'engine.py')])
        proc.write(json.dumps(args).encode())
        proc.closeWriteChannel()
        timer.start(6000)

    @Slot(str)
    def postMessage(self, payload):
        action, *args = json.loads(payload)
        if action == 'ready':
            try:
                state = {} if TEST else json.loads(STATE.read_text(encoding='utf-8'))
            except (OSError, ValueError):
                state = {}
            self.page.runJavaScript('boot(' + json.dumps(state if isinstance(state, dict) else {}) + ')')
            if TEST:
                self.page.runJavaScript((ROOT.parent / 'tests/smoke.js').read_text(encoding='utf-8'))
        elif action == 'calc':
            self.calculate(args[0], args[1:])
        elif action == 'save' and not TEST:
            try:
                STATE.parent.mkdir(parents=True, exist_ok=True)
                temp = STATE.with_suffix('.tmp')
                temp.write_text(json.dumps(args[0]), encoding='utf-8')
                temp.replace(STATE)
            except OSError:
                self.page.runJavaScript("say('Kunde inte spara lokalt.')")
        elif action == 'stop':
            self.page.setAudioMuted(True)
            self.stop()
        elif action == 'unmute':
            self.page.setAudioMuted(False)
        elif action == 'shutdown':
            app.quit()
        elif TEST and action == 'report':
            print(args[0])
            self.failed = args[0] != 'OK'
            app.quit()


if __name__ == '__main__':
    app = QApplication(sys.argv[:1])
    app.setWindowIcon(QIcon(str(ROOT / 'ui/flipping-calc.svg')))
    view = QWebEngineView()
    page = Page(view)
    view.setPage(page)
    host = Host(page)
    channel = QWebChannel(page)
    channel.registerObject('host', host)
    page.setWebChannel(channel)
    script = QWebEngineScript()
    resource = QFile(':/qtwebchannel/qwebchannel.js')
    if not resource.open(QIODevice.OpenModeFlag.ReadOnly):
        sys.exit('Qt WebChannel saknas.')
    script.setSourceCode(bytes(resource.readAll()).decode())
    script.setInjectionPoint(QWebEngineScript.InjectionPoint.DocumentCreation)
    script.setWorldId(0)
    page.scripts().insert(script)
    view.setWindowTitle('Flipping Calc')
    view.resize(1080, 800)
    view.load(INDEX)
    view.show()
    app.aboutToQuit.connect(host.stop)
    if TEST:
        QTimer.singleShot(25000, app.quit)
    app.exec()
    sys.exit(int(host.failed))
