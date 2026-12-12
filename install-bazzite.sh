#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$(realpath "$0")")"
command -v distrobox >/dev/null || { echo 'Distrobox saknas.' >&2; exit 1; }
box=flipping-calc-arch
if ! distrobox list --no-color | awk -F'|' '{gsub(/ /,"",$2);print $2}' | grep -Fxq "$box"; then
  distrobox create --yes --name "$box" --image docker.io/library/archlinux:latest
fi
distrobox enter "$box" -- bash -ec '
  sudo pacman -Syu --needed base-devel desktop-file-utils python python-gobject gtk4 webkitgtk-6.0 python-numpy noto-fonts noto-fonts-emoji
  makepkg -fi
  distrobox-export --app flipping-calc
'
