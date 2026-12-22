# st.sh <aus.jpg> <spalten> <breite> <zeiten,…>  (2 Prozesse parallel)
rm -rf /tmp/st; mkdir -p /tmp/st; export NODE_PATH=$(npm root -g)
A=$(echo $4 | tr ',' '\n' | awk 'NR<=n' n=$(( ($(echo $4 | tr ',' '\n' | wc -l)+1)/2 )) | paste -sd,); B=$(echo $4 | tr ',' '\n' | awk 'NR>n' n=$(( ($(echo $4 | tr ',' '\n' | wc -l)+1)/2 )) | paste -sd,)
node render.js /tmp/st $A & P1=$!; [ -n "$B" ] && node render.js /tmp/st $B; wait $P1; sh sheet.sh /tmp/st $1 $2 $3
