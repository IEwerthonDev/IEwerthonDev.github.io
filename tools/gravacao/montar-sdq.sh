#!/bin/sh
# sh tools/gravacao/montar-sdq.sh <pasta-da-gravacao> [saida.mp4] [saida.jpg]
# Corta as tomadas de gravar-sdq.cjs pelos "cortes" de marcas.json (tomada, início, fim, velocidade opcional), junta com fusões curtas
# e gera a prévia 960x600. A thumb sai de cartas.png (Encruzilhada do Ultimato).
set -e
DIR="$1"; MP4="${2:-assets/previews/sdq.mp4}"; JPG="${3:-assets/previews/sdq.jpg}"
CRF="${CRF:-38}"; THUMB="${THUMB:-cartas.png}"
ABS=$(cd "$DIR" && pwd)
ENTRADAS=$(node -e '
const m = require(process.argv[1]);
const t = [...new Set(m.cortes.map((c) => c[0]))];
process.stdout.write(t.map((n) => `-i ${process.argv[2]}/${n}.webm`).join(" "));
' "$ABS/marcas.json" "$ABS")
FILTRO=$(node -e '
const m = require(process.argv[1]);
const X = 0.3;
const t = [...new Set(m.cortes.map((c) => c[0]))];
const f = [];
const dur = ([, s, e, v = 1]) => (e - s) / v;
m.cortes.forEach(([n, s, e, v = 1], k) => f.push(`[${t.indexOf(n)}:v]trim=${s.toFixed(2)}:${e.toFixed(2)},setpts=(PTS-STARTPTS)/${v},fps=25,scale=960:600:flags=lanczos,format=yuv420p,settb=AVTB[s${k}]`));
let acc = dur(m.cortes[0]), prev = "s0";
for (let k = 1; k < m.cortes.length; k++) {
  const off = acc - X;
  f.push(`[${prev}][s${k}]xfade=transition=fade:duration=${X}:offset=${off.toFixed(2)}[x${k}]`);
  acc = off + dur(m.cortes[k]);
  prev = `x${k}`;
}
f.push(`[${prev}]fade=t=in:st=0:d=0.4,fade=t=out:st=${(acc - 0.6).toFixed(2)}:d=0.6[v]`);
process.stdout.write(f.join(";"));
' "$ABS/marcas.json")
# shellcheck disable=SC2086
ffmpeg -y -loglevel error $ENTRADAS -filter_complex "$FILTRO" -map "[v]" -an \
  -c:v libx264 -preset slow -crf "$CRF" -profile:v high -pix_fmt yuv420p -movflags +faststart "$MP4"
ffmpeg -y -loglevel error -i "$DIR/$THUMB" -vf scale=960:600:flags=lanczos -q:v 4 "$JPG"
ls -l "$MP4" "$JPG"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$MP4"
