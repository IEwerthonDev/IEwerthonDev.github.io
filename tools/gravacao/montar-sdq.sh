#!/bin/sh
# sh tools/gravacao/montar-sdq.sh <pasta-da-gravacao> [saida.mp4] [saida.jpg]
# Corta as tomadas de gravar-sdq.cjs pelas marcas, junta com fusões curtas e gera a prévia 960x600.
set -e
DIR="$1"; MP4="${2:-assets/previews/sdq.mp4}"; JPG="${3:-assets/previews/sdq.jpg}"
CRF="${CRF:-29}"
FILTRO=$(node -e '
const m = require(process.argv[1]);
const X = 0.3;
const cortes = [
  ["0", m.a.inicio, m.a.jogar + 0.35],
  ["0", m.a.quadro, m.a.f1 + 0.35],
  ["0", m.a.estimativa, m.a.fim],
  ["1", m.b.inicio, m.b.fim],
];
const f = [];
cortes.forEach(([i, s, e], k) => f.push(`[${i}:v]trim=${s.toFixed(2)}:${e.toFixed(2)},setpts=PTS-STARTPTS,fps=25,scale=960:600:flags=lanczos,format=yuv420p,settb=AVTB[s${k}]`));
let acc = cortes[0][2] - cortes[0][1], prev = "s0";
for (let k = 1; k < cortes.length; k++) {
  const off = acc - X;
  f.push(`[${prev}][s${k}]xfade=transition=fade:duration=${X}:offset=${off.toFixed(2)}[x${k}]`);
  acc = off + (cortes[k][2] - cortes[k][1]);
  prev = `x${k}`;
}
f.push(`[${prev}]fade=t=in:st=0:d=0.4,fade=t=out:st=${(acc - 0.6).toFixed(2)}:d=0.6[v]`);
process.stdout.write(f.join(";"));
' "$(cd "$DIR" && pwd)/marcas.json")
ffmpeg -y -loglevel error -i "$DIR/a.webm" -i "$DIR/b.webm" -filter_complex "$FILTRO" -map "[v]" -an \
  -c:v libx264 -preset veryfast -crf "$CRF" -profile:v high -pix_fmt yuv420p -movflags +faststart "$MP4"
ffmpeg -y -loglevel error -i "$DIR/metas.png" -vf scale=960:600:flags=lanczos -q:v 4 "$JPG"
ls -l "$MP4" "$JPG"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$MP4"
