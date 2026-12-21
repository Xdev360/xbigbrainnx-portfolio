// Big Brain Studio audio engine. One "rig" builds every instrument on a Tone context, so the
// same code plays live and renders offline for export. Samples are decoded once as plain
// AudioBuffers and shared by both.
import * as Tone from 'tone';
import type { InstId, Project, Track } from './model';
import { DRUM_ROWS, songSixteenths, patLen } from './model';

const PIANO = ['A0','C1','Ds1','Fs1','A1','C2','Ds2','Fs2','A2','C3','Ds3','Fs3','A3','C4','Ds4','Fs4','A4','C5','Ds5','Fs5','A5','C6','Ds6','Fs6','A6','C7','Ds7','Fs7','A7','C8'];
export const KITS = ['Kit8', 'CR78', 'LINN', 'R8', 'acoustic-kit', 'Techno', 'KPR77', '4OP-FM'];
const bufs: Record<string, AudioBuffer> = {};
let loading: Promise<void> | null = null;

async function fetchBuf(url: string, key: string) {
  if (bufs[key]) return;
  const r = await fetch(url); const ab = await r.arrayBuffer();
  bufs[key] = await Tone.getContext().rawContext.decodeAudioData(ab);
}
export function loadSamples(kit: string, onProgress?: (done: number, total: number) => void) {
  const list: [string, string][] = PIANO.map(n => [`/sounds/piano/${n}.mp3`, `p:${n.replace('s', '#')}`]);
  for (const s of ['kick', 'snare', 'hihat', 'tom1', 'tom2']) list.push([`/sounds/kits/${kit}/${s}.mp3`, `${kit}:${s}`]);
  let done = 0;
  loading = Promise.all(list.map(([u, k]) => fetchBuf(u, k).catch(() => {}).finally(() => onProgress?.(++done, list.length)))).then(() => {});
  return loading;
}
export const samplesReady = () => loading ?? Promise.resolve();

type Voice = { hit: (n: number, time: number, dur: number, vel: number) => void; on?: (n: number, vel: number) => void; off?: (n: number) => void; dispose: () => void };
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// ---------- instruments ----------
function makeVoice(inst: InstId, out: Tone.ToneAudioNode, kit: string): Voice {
  if (inst === 'drums') {
    const pl = new Tone.Players({ kick: bufs[`${kit}:kick`], snare: bufs[`${kit}:snare`], hihat: bufs[`${kit}:hihat`], rim: bufs[`${kit}:tom2`] } as any).connect(out);
    const clapF = new Tone.Filter(1400, 'bandpass').connect(out);
    const clap = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.16, sustain: 0 } }).connect(clapF); clap.volume.value = -4;
    const ohF = new Tone.Filter(7000, 'highpass').connect(out);
    const oh = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.002, decay: 0.32, sustain: 0 } }).connect(ohF); oh.volume.value = -12;
    const play = (name: string, t: number, v: number) => { const p = pl.player(name); if (!p.loaded) return; p.volume.value = Tone.gainToDb(v); p.start(t); };
    const hit = (n: number, t: number, _d: number, v: number) => {
      const row = DRUM_ROWS[n]?.id;
      if (row === 'kick') play('kick', t, v); else if (row === 'snare') play('snare', t, v); else if (row === 'hat') play('hihat', t, v * 0.8);
      else if (row === 'rim') play('rim', t, v * 0.8);
      else if (row === 'clap') { clap.triggerAttackRelease(0.16, t, v); clap.triggerAttackRelease(0.12, t + 0.012, v * 0.7); }
      else if (row === 'ohat') oh.triggerAttackRelease(0.3, t, v);
    };
    return { hit, on: (n, v) => hit(n, Tone.now(), 0, v), dispose: () => { pl.dispose(); clap.dispose(); clapF.dispose(); oh.dispose(); ohF.dispose(); } };
  }
  if (inst === 'shek') {
    const f = new Tone.Filter(5200, 'bandpass').connect(out); f.Q.value = 1.2;
    const s = new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.004, decay: 0.07, sustain: 0 } }).connect(f);
    const hit = (n: number, t: number, _d: number, v: number) => s.triggerAttackRelease(n === 0 ? 0.08 : 0.04, t, n === 0 ? v : v * 0.55);
    return { hit, on: (n, v) => hit(n, Tone.now(), 0, v), dispose: () => { s.dispose(); f.dispose(); } };
  }
  if (inst === 'log') {
    const dist = new Tone.Distortion(0.25).connect(out); const f = new Tone.Filter(900, 'lowpass').connect(dist);
    const voices = [0, 1, 2].map(() => new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 1.6, oscillator: { type: 'sine' }, envelope: { attack: 0.001, decay: 0.45, sustain: 0, release: 0.1 } }).connect(f));
    let rr = 0;
    const hit = (n: number, t: number, d: number, v: number) => { const s = voices[rr++ % 3]; s.triggerAttackRelease(hz(n), Math.max(0.1, d), t, v); };
    return { hit, on: (n, v) => hit(n, Tone.now(), 0.3, v), dispose: () => { voices.forEach(x => x.dispose()); f.dispose(); dist.dispose(); } };
  }
  if (inst === 'b808') {
    const sat = new Tone.Distortion(0.18).connect(out);
    const s = new Tone.MonoSynth({ oscillator: { type: 'sine' }, portamento: 0.04, envelope: { attack: 0.004, decay: 1.4, sustain: 0.35, release: 0.4 }, filterEnvelope: { baseFrequency: 180, octaves: 2, attack: 0.001, decay: 0.3, sustain: 0.4 } }).connect(sat);
    const hit = (n: number, t: number, d: number, v: number) => s.triggerAttackRelease(hz(n), d, t, v);
    return { hit, on: (n, v) => s.triggerAttack(hz(n), Tone.now(), v), off: () => s.triggerRelease(), dispose: () => { s.dispose(); sat.dispose(); } };
  }
  if (inst === 'talk') {
    const voices = [0, 1].map(() => new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.002, decay: 0.35, sustain: 0, release: 0.1 } }).connect(out));
    let rr = 0;
    const hit = (n: number, t: number, d: number, v: number) => { const s = voices[rr++ % 2]; const f = hz(n); s.triggerAttackRelease(f, Math.max(0.12, d), t, v); s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.09); s.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.3); };
    return { hit, on: (n, v) => hit(n, Tone.now(), 0.3, v), dispose: () => voices.forEach(x => x.dispose()) };
  }
  if (inst === 'keys') {
    const urls: Record<string, AudioBuffer> = {}; for (const n of PIANO) { const k = n.replace('s', '#'); if (bufs[`p:${k}`]) urls[k] = bufs[`p:${k}`]; }
    const s = new Tone.Sampler({ urls: urls as any, release: 1 }).connect(out);
    return { hit: (n, t, d, v) => s.triggerAttackRelease(hz(n), d, t, v), on: (n, v) => s.triggerAttack(hz(n), Tone.now(), v), off: n => s.triggerRelease(hz(n)), dispose: () => s.dispose() };
  }
  if (inst === 'gtr') {
    const ch = new Tone.Chorus(3, 2.5, 0.4).connect(out).start();
    const s = new Tone.PolySynth(Tone.FMSynth, { harmonicity: 3, modulationIndex: 2.2, oscillator: { type: 'triangle' }, envelope: { attack: 0.002, decay: 0.5, sustain: 0.05, release: 0.4 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } } as any).connect(ch);
    s.volume.value = -8;
    return { hit: (n, t, d, v) => s.triggerAttackRelease(hz(n), d, t, v), on: (n, v) => s.triggerAttack(hz(n), Tone.now(), v), off: n => s.triggerRelease(hz(n)), dispose: () => { s.dispose(); ch.dispose(); } };
  }
  // synth lead
  const dl = new Tone.FeedbackDelay('8n.', 0.25).connect(out); dl.wet.value = 0.2;
  const f = new Tone.Filter(2600, 'lowpass').connect(dl);
  const s = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'sawtooth' }, envelope: { attack: 0.005, decay: 0.25, sustain: 0.3, release: 0.35 } } as any).connect(f);
  s.volume.value = -14;
  return { hit: (n, t, d, v) => s.triggerAttackRelease(hz(n), d, t, v), on: (n, v) => s.triggerAttack(hz(n), Tone.now(), v), off: n => s.triggerRelease(hz(n)), dispose: () => { s.dispose(); f.dispose(); dl.dispose(); } };
}

// ---------- rig: channels, sends, master ----------
type Chan = { ch: Tone.Channel; send: Tone.Gain; voice: Voice; meter?: Tone.Meter; inst: InstId; kit: string };
export class Rig {
  master: Tone.Volume; limiter: Tone.Limiter; verb: Tone.Reverb; chans = new Map<string, Chan>(); meter?: Tone.Meter;
  constructor(dest: Tone.ToneAudioNode, withMeters = false) {
    this.limiter = new Tone.Limiter(-0.8).connect(dest);
    this.master = new Tone.Volume(-3).connect(this.limiter);
    this.verb = new Tone.Reverb({ decay: 2.6, wet: 1 }).connect(this.master);
    if (withMeters) { this.meter = new Tone.Meter({ normalRange: true, smoothing: 0.8 }); this.master.connect(this.meter); }
  }
  sync(p: Project, withMeters = false) {
    const anySolo = p.tracks.some(t => t.solo);
    for (const t of p.tracks) {
      let c = this.chans.get(t.id);
      if (c && (c.inst !== t.inst || c.kit !== p.kit)) { this.drop(t.id); c = undefined; }
      if (!c) {
        const ch = new Tone.Channel().connect(this.master); const send = new Tone.Gain(0).connect(this.verb); ch.connect(send);
        const voice = makeVoice(t.inst, ch, p.kit); c = { ch, send, voice, inst: t.inst, kit: p.kit };
        if (withMeters) { c.meter = new Tone.Meter({ normalRange: true, smoothing: 0.75 }); ch.connect(c.meter); }
        this.chans.set(t.id, c);
      }
      c.ch.volume.value = t.vol <= 0 ? -Infinity : Tone.gainToDb(t.vol);
      c.ch.pan.value = t.pan; c.ch.mute = t.mute || (anySolo && !t.solo); c.send.gain.value = t.verb;
    }
    for (const id of [...this.chans.keys()]) if (!p.tracks.some(t => t.id === id)) this.drop(id);
  }
  drop(id: string) { const c = this.chans.get(id); if (!c) return; c.voice.dispose(); c.ch.dispose(); c.send.dispose(); c.meter?.dispose(); this.chans.delete(id); }
  voice(trackId: string) { return this.chans.get(trackId)?.voice; }
}

// ---------- scheduling ----------
export type Ev = { time: string; track: string; n: number; d: number; v: number };
export function events(p: Project, only?: { trackId: string; patId: string; at: number }): Ev[] {
  const s16 = 60 / p.bpm / 4; const out: Ev[] = [];
  const clips = only ? [{ id: 'x', track: only.trackId, start: only.at, len: patLen(p.patterns[only.patId]), pat: only.patId }] : p.clips;
  for (const c of clips) {
    const pat = p.patterns[c.pat]; if (!pat) continue; const L = patLen(pat);
    const off = (c as any).off || 0;
    for (let k = 0; k * L < c.len + off; k++) for (const n of pat.notes) {
      const at = k * L + n.t; if (n.t >= L || at < off || at >= c.len + off) continue;
      out.push({ time: `0:0:${c.start + at - off}`, track: c.track, n: n.n, d: Math.max(0.05, n.d * s16), v: n.v });
    }
  }
  return out;
}

// ---------- live engine ----------
export class Engine {
  rig!: Rig; part: Tone.Part | null = null; metro!: Tone.MembraneSynth; metroLoop: Tone.Loop | null = null; ready = false;
  async init() {
    await Tone.start();
    if (this.ready) return;
    this.rig = new Rig(Tone.getDestination(), true);
    this.metro = new Tone.MembraneSynth({ pitchDecay: 0.008, octaves: 2, envelope: { attack: 0.001, decay: 0.05, sustain: 0 } }).toDestination(); this.metro.volume.value = -10;
    this.ready = true;
  }
  apply(p: Project) {
    if (!this.ready) return;
    const T = Tone.getTransport();
    T.bpm.value = p.bpm; this.rig.sync(p, true);
    this.part?.dispose();
    this.part = new Tone.Part((time, e: Ev) => this.rig.voice(e.track)?.hit(e.n, time, e.d, e.v), events(p) as any).start(0);
    T.loop = true; T.loopStart = 0; T.loopEnd = `0:0:${Math.max(16, songSixteenths(p))}`;
    if (p.loop) { T.loopStart = `0:0:${p.loop[0]}`; T.loopEnd = `0:0:${p.loop[1]}`; }
  }
  metronome(on: boolean) {
    this.metroLoop?.dispose(); this.metroLoop = null;
    if (on) this.metroLoop = new Tone.Loop(t => { const pos = Tone.getTransport().position.toString().split(':'); this.metro.triggerAttackRelease(pos[1] === '0' ? 'C6' : 'G5', '32n', t); }, '4n').start(0);
  }
  play() { Tone.getTransport().start(); }
  pause() { Tone.getTransport().pause(); }
  stop() { Tone.getTransport().stop(); }
  get playing() { return Tone.getTransport().state === 'started'; }
  get pos16() { return Tone.getTransport().ticks / (Tone.getTransport().PPQ / 4); }
  seek(s16: number) { Tone.getTransport().ticks = Math.max(0, s16) * (Tone.getTransport().PPQ / 4); }
  get seconds() { return Tone.getTransport().seconds; }
  // audition a pattern once (presets, previews)
  async preview(p: Project, trackId: string, patId: string) {
    const T = Tone.getTransport(); const wasPlaying = this.playing; if (wasPlaying) return;
    const evs = events(p, { trackId, patId, at: 0 }); const now = Tone.now() + 0.05; const s16 = 60 / p.bpm / 4;
    for (const e of evs) { const st = +e.time.split(':')[2] * s16; this.rig.voice(trackId)?.hit(e.n, now + st, e.d, e.v); }
    void T;
  }
}

// ---------- offline render + encoders ----------
export async function render(p: Project, tail = 2): Promise<AudioBuffer> {
  await samplesReady();
  const len = Math.max(16, songSixteenths(p)) * (60 / p.bpm / 4) + tail;
  const buf = await Tone.Offline(({ transport }) => {
    const rig = new Rig(Tone.getContext().destination); rig.sync(p);
    transport.bpm.value = p.bpm;
    new Tone.Part((time, e: Ev) => rig.voice(e.track)?.hit(e.n, time, e.d, e.v), events(p) as any).start(0);
    transport.start(0.05);
  }, len, 2, 44100);
  return buf.get() as AudioBuffer;
}
export function wav(b: AudioBuffer) {
  const ch = b.numberOfChannels, n = b.length, sr = b.sampleRate, bps = 2, data = n * ch * bps;
  const v = new DataView(new ArrayBuffer(44 + data)); let o = 0;
  const s = (x: string) => { for (const c of x) v.setUint8(o++, c.charCodeAt(0)); };
  s('RIFF'); v.setUint32(o, 36 + data, true); o += 4; s('WAVE'); s('fmt '); v.setUint32(o, 16, true); o += 4; v.setUint16(o, 1, true); o += 2; v.setUint16(o, ch, true); o += 2;
  v.setUint32(o, sr, true); o += 4; v.setUint32(o, sr * ch * bps, true); o += 4; v.setUint16(o, ch * bps, true); o += 2; v.setUint16(o, 16, true); o += 2; s('data'); v.setUint32(o, data, true); o += 4;
  const chans = [...Array(ch).keys()].map(i => b.getChannelData(i));
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, chans[c][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
  return new Blob([v], { type: 'audio/wav' });
}
export async function mp3(b: AudioBuffer, kbps = 192) {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const enc = new Mp3Encoder(2, b.sampleRate, kbps); const L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L;
  const toI = (a: Float32Array, s: number, e: number) => { const o = new Int16Array(e - s); for (let i = s; i < e; i++) { const x = Math.max(-1, Math.min(1, a[i])); o[i - s] = x < 0 ? x * 0x8000 : x * 0x7fff; } return o; };
  const parts: BlobPart[] = []; const blk = 1152;
  for (let i = 0; i < L.length; i += blk) { const e = Math.min(L.length, i + blk); const m = enc.encodeBuffer(toI(L, i, e), toI(R, i, e)); if (m.length) parts.push(new Uint8Array(m)); }
  const f = enc.flush(); if (f.length) parts.push(new Uint8Array(f));
  return new Blob(parts, { type: 'audio/mpeg' });
}
export type { Track };
