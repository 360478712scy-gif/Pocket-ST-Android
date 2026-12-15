#!/bin/bash
set -eu
rev=06bde939fb1e9c4c8d8641d810f0a916b5bce127
mkdir -p build/st build/mvu build/base
cp deps/package*.json build/mvu/
src="${ST_REPO:-build/upstream}"
if [ ! -d "$src/.git" ];then
 git init -q "$src"
 git -C "$src" fetch --depth=1 https://github.com/SillyTavern/SillyTavern.git "$rev"
fi
git -C "$src" archive "$rev" default src public server.js package.json package-lock.json webpack.config.js LICENSE | tar -xf - -C build/st
git -C "$src" archive "$rev" default/config.yaml default/content/index.json default/content/settings.json src/server-main.js src/endpoints/characters.js public/index.html public/script.js public/scripts/openai.js public/scripts/world-info.js public/scripts/extensions/regex/engine.js |tar -xf - -C build/base
