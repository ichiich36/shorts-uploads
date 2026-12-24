# fehlende Bilder neu rendern, in 4 Teilen
export NODE_PATH=$(npm root -g); K=4; N=$(wc -l < rest.txt); N=$((N+1)); for i in $(seq 0 $((K-1))); do A=$(sed -n "$((i*N/K+1))p" rest.txt); Z=$(sed -n "$(((i+1)*N/K))p" rest.txt); [ -z "$Z" ] && Z=$(tail -1 rest.txt); node render.js fr $A:$((Z+1)) > r$i.log 2>&1 & done; wait
