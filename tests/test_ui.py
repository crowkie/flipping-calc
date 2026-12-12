"""Run production scripts in JavaScriptCore with minimal DOM doubles."""
from pathlib import Path
import unittest
import gi
gi.require_version("JavaScriptCore","6.0")
from gi.repository import JavaScriptCore

class Interface(unittest.TestCase):
    def test_interactions(self):
        ctx=JavaScriptCore.Context.new()
        for path in ('tests/dom.js','app/ui/scene.js','app/ui/chaos.js','app/ui/ambience.js','app/ui/app.js','tests/checks.js'):
            ctx.evaluate(Path(path).read_text(),-1)
            if err:=ctx.get_exception():
                self.fail(path+' '+err.report())
