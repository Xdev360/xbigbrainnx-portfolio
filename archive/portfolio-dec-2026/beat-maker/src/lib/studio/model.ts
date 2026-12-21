// Big Brain Studio data model. Everything is plain JSON so it can be saved, undone and,
// later, edited by an AI producer through the same functions.
export type InstId = 'drums' | 'log' | 'b808' | 'keys' | 'shek' | 'talk' | 'gtr' | 'syn';
export type Note = { t: number; n: number; d: number; v: number }; // t, d in 16ths. n = midi, or row for drums / shekere
export type Pattern = { id: string; inst: InstId; name: string; len: number; notes: Note[] }; // len in bars
export type Clip = { id: string; track: string; start: number; len: number; pat: string }; // start, len in 16ths; the pattern loops inside
export type Track = { id: string; inst: InstId; name: string; vol: number; pan: number; verb: number; mute: boolean; solo: boolean };
export type Project = { name: string; bpm: number; key: string; kit: string; tracks: Track[]; patterns: Record<string, Pattern>; clips: Clip[]; loop: [number, number] | null };
export type Preset = { id: string; name: string; inst: InstId; pattern: Pattern; made: number; builtin?: boolean };

export const INST: Record<InstId, { name: string; sub: string; color: string; illo: string; kind: 'steps' | 'notes' }> = {
  drums: { name: 'Drums', sub: 'Afro kit', color: '#FF8A5B', illo: 'drums', kind: 'steps' },
  log: { name: 'Log drum', sub: 'Amapiano', color: '#FFC24B', illo: 'log', kind: 'notes' },
  b808: { name: '808 bass', sub: 'Sub glide', color: '#A78BFA', illo: 'b808', kind: 'notes' },
  keys: { name: 'Keys', sub: 'Grand piano', color: '#60C5FF', illo: 'keys', kind: 'notes' },
  shek: { name: 'Shekere', sub: 'Shaker', color: '#5EE0A0', illo: 'shek', kind: 'steps' },
  talk: { name: 'Talking drum', sub: 'Gangan', color: '#FF7AB6', illo: 'talk', kind: 'notes' },
  gtr: { name: 'Highlife guitar', sub: 'Clean', color: '#C9E265', illo: 'gtr', kind: 'notes' },
  syn: { name: 'Synth lead', sub: 'Pluck', color: '#7C8CFF', illo: 'syn', kind: 'notes' },
};
export const ORDER: InstId[] = ['drums', 'log', 'b808', 'keys', 'shek', 'talk', 'gtr', 'syn'];
export const DRUM_ROWS = [{ id: 'kick', name: 'Kick', key: 'A' }, { id: 'snare', name: 'Snare', key: 'S' }, { id: 'clap', name: 'Clap', key: 'D' }, { id: 'hat', name: 'Closed hat', key: 'F' }, { id: 'ohat', name: 'Open hat', key: 'G' }, { id: 'rim', name: 'Rim', key: 'H' }];
export const SHEK_ROWS = [{ id: 'shake', name: 'Shake', key: 'A' }, { id: 'tap', name: 'Tap', key: 'S' }];
export const rowsFor = (inst: InstId) => (inst === 'drums' ? DRUM_ROWS : SHEK_ROWS);
export const BASE_OCT: Record<InstId, number> = { drums: 0, shek: 0, log: 2, b808: 1, keys: 4, talk: 3, gtr: 4, syn: 5 };

let seq = Date.now() % 100000;
export const uid = (p = 'x') => `${p}${(seq++).toString(36)}`;
export const patLen = (p: Pattern) => p.len * 16;
export const songSixteenths = (p: Project) => Math.max(64, ...p.clips.map(c => c.start + c.len));
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
export const noteName = (m: number) => ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][m % 12] + (Math.floor(m / 12) - 1);
export const midi = (s: string) => { const m = s.match(/^([A-G]#?)(-?\d)$/)!; return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].indexOf(m[1]) + (+m[2] + 1) * 12; };

export function track(inst: InstId): Track { return { id: uid('t'), inst, name: INST[inst].name, vol: 0.8, pan: 0, verb: inst === 'keys' || inst === 'gtr' || inst === 'syn' ? 0.22 : 0.08, mute: false, solo: false }; }
export function pattern(inst: InstId, name: string, len = 1, notes: Note[] = []): Pattern { return { id: uid('p'), inst, name, len, notes }; }
export function emptyProject(name = 'Untitled beat'): Project {
  const t = track('drums'); return { name, bpm: 100, key: 'A min', kit: 'Kit8', tracks: [t], patterns: {}, clips: [], loop: null };
}

// step string helper: 'x...x...' etc. x = loud, o = soft
const steps = (row: number, s: string): Note[] => [...s.replace(/\s/g, '')].flatMap((c, i) => (c === 'x' ? [{ t: i, n: row, d: 1, v: 1 }] : c === 'o' ? [{ t: i, n: row, d: 1, v: 0.62 }] : []));
const chordNotes = (bar: number, names: string[], at: number[], d: number, v = 0.8) => at.flatMap(t => names.map(n => ({ t: bar * 16 + t, n: midi(n), d, v })));

function build(name: string, bpm: number, key: string, parts: { inst: InstId; pat: Pattern; clips: [number, number][] }[]): Project {
  const p: Project = { name, bpm, key, kit: 'Kit8', tracks: [], patterns: {}, clips: [], loop: null };
  for (const part of parts) {
    let t = p.tracks.find(x => x.inst === part.inst); if (!t) { t = track(part.inst); p.tracks.push(t); }
    p.patterns[part.pat.id] = part.pat;
    for (const [s, l] of part.clips) p.clips.push({ id: uid('c'), track: t.id, start: s * 16, len: l * 16, pat: part.pat.id });
  }
  return p;
}

const FIRE_DRUMS = () => pattern('drums', 'Fire gun', 2, [
  ...steps(0, 'x.....x...x..... x.....x.....x.o.'),
  ...steps(2, '............x... ............x...'),
  ...steps(5, '.....o.x..x...x. .....o.x..x...x.'),
  ...steps(3, 'o.x.o.x.o.xxo.x. o.x.o.x.o.xxo.xo'),
  ...steps(4, '..............x. ..............x.'),
]);
const FIRE_BASS = () => pattern('b808', 'Fire gun 808', 2, [{ t: 0, n: midi('D1'), d: 6, v: 0.95 }, { t: 10, n: midi('D1'), d: 4, v: 0.8 }, { t: 14, n: midi('F1'), d: 2, v: 0.75 }, { t: 16, n: midi('A#0'), d: 6, v: 0.95 }, { t: 26, n: midi('A#0'), d: 3, v: 0.8 }, { t: 29, n: midi('A0'), d: 3, v: 0.85 }]);
const FIRE_SHEK = () => pattern('shek', 'Fire gun shekere', 1, steps(0, 'x.ox.oxox.ox.oxo'));

export const STARTERS: Record<string, { name: string; bpm: number; key: string; uses: InstId[]; make: () => Project }> = {
  fire: { name: 'Fire gun', bpm: 120, key: 'D min', uses: ['drums', 'b808', 'shek'], make: () => build('Fire gun', 120, 'D min', [
    { inst: 'drums', pat: FIRE_DRUMS(), clips: [[0, 8]] },
    { inst: 'shek', pat: FIRE_SHEK(), clips: [[2, 6]] },
    { inst: 'b808', pat: FIRE_BASS(), clips: [[2, 6]] },
  ]) },
  afro: { name: 'Afrobeats bounce', bpm: 104, key: 'A min', uses: ['drums', 'keys', 'b808', 'shek', 'gtr'], make: () => build('Afro night', 104, 'A min', [
    { inst: 'drums', pat: pattern('drums', 'Afro groove', 1, [...steps(0, 'x......x..x.....'), ...steps(2, '....x.......x...'), ...steps(3, 'x.o.x.o.x.o.x.o.'), ...steps(5, '...x..x....x..x.')]), clips: [[0, 8]] },
    { inst: 'shek', pat: pattern('shek', 'Shekere loop', 1, [...steps(0, 'x.ox.oxox.ox.oxo')]), clips: [[2, 6]] },
    { inst: 'keys', pat: pattern('keys', 'Chords Am F C G', 4, [...chordNotes(0, ['A3', 'C4', 'E4'], [2, 6, 10, 14], 2), ...chordNotes(1, ['F3', 'A3', 'C4'], [2, 6, 10, 14], 2), ...chordNotes(2, ['C4', 'E4', 'G4'], [2, 6, 10, 14], 2), ...chordNotes(3, ['G3', 'B3', 'D4'], [2, 6, 10, 14], 2)]), clips: [[0, 8]] },
    { inst: 'b808', pat: pattern('b808', '808 roots', 4, [{ t: 0, n: midi('A1'), d: 6, v: 0.9 }, { t: 10, n: midi('A1'), d: 4, v: 0.8 }, { t: 16, n: midi('F1'), d: 6, v: 0.9 }, { t: 26, n: midi('F1'), d: 4, v: 0.8 }, { t: 32, n: midi('C2'), d: 6, v: 0.9 }, { t: 42, n: midi('C2'), d: 4, v: 0.8 }, { t: 48, n: midi('G1'), d: 6, v: 0.9 }, { t: 58, n: midi('G1'), d: 4, v: 0.8 }]), clips: [[4, 4]] },
    { inst: 'gtr', pat: pattern('gtr', 'Guitar riff', 2, [0, 3, 6, 8, 11, 14, 16, 19, 22, 24, 27, 30].map((t, i) => ({ t, n: midi(['E5', 'C5', 'A4', 'E5', 'D5', 'C5', 'C5', 'A4', 'G4', 'A4', 'C5', 'E5'][i]), d: 2, v: 0.75 }))), clips: [[4, 4]] },
  ]) },
  piano: { name: 'Amapiano log drum', bpm: 112, key: 'F min', uses: ['drums', 'log', 'shek', 'keys'], make: () => build('Log drum nights', 112, 'F min', [
    { inst: 'drums', pat: pattern('drums', 'Four on the floor', 1, [...steps(0, 'x...x...x...x...'), ...steps(2, '....x.......x...'), ...steps(4, '..x...x...x...x.'), ...steps(3, '.o.o.o.o.o.o.o.o')]), clips: [[0, 8]] },
    { inst: 'log', pat: pattern('log', 'Log drum walk', 2, [[0, 'F2'], [3, 'F2'], [6, 'C3'], [10, 'D#2'], [14, 'F2'], [16, 'F2'], [19, 'G#2'], [22, 'C3'], [26, 'D#3'], [29, 'C3']].map(([t, n]) => ({ t: t as number, n: midi(n as string), d: 2, v: 0.9 }))), clips: [[2, 6]] },
    { inst: 'shek', pat: pattern('shek', 'Shaker 16ths', 1, steps(0, 'xoooxoooxoooxooo')), clips: [[0, 8]] },
    { inst: 'keys', pat: pattern('keys', 'Pads Fm Db Eb Cm', 4, [...chordNotes(0, ['F3', 'G#3', 'C4'], [0], 14, 0.6), ...chordNotes(1, ['C#3', 'F3', 'G#3'], [0], 14, 0.6), ...chordNotes(2, ['D#3', 'G3', 'A#3'], [0], 14, 0.6), ...chordNotes(3, ['C3', 'D#3', 'G3'], [0], 14, 0.6)]), clips: [[0, 8]] },
  ]) },
  rave: { name: 'Afro rave', bpm: 96, key: 'E min', uses: ['drums', 'syn', 'b808', 'talk'], make: () => build('Afro rave', 96, 'E min', [
    { inst: 'drums', pat: pattern('drums', 'Rave groove', 1, [...steps(0, 'x.....x.x.......'), ...steps(1, '....x.......x...'), ...steps(3, 'x.x.x.x.x.x.x.xx'), ...steps(5, '..x....x..x...x.')]), clips: [[0, 8]] },
    { inst: 'b808', pat: pattern('b808', 'Rave 808', 2, [{ t: 0, n: midi('E1'), d: 5, v: 0.9 }, { t: 6, n: midi('E1'), d: 2, v: 0.8 }, { t: 8, n: midi('G1'), d: 6, v: 0.9 }, { t: 16, n: midi('C2'), d: 5, v: 0.9 }, { t: 22, n: midi('B1'), d: 8, v: 0.9 }]), clips: [[0, 8]] },
    { inst: 'syn', pat: pattern('syn', 'Hook pluck', 2, [0, 2, 4, 7, 10, 12, 16, 18, 20, 23, 26, 28].map((t, i) => ({ t, n: midi(['E5', 'G5', 'B5', 'A5', 'G5', 'E5', 'D5', 'E5', 'G5', 'F#5', 'E5', 'B4'][i]), d: 2, v: 0.8 }))), clips: [[4, 4]] },
    { inst: 'talk', pat: pattern('talk', 'Talking drum call', 1, [{ t: 0, n: midi('E3'), d: 2, v: 0.9 }, { t: 3, n: midi('G3'), d: 2, v: 0.8 }, { t: 6, n: midi('E3'), d: 2, v: 0.9 }, { t: 12, n: midi('B3'), d: 3, v: 0.9 }]), clips: [[2, 2], [6, 2]] },
  ]) },
  highlife: { name: 'Highlife groove', bpm: 120, key: 'C maj', uses: ['gtr', 'shek', 'drums', 'b808'], make: () => build('Highlife groove', 120, 'C maj', [
    { inst: 'drums', pat: pattern('drums', 'Highlife bell', 1, [...steps(0, 'x.......x.......'), ...steps(5, 'x..x..x...x.x...'), ...steps(3, '..x...x...x...x.')]), clips: [[0, 8]] },
    { inst: 'shek', pat: pattern('shek', 'Shekere swing', 1, steps(0, 'x.oxx.oxx.oxx.ox')), clips: [[0, 8]] },
    { inst: 'gtr', pat: pattern('gtr', 'Highlife lines', 4, [[0, 'G4'], [2, 'E4'], [4, 'C5'], [6, 'G4'], [8, 'E5'], [10, 'D5'], [12, 'C5'], [14, 'G4'], [16, 'A4'], [18, 'F4'], [20, 'C5'], [22, 'A4'], [24, 'F5'], [26, 'E5'], [28, 'C5'], [30, 'A4'], [32, 'B4'], [34, 'G4'], [36, 'D5'], [38, 'B4'], [40, 'G5'], [42, 'F5'], [44, 'D5'], [46, 'B4'], [48, 'C5'], [50, 'G4'], [52, 'E5'], [54, 'C5'], [56, 'G5'], [60, 'E5']].map(([t, n]) => ({ t: t as number, n: midi(n as string), d: 2, v: 0.75 }))), clips: [[0, 8]] },
    { inst: 'b808', pat: pattern('b808', 'Walking bass', 4, [[0, 'C2'], [6, 'G1'], [8, 'C2'], [16, 'F1'], [22, 'C2'], [24, 'F1'], [32, 'G1'], [38, 'D2'], [40, 'G1'], [48, 'C2'], [54, 'G1'], [56, 'E1']].map(([t, n]) => ({ t: t as number, n: midi(n as string), d: 4, v: 0.8 }))), clips: [[0, 8]] },
  ]) },
};

export const BUILTIN_PRESETS: Preset[] = [
  { id: 'bpfire', name: 'Fire gun', inst: 'drums', made: 0, builtin: true, pattern: FIRE_DRUMS() },
  { id: 'bpfire808', name: 'Fire gun 808', inst: 'b808', made: 0, builtin: true, pattern: FIRE_BASS() },
  { id: 'bp1', name: 'Afro kick pattern', inst: 'drums', made: 0, builtin: true, pattern: pattern('drums', 'Afro kick pattern', 1, [...steps(0, 'x......x..x.....'), ...steps(2, '....x.......x...'), ...steps(3, 'x.o.x.o.x.o.x.o.'), ...steps(5, '...x..x....x..x.')]) },
  { id: 'bp2', name: 'Bounce bass', inst: 'b808', made: 0, builtin: true, pattern: pattern('b808', 'Bounce bass', 1, [{ t: 0, n: midi('A1'), d: 3, v: 0.9 }, { t: 3, n: midi('A1'), d: 2, v: 0.7 }, { t: 6, n: midi('C2'), d: 3, v: 0.85 }, { t: 10, n: midi('G1'), d: 4, v: 0.9 }]) },
  { id: 'bp3', name: 'Log drum roll', inst: 'log', made: 0, builtin: true, pattern: pattern('log', 'Log drum roll', 1, [[0, 'F2'], [3, 'F2'], [6, 'C3'], [10, 'D#2'], [13, 'F2']].map(([t, n]) => ({ t: t as number, n: midi(n as string), d: 2, v: 0.9 }))) },
  { id: 'bp4', name: 'Lagos chords', inst: 'keys', made: 0, builtin: true, pattern: pattern('keys', 'Lagos chords', 2, [...chordNotes(0, ['A3', 'C4', 'E4'], [0, 6, 10], 2), ...chordNotes(1, ['F3', 'A3', 'C4'], [0, 6, 10], 2)]) },
  { id: 'bp5', name: 'Shekere shuffle', inst: 'shek', made: 0, builtin: true, pattern: pattern('shek', 'Shekere shuffle', 1, steps(0, 'x.ox.oxox.ox.oxo')) },
];
