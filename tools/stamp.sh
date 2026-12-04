#!/bin/sh
# Stamp every asset URL with one version so a visitor never mixes cached and fresh files.
set -e
cd "$1"; S=$(date +%y%m%d%H%M)
sed -E -i "s/\?v=[A-Za-z0-9]+/?v=$S/g" index.html acessivel.html js/app.js js/music.js js/rig.js
echo "stamped $S"
