#!/bin/bash
set -eu
source ./env
mkdir -p build/st
bash upstream.sh
(cd build/st
 npm ci --ignore-scripts --no-audit --no-fund
 node --input-type=module -e "import webpack from 'webpack';import cfg from './webpack.config.js';let c=cfg({forceDist:true});c.output.path=process.cwd()+'/built';c.cache=false;webpack(c,(err,stats)=>{if(err||stats.hasErrors())throw Error(err||stats.toString('errors-only'))})"
 npm prune --omit=dev --ignore-scripts --no-audit --no-fund)
python3 mvu.py
(cd build/mvu; npm ci --ignore-scripts --no-audit --no-fund; ./node_modules/.bin/esbuild entry.js --bundle --platform=browser --format=esm --outfile=../mvu.js --minify)
python3 deps.py
python3 libs.py
bash build.sh
