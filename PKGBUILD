# Local PKGBUILD. Run from the unpacked source tree.
pkgname=flipping-calc
pkgver=1.2.0
pkgrel=1
pkgdesc='Offline scientific calculator with bureaucratic chaos'
arch=('any')
license=('MIT')
depends=('python' 'python-gobject' 'gtk4' 'webkitgtk-6.0' 'python-numpy')
checkdepends=('desktop-file-utils')
options=('!strip' '!debug')
check() {
  cd "$startdir"
  desktop-file-validate flipping-calc.desktop
  python -B -m unittest discover -s tests
}
package() {
  cd "$startdir"
  DESTDIR="$pkgdir" bash ./install.sh --package
}
