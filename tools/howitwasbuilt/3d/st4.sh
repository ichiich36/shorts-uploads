# st4.sh <aus.jpg> <spalten> <breite> <zeiten,…>  Standbilder in 4 Prozessen, abwechselnd verteilt. Einzelbilder bleiben in /tmp/st4
rm -rf /tmp/st4; mkdir -p /tmp/st4; export NODE_PATH=$(npm root -g)
for k in 0 1 2 3; do Z=$(echo $4 | tr ',' '\n' | awk -v k=$k '(NR-1)%4==k' | paste -sd,); [ -n "$Z" ] && node render.js /tmp/st4 $Z | grep -v 'ms/Bild' & done; wait; sh sheet.sh /tmp/st4 $1 $2 $3
