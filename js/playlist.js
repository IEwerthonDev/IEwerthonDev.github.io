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

// Songs mapped from their audio (section by section): C calm sway, R opening riff (nods, eyes shut),
// G groove (nods), H truly heavy (full headbang). offset = first full-band hit, so the beat grid lines up.
const L = { C: 0.22, R: 0.55, G: 0.66, H: 0.95 };
const map = (artist, title, youtube, bpm, offset, parts) => ({
  artist, title, youtube, bpm, offset, sections: parts.map(([t, k]) => [t, L[k]]),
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
  map('Meshuggah', 'Bleed', 'qc98u-eGzlc', 115, 26, [[0, 'C'], [8, 'R'], [26, 'H'], [143, 'G'], [157, 'H'], [176, 'G'], [192, 'H'], [212, 'G'], [225, 'H'], [262, 'C']]),
  map('Meshuggah', 'Rational Gaze', 'IcdlMBvMCjs', 125, 28, [[0, 'R'], [28, 'H'], [90, 'G'], [116, 'H'], [144, 'G'], [180, 'H'], [253, 'C']]),
  map('Meshuggah', 'Demiurge', '1DtDTj_4D_Q', 98, 22, [[0, 'C'], [22, 'R'], [45, 'H'], [147, 'G'], [193, 'H'], [240, 'G'], [321, 'C']]),
  map('Meshuggah', 'Obzen', 'KBsBcIJzWTI', 120, 44, [[0, 'R'], [44, 'H'], [90, 'G'], [120, 'H'], [180, 'G'], [215, 'H'], [240, 'G']]),
  map('Meshuggah', 'I Am Colossus', 'fTYXbFsWg-M', 85, 4, [[0, 'C'], [4, 'H'], [30, 'G'], [54, 'H'], [93, 'G'], [120, 'H'], [149, 'G'], [178, 'C'], [214, 'H']]),
  map('Meshuggah', 'Dancers to a Discordant System', 'rErxVQi9WsM', 120, 48, [[0, 'C'], [15, 'R'], [48, 'H'], [142, 'G'], [180, 'H']]),
  map('Meshuggah', 'Break Those Bones Whose Sinews Gave It Motion', 'oqHunVqNaJA', 110, 28, [[0, 'C'], [28, 'R'], [84, 'H']]),
  map('Meshuggah', 'Straws Pulled at Random', 'xA-qx8ht2j0', 120, 29, [[0, 'R'], [29, 'H']]),
  yt('Korn', 'Blind', 'x81SMw8qUh0', 104, 30, 0.95),
  map('Korn', 'Freak On a Leash', 'ihgc5LQbjg8', 104, 19, [[0, 'C'], [19, 'R'], [26, 'G'], [57, 'H'], [76, 'G'], [96, 'H'], [135, 'G'], [155, 'H']]),
  map('Korn', 'Got the Life', 'FChMHEfzOLI', 104, 0, [[0, 'R'], [38, 'H'], [140, 'C'], [154, 'H'], [201, 'C']]),
  map('Korn', 'Coming Undone', 'Qf1FHLjoRRc', 88, 6, [[0, 'R'], [6, 'H'], [18, 'G'], [33, 'H'], [47, 'G'], [104, 'H'], [117, 'G'], [144, 'C'], [157, 'G'], [169, 'H']]),
  map('Korn', 'Twist', 'bIIFmhtceDA', 96, 2, [[0, 'R'], [2, 'H'], [26, 'G']]),
  map('Sepultura', 'Roots Bloody Roots', 'KuMlv7hmrFg', 90, 6, [[0, 'C'], [6, 'R'], [22, 'H'], [46, 'G'], [59, 'H'], [103, 'C'], [119, 'H']]),
  yt('Sepultura', 'Territory', '5nUAcP3xa9k', 120, 15, 1),
  yt('Sepultura', 'Refuse / Resist', 'bXZ3gEcOnA0', 110, 8, 1),
  map('Sepultura', 'Dead Embryonic Cells', '75rhSf6ORGg', 92, 20, [[0, 'C'], [20, 'R'], [46, 'H'], [185, 'G'], [215, 'H']]),
  map('Sepultura', 'Arise', 'Ubgc-4MNunQ', 95, 27, [[0, 'C'], [13, 'R'], [26, 'H'], [92, 'G'], [117, 'H'], [150, 'G'], [160, 'H']]),
  map('Soulfly', 'Bleed', 'J5GSiPM80Rg', 110, 20, [[0, 'C'], [19, 'R'], [27, 'H'], [48, 'G'], [60, 'H'], [93, 'G'], [112, 'H'], [136, 'C'], [149, 'H'], [198, 'G']]),
  map('Soulfly', 'No Hope = No Fear', 'qQl4fE0x8NM', 100, 9, [[0, 'C'], [9, 'H'], [56, 'G'], [74, 'H'], [96, 'G'], [126, 'H'], [210, 'C']]),
  yt('Vazio', 'Escuridão, seja minha guia', '5VaA0rLa_j8', 90, 10, 0.95),
  map('Vazio', 'Ritual de Destruição', 'UH_0-cWcCdo', 90, 5, [[0, 'R'], [5, 'H'], [21, 'G'], [34, 'H'], [60, 'G'], [77, 'H'], [119, 'C'], [148, 'G'], [154, 'H']]),
  map('Vazio', 'Elementais da Matéria Escura', 'ti0HpFsNKvk', 115, 29, [[0, 'C'], [29, 'R'], [58, 'G'], [68, 'H'], [147, 'G'], [166, 'H']]),
  map('Vazio', 'Eterno Aeon Obscuro', 'wx1L5UhWwH0', 114, 11, [[0, 'C'], [11, 'R'], [22, 'H'], [90, 'G'], [113, 'H'], [127, 'G'], [148, 'H']]),
  yt('Ghost', 'Mary On A Cross', 'seJ83vfHoIU', 130, 4, 0.66),
  yt('Ghost', 'Square Hammer', 'M6n0XBJqLfM', 140, 14, 0.72),
  yt('Ghost', 'Dance Macabre', 'tjjH8b3NA8c', 125, 0, 0.66),
  yt('Ghost', 'Lachryma', 'wFeLagJTj68', 95, 10, 0.8),
  yt('Ghost', 'Year Zero', 'wUu5cAFpDjI', 110, 30, 0.85),
  yt('Rammstein', 'Mein Herz brennt', 'Cp31A_iqoDw', 87, 50, 0.9),
  yt('Rammstein', 'Du hast', 'kiw_VxQ2oXo', 125, 13, 0.95),
  yt('Rammstein', 'Sonne', 'KUZ7jG7BKE8', 84, 15, 0.95),
  yt('Rammstein', 'Mein Teil', 'ITcj8mePex0', 120, 20, 0.9),
  yt('Rammstein', 'Ohne dich', '60ZFYYqIzIQ', 70, 0, 0.3, [[150, 0.6]]),
  yt('Puscifer', "Rev 22:20 (Don't Shoot The Messenger Version)", 'FcpM6xOi0GU', 90, 0, 0.55),
  yt('Puscifer', 'The Mission (M Is For Milla Mix)', 'RkESKJ0d4iI', 100, 0, 0.6),
  yt('Puscifer', 'No Angel', 'oVpEdd-N4BA', 75, 0, 0.3),
  yt('Dream Theater', 'Strange Déjà Vu', 'mSiNpUnUy1w', 122, 0, 0.7),
  yt('Dream Theater', 'Night Terror', 'ZxEk4csgD4g', 120, 10, 0.85),
  yt('Porcupine Tree', 'Arriving Somewhere But Not Here', 'EcutlZFCDoc', 70, 0, 0.25, [[200, 0.55]]),
  yt('Porcupine Tree', 'Trains', 'SvFAZtYFOBE', 115, 0, 0.5),
];

// Played only if YouTube can't be reached at all.
export const fallback = { title: 'Legacy Code (demo riff)', artist: 'Ewerthon', synth: true, bpm: 132 };
