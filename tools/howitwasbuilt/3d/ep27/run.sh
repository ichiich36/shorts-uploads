# run.sh <teile>: alle Bilder parallel, vorhandene werden uebersprungen
export NODE_PATH=$(npm root -g); N=2349; K=${1:-4}; for i in $(seq 0 $((K-1))); do node render.js fr $((i*N/K)):$(((i+1)*N/K)) > r$i.log 2>&1 & done; wait; echo fertig $(ls fr/*.jpg | wc -l)
