// The setlist, played on shuffle through the YouTube player (licensed playback, nothing hosted here).
// bpm drives the headbang cycle; sections = [[startSecond, intensity 0..1], ...]
//   ~0.2 calm sway · ~0.5 groove · ~0.9 full headbang
// BPMs and sections are approximate starting points. Refine any song with the mapping mode:
// open the site with ?mapear, play the song and press C (calm), G (groove), H (heavy) when the
// music changes, T on each beat to measure the tempo, then E to copy the JSON.
const yt = (artist, title, youtube, bpm, intro = 8, body = 0.85, extra = []) => ({
  artist, title, youtube, bpm, offset: 0,
  sections: [[0, intro ? 0.25 : body], ...(intro ? [[intro, body]] : []), ...extra],
});

export const playlist = [
  yt('TOOL', 'Lateralus', 'Y7JG63IuaWs', 92, 10, 0.8),
  yt('TOOL', 'The Pot', 'civuoU_NE38', 84, 25, 0.85),
  yt('TOOL', 'Sober', 'ouVedNg-6WQ', 76, 6, 0.75),
  yt('TOOL', 'H.', 'bg8vTSyHFkQ', 98, 20, 0.75),
  yt('TOOL', 'Jimmy', 'Oko1aqm3K1o', 112, 15, 0.75),
  yt('TOOL', 'Right In Two', 'Wh1yB_MF7ck', 100, 60, 0.75),
  yt('TOOL', 'Stinkfist', 'NfpwKs1REg0', 92, 4, 0.85),
  yt('TOOL', 'Schism', 'tuw1ziytBDk', 108, 20, 0.8),
  yt('TOOL', 'Forty Six & 2', 'gBnalcSi138', 96, 30, 0.85),
  yt('Gojira', 'Global Warming (live)', '8DiWzvE52ZY', 90, 20, 0.85),
  yt('Gojira', 'The Gift of Guilt', 'BmTz_dCkCTk', 118, 6, 0.9),
  yt('Haken', 'Cockroach King', 'tUa14ly7N8M', 125, 30, 0.75),
  yt('Haken', 'Sempiternal Beings', 'jJULV7fvqzI', 110, 40, 0.7),
  yt('Opeth', 'Ghost of Perdition', 'MDBykpSXsSE', 120, 4, 0.9),
  yt('Opeth', 'Demon of the Fall', 'nMcouHmoApU', 100, 20, 0.9),
  yt('Opeth', 'Blackwater Park', 'j4xCb_OU_lM', 110, 6, 0.85),
  yt('Dream Theater', 'Wither', '-boKk8uhmcY', 72, 0, 0.3, [[60, 0.5]]),
  yt('Soen', 'Lucidity', 'onJb3yoItfs', 64, 0, 0.25, [[100, 0.5]]),
  yt('Meshuggah', 'Bleed', 'qc98u-eGzlc', 115, 0, 1),
  yt('Meshuggah', 'Rational Gaze', 'IcdlMBvMCjs', 125, 0, 1),
  yt('Meshuggah', 'Demiurge', '1DtDTj_4D_Q', 98, 0, 1),
  yt('Meshuggah', 'Obzen', 'KBsBcIJzWTI', 120, 0, 1),
  yt('Meshuggah', 'I Am Colossus', 'pvgR0yZpLrE', 85, 0, 1),
  yt('Meshuggah', 'Dancers to a Discordant System', 'rErxVQi9WsM', 120, 0, 0.95),
  yt('Meshuggah', 'Break Those Bones Whose Sinews Gave It Motion', 'oqHunVqNaJA', 110, 0, 1),
  yt('Meshuggah', 'Straws Pulled at Random', 'xA-qx8ht2j0', 120, 0, 0.95),
  yt('Korn', 'Blind', 'x81SMw8qUh0', 104, 30, 0.95),
  yt('Korn', 'Freak On a Leash', 'ihgc5LQbjg8', 104, 0, 0.9),
  yt('Korn', 'Got the Life', 'FChMHEfzOLI', 104, 0, 0.85),
  yt('Korn', 'Coming Undone', 'Qf1FHLjoRRc', 88, 0, 0.85),
  yt('Korn', 'Twist', 'bIIFmhtceDA', 96, 0, 1),
  yt('Sepultura', 'Roots Bloody Roots', 'KuMlv7hmrFg', 90, 0, 1),
  yt('Sepultura', 'Territory', '5nUAcP3xa9k', 120, 15, 1),
  yt('Sepultura', 'Refuse / Resist', 'bXZ3gEcOnA0', 110, 8, 1),
  yt('Sepultura', 'Dead Embryonic Cells', '75rhSf6ORGg', 92, 0, 1),
  yt('Sepultura', 'Arise', 'Ubgc-4MNunQ', 95, 0, 1),
  yt('Soulfly', 'Bleed', 'J5GSiPM80Rg', 110, 0, 1),
  yt('Soulfly', 'No Hope = No Fear', 'qQl4fE0x8NM', 100, 0, 1),
  yt('Vazio', 'Escuridão, seja minha guia', '5VaA0rLa_j8', 90, 10, 0.95),
  yt('Vazio', 'Ritual de Destruição', 'UH_0-cWcCdo', 90, 0, 1),
  yt('Vazio', 'Elementais da Matéria Escura', 'ti0HpFsNKvk', 90, 0, 1),
  yt('Vazio', 'Eterno Aeon Obscuro', 'wx1L5UhWwH0', 90, 0, 1),
];

// Played only if YouTube can't be reached at all.
export const fallback = { title: 'Legacy Code (demo riff)', artist: 'Ewerthon', synth: true, bpm: 132 };
