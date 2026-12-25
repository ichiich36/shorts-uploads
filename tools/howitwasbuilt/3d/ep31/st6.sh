# st5.sh <aus.jpg> <spalten> <breite> <zeiten,…>  wie st4, aber zusammenhaengende Zeiten je Prozess (Welten nur einmal bauen)
rm -rf ${5:-/tmp/st4}; mkdir -p ${5:-/tmp/st4}; export NODE_PATH=$(npm root -g); N=$(echo $4 | tr ',' '\n' | wc -l)
for k in 0 1 2 3; do Z=$(echo $4 | tr ',' '\n' | awk -v k=$k -v n=$N 'int((NR-1)*4/n)==k' | paste -sd,); [ -n "$Z" ] && node render.js ${5:-/tmp/st4} $Z | grep -v 'ms/Bild\|non-indexed' | cut -c1-400 | head -8 & done; wait; sh sheet.sh ${5:-/tmp/st4} $1 $2 $3
