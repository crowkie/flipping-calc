#!/usr/bin/python
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
import gi
gi.require_version('Gtk','4.0')
gi.require_version('WebKit','6.0')
from gi.repository import Gtk, Gdk, GLib, WebKit

ROOT=Path(__file__).resolve().parent
DATA=Path(os.environ.get("XDG_DATA_HOME") or Path.home()/".local/share")/"flipping-calc"
TEST='--smoke' in sys.argv

class Calculator(Gtk.Application):
    def __init__(self):
        super().__init__(application_id='se.flipping.Calc' + ('.Test' if TEST else ''))
        self.worker=None
        self.failed=True

    def do_activate(self):
        if self.get_active_window():
            self.get_active_window().present()
            return
        window=Gtk.ApplicationWindow(application=self,title="Flipping Calc",default_width=1080,default_height=800)
        window.set_icon_name('flipping-calc')
        self.view=WebKit.WebView()
        bg=Gdk.RGBA()
        bg.parse('#101015')
        self.view.set_background_color(bg)
        self.view.get_settings().set_enable_developer_extras(False)
        manager=self.view.get_user_content_manager()
        manager.connect('script-message-received::host',self.receive)
        manager.register_script_message_handler('host',None)
        keys=Gtk.EventControllerKey()
        keys.set_propagation_phase(Gtk.PropagationPhase.CAPTURE)
        keys.connect('key-pressed',self.key)
        window.add_controller(keys)
        self.view.connect('context-menu',lambda *args:True)
        self.view.connect('decide-policy',self.policy)
        window.set_child(self.view)
        self.view.load_uri((ROOT/'ui/index.html').as_uri())
        window.present()
        if TEST:
            GLib.timeout_add_seconds(18,self.quit)

    def policy(self,view,decision,kind):
        if kind in (WebKit.PolicyDecisionType.NAVIGATION_ACTION,WebKit.PolicyDecisionType.NEW_WINDOW_ACTION):
            if decision.get_navigation_action().get_request().get_uri()!=(ROOT/'ui/index.html').as_uri():
                decision.ignore()
                return True
        return False

    def js(self,code):
        self.view.evaluate_javascript(code,-1,None,None,None,None,None)
        return False

    def key(self,controller,key,*args):
        if key==Gdk.KEY_Escape:
            self.stop()
            self.view.set_is_muted(True)
            self.js("window.emergency?.()")
            return True
        return False

    def stop(self):
        if self.worker and self.worker.poll() is None:
            self.worker.kill()
        self.worker=None

    def receive(self,manager,value):
        msg=json.loads(value.to_string())
        path=DATA/'state.json'
        if msg[0]=='stop':
            self.stop()
            self.view.set_is_muted(True)
        elif msg[0]=='shutdown' and not TEST:
            self.stop()
            self.quit()
        elif msg[0]=='unmute':
            self.view.set_is_muted(False)
        elif msg[0]=='ready':
            try:
                state=json.loads(path.read_text()) if not TEST else {}
                if not isinstance(state,dict):
                    state={}
            except (OSError,ValueError):
                state={}
            self.js('boot('+json.dumps(state)+')')
            if TEST:
                self.js(((ROOT if (ROOT/'tests').exists() else ROOT.parent)/'tests/smoke.js').read_text())
        elif msg[0]=='save' and not TEST:
            try:
                DATA.mkdir(parents=True,exist_ok=True)
                tmp=path.with_suffix('.tmp')
                tmp.write_text(json.dumps(msg[1]))
                tmp.replace(path)
            except OSError:
                self.js("say('Kunde inte spara lokalt.')")
        elif msg[0]=='calc':
            self.stop()
            process=self.worker=subprocess.Popen([sys.executable,'-I',str(ROOT/'engine.py')],
                stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
                env=dict(os.environ,OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1'))
            def compute():
                try:
                    output=process.communicate(json.dumps(msg[2:]),timeout=6)[0]
                    result=json.loads(output)
                except (ValueError,subprocess.TimeoutExpired):
                    process.kill()
                    process.wait()
                    result={'error':'Beräkningsgränsen nåddes.'}
                if process is self.worker:
                    GLib.idle_add(self.js,'answer('+json.dumps(msg[1])+','+json.dumps(result)+')')
            threading.Thread(target=compute,daemon=True).start()
        elif TEST and msg[0]=='report':
            print(msg[1],flush=True)
            self.failed=msg[1]!='OK'
            self.quit()

Gtk.init_check()
if Gdk.Display.get_default() is None:
    sys.exit("Ingen bildskärm tillgänglig. Kör i en Wayland- eller X11-session.")
app=Calculator()
app.run(sys.argv[:1])
app.stop()
if TEST and app.failed:
    sys.exit(1)
