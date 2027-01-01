#!/bin/bash
# The code count on the giving page, for this repository. Run from the repository root.
# Lines written: every line added to an .html, .mjs, .css or .js file in the history of main, plus the 17 the first count carried.
# Lines standing: every line with something on it in those files today, plus the 21 of the licence.
# Hours: 2.4 x (thousands of lines written) ^ 1.05 person-months, 152 hours to the month. Dollars: hours x 180, to the thousand.
M=${1:-origin/main}
W=$(git log "$M" --numstat --format= | awk '$1!="-" && $3~/\.(html|mjs|css|js)$/{a+=$1}END{print a+17}')
S=$(( $(git ls-tree -r --name-only "$M" | grep -E '\.(html|mjs|css|js)$' | while read -r f; do git show "$M:$f"; done | grep -c '[^[:space:]]') + 21 ))
K=$(git rev-list --count "$M")
awk -v w="$W" -v s="$S" -v k="$K" 'BEGIN{h=int(2.4*exp(1.05*log(w/1000))*152+.5); printf "written %d, standing %d, commits %d, hours %d, dollars %d\n", w, s, k, h, int(h*180/1000+.5)*1000}'
