p=$1; d=snd-oga/p/$p; h=$(curl -s -m 25 "https://opengameart.org/content/$p"); echo "$h" | grep -oE "license-name'?\"?>[^<]*" | grep -q '>CC0' || { echo "NO $p"; exit; }
mkdir -p $d; echo "$h" | grep -oE 'https://opengameart.org/sites/default/files/[^"]+\.(ogg|wav|mp3|flac|zip)' | grep -vE 'preview|styles' | sort -u | head -14 | while read u; do n=$(basename "$u" | sed 's/%20/_/g;s/[^A-Za-z0-9._-]/_/g'); curl -s -m 25 --max-filesize 25000000 -o "$d/$n" "$u"; done
for z in $d/*.zip; do [ -s "$z" ] && unzip -qqn "$z" -d $d/z </dev/null 2>/dev/null; done; echo "$p $(find $d -type f | wc -l)"
