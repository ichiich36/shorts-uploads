cd "$(dirname "$0")" && cat lib_a.js lib_c.js lib_d.js fig.txt lib_b.js > lib.js && node --check lib.js
