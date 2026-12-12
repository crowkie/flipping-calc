#!/usr/bin/bash
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
case "${1:-}" in
  --package)
    : "${DESTDIR:?Ange en byggkatalog}"
    prefix="$DESTDIR/usr" ;;
  --deps)
    exec sudo pacman -S --needed python python-gobject gtk4 webkitgtk-6.0 python-numpy ;;
  '')
    prefix="$HOME/.local"
    if ! /usr/bin/python -I -c 'import numpy,gi; gi.require_version("WebKit","6.0");gi.require_version("Gtk","4.0");from gi.repository import WebKit,Gtk'; then
      echo "Beroenden saknas. Kör ./install.sh --deps och sedan ./install.sh" >&2
      exit 1
    fi ;;
  *) echo "Använd ./install.sh [--deps]" >&2; exit 2 ;;
esac
base="$prefix/lib/flipping-calc"
install -Dm755 flipping-calc "$prefix/bin/flipping-calc"
install -Dm644 app/*.py -t "$base"
install -Dm644 app/ui/* -t "$base/ui"
install -Dm644 tests/smoke.js "$prefix/lib/flipping-calc/tests/smoke.js"
install -Dm644 app/ui/flipping-calc.svg "$prefix/share/icons/hicolor/scalable/apps/flipping-calc.svg"
install -Dm644 LICENSE "$prefix/share/licenses/flipping-calc/LICENSE"
install -Dm644 README.md "$prefix/share/doc/flipping-calc/README.md"
desktop="$prefix/share/applications/flipping-calc.desktop"
install -Dm644 flipping-calc.desktop "$desktop"
if [[ ${1:-} != --package ]]; then
  /usr/bin/python - "$desktop" "$prefix" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1])
exe=sys.argv[2]+'/bin/flipping-calc'
exe=exe.replace('%','%%').replace('\\','\\\\\\\\')
for ch in ('"', '`', '$'):
    exe=exe.replace(ch,'\\\\'+ch)
p.write_text(p.read_text().replace('Exec=flipping-calc','Exec="'+exe+'"'))
PY
  echo "Installerad. Starta från programmenyn eller $prefix/bin/flipping-calc"
fi
