# sh shot.sh <dir> <out.jpg> <cols> <t...>
d=$1; o=$2; c=$3; shift 3; python3 "$(dirname "$0")/apply.py" $d && cd $d && node --check film.js && rm -f out/stills/* && node engine/render.js stills "$@" 2>&1 | grep -i "error\|warn" ; montage out/stills/*.png -tile ${c}x -geometry 400x+4+4 -quality 85 out/$o
