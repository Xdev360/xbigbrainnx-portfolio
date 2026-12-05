// Big Brain Studio, the interface. Plain DOM, one render function per panel, everything
// driven by the project JSON in `P`. Keyboard first: Space records, Enter plays, A to L play.
import * as Tone from 'tone';
import { Engine, loadSamples, render, wav, mp3, KITS } from './engine';
import { INST, ORDER, STARTERS, BUILTIN_PRESETS, BASE_OCT, rowsFor, uid, clone, patLen, songSixteenths, noteName, track as newTrack, pattern as newPattern, emptyProject } from './model';
import type { InstId, Project, Pattern, Clip, Note, Preset, Track } from './model';
import { icon } from './icons';

const root = document.querySelector<HTMLElement>('[data-studio]')!;
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = root) => r.querySelector<T>(s)!;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = root) => [...r.querySelectorAll<T>(s)];
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const illo = (inst: InstId) => `/play/studio/${INST[inst].illo}.webp`;
const eng = new Engine();

// ---------------- state ----------------
const KEY = 'bbs-project', PKEY = 'bbs-presets';
let P: Project = load() || emptyProject();
let presets: Preset[] = (() => { try { return JSON.parse(localStorage.getItem(PKEY) || '[]'); } catch { return []; } })();
let selTrack: string | null = P.tracks[0]?.id ?? null;
const selClips = new Set<string>();
let open: { clip: string | null; pat: string } | null = null;
let selNotes = new Set<number>(); // indexes into open pattern notes
let dock: 'closed' | 'keys' | 'rack' | 'roll' = 'closed';
let left: null | 'inst' | 'presets' = null;
let overlay: null | 'mixer' | 'voice' | 'export' | 'keys-help' | 'start' | 'save' | 'confirm' = null;
let zoom = 1, octShift = 0, vel = 0.8, metroOn = true, loaded = false;
const undoS: string[] = [], redoS: string[] = [];
function load(): Project | null { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch { return null; } }
let saveT = 0;
function save() { clearTimeout(saveT); setSave('Saving'); saveT = window.setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(P)); setSave('Saved'); } catch { setSave('Error'); } }, 300); }
function setSave(s: 'Saved' | 'Saving' | 'Error') { const el = $('[data-save]'); el.dataset.s = s; el.title = s === 'Error' ? 'Could not save, retrying' : s; }
function edit(fn: () => void, opts: { soft?: boolean } = {}) {
  undoS.push(JSON.stringify(P)); if (undoS.length > 150) undoS.shift(); redoS.length = 0;
  fn(); afterEdit(opts.soft);
}
function afterEdit(soft = false) { save(); eng.apply(P); if (!soft) renderAll(); else { renderTimeline(); renderDock(); } }
function undo() { const s = undoS.pop(); if (!s) return toast('Nothing to undo'); redoS.push(JSON.stringify(P)); P = JSON.parse(s); fixSel(); afterEdit(); toast('Undone', 'undo'); }
function redo() { const s = redoS.pop(); if (!s) return; undoS.push(JSON.stringify(P)); P = JSON.parse(s); fixSel(); afterEdit(); }
function fixSel() { if (!P.tracks.some(t => t.id === selTrack)) selTrack = P.tracks[0]?.id ?? null; for (const c of [...selClips]) if (!P.clips.some(x => x.id === c)) selClips.delete(c); if (open && !P.patterns[open.pat]) open = null; selNotes.clear(); }

// ---------------- audio boot ----------------
let booting: Promise<void> | null = null;
function boot() {
  return (booting ??= (async () => {
    await eng.init(); await samplesP; loaded = true; eng.apply(P); eng.metronome(false); $('[data-loading]').hidden = true;
  })());
}
const samplesP = loadSamples(P.kit, (d, t) => { const el = $('[data-loading]'); el.querySelector('b')!.textContent = `${d} of ${t}`; (el.querySelector('i') as HTMLElement).style.width = `${(d / t) * 100}%`; });

// ---------------- toasts ----------------
let toastT = 0;
function toast(msg: string, ic: 'check' | 'undo' | 'alert' | 'copy' | 'bookmark' | 'mic' = 'check', action?: { label: string; fn: () => void }) {
  const t = $('[data-toast]'); t.innerHTML = `${icon(ic, 16)}<span>${esc(msg)}</span>${action ? `<i></i><button>${esc(action.label)}</button>` : ''}`;
  t.classList.toggle('ok', ic === 'check'); t.classList.toggle('bad', ic === 'alert');
  if (action) t.querySelector('button')!.onclick = () => { action.fn(); t.classList.remove('show'); };
  t.classList.add('show'); clearTimeout(toastT); toastT = window.setTimeout(() => t.classList.remove('show'), 3000);
}

// ---------------- geometry ----------------
const HEAD = 212; // track header width
const s16 = () => 60 / P.bpm / 4;
function laneW() { return Math.max(400, $('[data-tl]').clientWidth - HEAD - 24); }
function barsShown() { return Math.max(16, Math.ceil(songSixteenths(P) / 16) + 4); }
function px16() { return (laneW() / (16 * 16)) * zoom; }
const fmt = (sec: number) => { const m = Math.floor(sec / 60), s = sec - m * 60; return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`; };

// ---------------- render: top bar ----------------
function renderTop() {
  $('[data-name]').textContent = P.name; $('[data-bpm]').textContent = String(P.bpm); $('[data-key]').textContent = P.key;
  $('[data-undo]').toggleAttribute('disabled', !undoS.length); $('[data-redo]').toggleAttribute('disabled', !redoS.length);
  $('[data-loopbtn]').classList.toggle('on', !!P.loop);
  $$('[data-rail]').forEach(b => b.classList.toggle('on', b.dataset.rail === left || b.dataset.rail === overlay));
  $('[data-presetsbtn]').classList.toggle('on', left === 'presets'); $('[data-voicebtn]').classList.toggle('on', overlay === 'voice');
}

// ---------------- render: left panel ----------------
function renderLeft() {
  const L = $('[data-left]'); L.hidden = !left; root.classList.toggle('has-left', !!left);
  if (!left) return;
  if (left === 'inst') {
    L.innerHTML = `<div class="ph"><b>Instruments</b><button class="ib" data-close-left aria-label="Close panel">${icon('panelL')}</button></div>
      <p class="hint">Click to add it to your song. Each one gets its own colour.</p>
      <div class="icards">${ORDER.map(k => { const has = P.tracks.some(t => t.inst === k); return `<button class="icard${has ? ' has' : ''}" data-add="${k}" style="--c:${INST[k].color}"><img src="${illo(k)}" alt="" /><b>${INST[k].name}</b><span><i></i>${INST[k].sub}</span>${has ? `<em>${icon('check', 12)}</em>` : ''}</button>`; }).join('')}</div>`;
  } else {
    const mine = presets, built = BUILTIN_PRESETS;
    const card = (p: Preset) => `<div class="pcard" style="--c:${INST[p.inst].color}"><div class="pprev">${miniPreview(p.pattern, INST[p.inst].color)}</div><div class="pmeta"><img src="${illo(p.inst)}" alt="" /><div><b>${esc(p.name)}</b><span>${INST[p.inst].name} · ${p.pattern.len} bar${p.pattern.len > 1 ? 's' : ''}</span></div></div>
      <div class="pact"><button class="btn soft sm" data-pplay="${p.id}">${icon('play', 14)}Hear</button><button class="btn sm cta" data-puse="${p.id}">${icon('arrowR', 14)}Use</button>${p.builtin ? '' : `<button class="ib sm" data-pdel="${p.id}" aria-label="Delete preset">${icon('trash', 14)}</button>`}</div></div>`;
    L.innerHTML = `<div class="ph"><b>Presets</b><button class="ib" data-close-left aria-label="Close panel">${icon('panelL')}</button></div>
      <p class="hint">Bits you saved. Drop one in and build on it.</p>
      <div class="psec">Yours <small>${mine.length}</small></div>
      ${mine.length ? mine.map(card).join('') : `<div class="empty sm"><div class="eic" style="--c:#A78BFA">${icon('bmplus', 22)}</div><b>Nothing saved yet</b><p>Select a clip you like and press <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>S</kbd>.</p></div>`}
      <div class="psec">Built in <small>${built.length}</small></div>${built.map(card).join('')}`;
  }
}
function miniPreview(pat: Pattern, col: string) {
  const L = patLen(pat); if (!pat.notes.length) return '';
  const steps = INST[pat.inst].kind === 'steps';
  if (steps) { const cols: string[] = []; for (let i = 0; i < Math.min(L, 32); i++) { const n = pat.notes.filter(x => x.t === i); const v = n.length ? Math.max(...n.map(x => x.v)) : 0; cols.push(`<i style="height:${v ? 30 + v * 70 : 10}%;opacity:${v ? 0.45 + v * 0.55 : 0.15}"></i>`); } return `<div class="bars" style="--c:${col}">${cols.join('')}</div>`; }
  const lo = Math.min(...pat.notes.map(n => n.n)), hi = Math.max(...pat.notes.map(n => n.n)), span = Math.max(1, hi - lo);
  return `<div class="notes" style="--c:${col}">${pat.notes.map(n => `<i style="left:${(n.t / L) * 100}%;width:${(n.d / L) * 100}%;top:${(1 - (n.n - lo) / span) * 80 + 6}%"></i>`).join('')}</div>`;
}

// ---------------- render: timeline ----------------
function clipInner(c: Clip, w: number) {
  const pat = P.patterns[c.pat]; if (!pat) return '';
  const col = INST[pat.inst].color, L = patLen(pat), ppx = w / c.len;
  if (INST[pat.inst].kind === 'steps') {
    let s = ''; for (let k = 0; k * L < c.len; k++) for (const n of pat.notes) { const at = k * L + n.t; if (at >= c.len || n.t >= L) continue; const hh = n.n === 0 ? 16 : 8 + n.v * 4; s += `<i style="left:${at * ppx + 1}px;width:${Math.max(2, ppx - 2)}px;height:${hh}px"></i>`; }
    return `<div class="cs" style="--c:${col}">${s}</div>`;
  }
  if (!pat.notes.length) return '';
  const lo = Math.min(...pat.notes.map(n => n.n)), hi = Math.max(...pat.notes.map(n => n.n)), span = Math.max(1, hi - lo);
  let s = ''; for (let k = 0; k * L < c.len; k++) for (const n of pat.notes) { const at = k * L + n.t; if (at >= c.len || n.t >= L) continue; s += `<i style="left:${at * ppx}px;width:${Math.max(3, n.d * ppx - 1)}px;top:${(1 - (n.n - lo) / span) * 26 + 4}px"></i>`; }
  return `<div class="cn" style="--c:${col}">${s}</div>`;
}
function renderTimeline() {
  const tl = $('[data-tl]'); const w = px16(), bars = barsShown(), W = bars * 16 * w;
  $('[data-songlen]').textContent = `${fmt((songSixteenths(P) * s16()))} · ${Math.ceil(songSixteenths(P) / 16)} bars · ${P.tracks.length} track${P.tracks.length === 1 ? '' : 's'}`;
  const ruler = [...Array(bars).keys()].map(b => `<span style="left:${b * 16 * w}px" class="${b % 4 ? '' : 'q'}">${b + 1}</span>`).join('');
  const loop = P.loop ? `<div class="loopr" style="left:${P.loop[0] * w}px;width:${(P.loop[1] - P.loop[0]) * w}px"></div>` : '';
  const empty = !P.clips.length;
  const rows = P.tracks.map((t, i) => {
    const c = INST[t.inst]; const on = t.id === selTrack;
    const clips = P.clips.filter(x => x.track === t.id).map(x => { const pat = P.patterns[x.pat]; const cw = x.len * w; return `<div class="clip${selClips.has(x.id) ? ' sel' : ''}${t.mute ? ' muted' : ''}" data-clip="${x.id}" style="--c:${c.color};left:${x.start * w}px;width:${cw}px"><b>${esc(pat?.name || 'Pattern')}</b>${clipInner(x, cw)}<s data-resize></s></div>`; }).join('');
    return `<div class="trow${on ? ' on' : ''}" data-track="${t.id}" style="--c:${c.color}">
      <div class="thead" data-thead="${t.id}"><div class="tic"><img src="${illo(t.inst)}" alt="" /></div><div class="tnm"><b>${esc(t.name)}</b><span>${on ? (rec ? '<em class="arm">Recording</em>' : 'Your keys play this') : c.sub}</span></div>
        <div class="tms"><button class="kb${t.mute ? ' m' : ''}" data-mute="${t.id}" aria-label="Mute">M</button><button class="kb${t.solo ? ' s' : ''}" data-solo="${t.id}" aria-label="Solo">S</button></div>
        <input type="range" class="tvol" min="0" max="1" step="0.01" value="${t.vol}" data-tvol="${t.id}" aria-label="Volume" style="--v:${t.vol * 100}%" /><kbd class="tnum">${i + 1}</kbd></div>
      <div class="lane" data-lane="${t.id}" style="width:${W}px;--bw:${16 * w}px">${clips}</div></div>`;
  }).join('');
  tl.innerHTML = `<div class="ruler" data-ruler style="width:${W}px;margin-left:${HEAD}px">${ruler}${loop}</div>
    <div class="rows" style="width:${W + HEAD}px">${rows}
      <button class="addtrack" data-open-inst>${icon('plus', 14)}Add instrument</button>
      <div class="ph-line" data-playhead style="left:${HEAD}px"><i></i></div>
    </div>
    ${empty ? `<div class="empty big"><div class="eic">${icon('wave', 24)}</div><b>Your song is empty</b><p>Pick a starter to get a groove going, or press Space and play the keys to record your first idea.</p><div class="row"><button class="btn cta" data-open-start>${icon('layers')}Pick a starter</button><button class="btn soft" data-rec-hint>${icon('keyboard')}Record with keys <kbd>Space</kbd></button></div></div>` : ''}`;
}

// ---------------- render: dock ----------------
const WHITE = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"], WOFF = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17];
const BLACK: Record<string, number> = { w: 1, e: 3, t: 6, y: 8, u: 10, o: 13, p: 15 };
const selT = () => P.tracks.find(t => t.id === selTrack) || null;
const baseNote = (inst: InstId) => (BASE_OCT[inst] + 1 + octShift) * 12;
function renderDock() {
  const D = $('[data-dock]'); root.dataset.dock = dock; const t = selT(); const inst = t?.inst || 'keys'; const c = INST[inst];
  const chip = `<div class="pchip" style="--c:${c.color}"><img src="${illo(inst)}" alt="" /><span>${t ? esc(t.name) : 'No track'}</span><i></i></div>`;
  const toggles = `<div class="dtog"><button class="btn ghost line${dock === 'keys' ? ' on' : ''}" data-dock-to="keys">${icon('keyboard', 15)}Keyboard</button><button class="btn ghost line${dock === 'rack' ? ' on' : ''}" data-dock-to="rack">${icon('grid', 15)}Channel rack</button><button class="btn ghost line${dock === 'roll' ? ' on' : ''}" data-dock-to="roll">${icon('piano', 15)}Piano roll</button><button class="btn ghost line" data-open-mixer>${icon('sliders', 15)}Mixer</button></div>`;
  if (dock === 'closed') {
    const steps = c.kind === 'steps'; const rows = rowsFor(inst);
    const keys = steps ? rows.map(r => `<span class="kk"><kbd>${r.key}</kbd><small>${r.name.split(' ')[0]}</small></span>`).join('') : WHITE.slice(0, 8).map((k, i) => `<span class="kk"><kbd>${k.toUpperCase()}</kbd><small>${noteName(baseNote(inst) + WOFF[i]).replace(/\d/, '')}</small></span>`).join('');
    const tg2 = `<div class="dtog"><button class="btn ghost line" data-dock-to="rack">${icon('grid', 15)}Channel rack</button><button class="btn ghost line" data-dock-to="roll">${icon('piano', 15)}Piano roll</button><button class="btn ghost line" data-open-mixer>${icon('sliders', 15)}Mixer</button></div>`;
    D.innerHTML = `<div class="dbar"><button class="btn soft" data-dock-to="keys">${icon('chevU', 15)}Keyboard</button>${chip}<span class="lbl">Your keys</span><div class="kmap">${keys}</div>${steps ? '' : `<span class="kk"><kbd>Z</kbd></span><span class="kk"><kbd>X</kbd></span><span class="lbl">Octave</span>`}${tg2}</div>`;
    return;
  }
  const head = (title: string, sub: string, extra = '') => `<div class="dh"><div class="dtl"><div class="tic big" style="--c:${c.color}"><img src="${illo(inst)}" alt="" /></div><div><b>${title}</b><span>${sub}</span></div></div>${extra}${toggles}<button class="ib" data-dock-to="closed" aria-label="Close">${icon('chevD')}</button></div>`;
  if (dock === 'keys') {
    const steps = c.kind === 'steps';
    let pianoHTML = '';
    if (steps) {
      pianoHTML = `<div class="pads">${rowsFor(inst).map((r, i) => `<button class="pad" data-pad="${i}" style="--c:${c.color}"><kbd>${r.key}</kbd><b>${r.name}</b></button>`).join('')}</div>`;
    } else {
      const base = baseNote(inst); let wk = '', bk = '';
      for (let i = 0; i < 14; i++) { const lab = WHITE[i] || ''; const n = base + [0, 2, 4, 5, 7, 9, 11][i % 7] + Math.floor(i / 7) * 12; wk += `<button class="wk" data-note="${n}">${lab ? `<kbd>${lab.toUpperCase()}</kbd>` : ''}<small>${noteName(n)}</small></button>`; }
      const bpos = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12], blab = ['w', 'e', 't', 'y', 'u', 'o', 'p', '', '', ''];
      bpos.forEach((p, j) => { const n = base + [1, 3, 6, 8, 10][[0, 1, 3, 4, 5].indexOf(p % 7)] + Math.floor(p / 7) * 12; bk += `<button class="bk" data-note="${n}" style="left:calc(${(p + 1) / 14 * 100}% - 15px)">${blab[j] ? `<kbd>${blab[j].toUpperCase()}</kbd>` : ''}</button>`; });
      pianoHTML = `<div class="piano" style="--c:${c.color}">${wk}${bk}</div>`;
    }
    const takeHTML = take.length ? take.slice(-16).map(n => `<i style="--c:${c.color}">${n.label}</i>`).join('') : `<p class="hint">Press <kbd>Space</kbd> and play. What you play shows here.</p>`;
    D.innerHTML = head(t ? esc(t.name) : 'Pick a track', `${c.sub} · ${steps ? 'pads' : 'octave ' + (BASE_OCT[inst] + octShift)}`) + `<div class="dkeys">
      <div class="ctl"><div class="cr"><span>Octave</span><b>${BASE_OCT[inst] + octShift}</b><kbd>Z</kbd><kbd>X</kbd></div><div class="cr"><span>Velocity</span><b>${Math.round(vel * 127)}</b><kbd>C</kbd><kbd>V</kbd></div><div class="cr"><span>Metronome</span><button class="tg${metroOn ? ' on' : ''}" data-metro aria-label="Metronome"><i></i></button></div><div class="cr"><span>Record</span><kbd class="rec">Space</kbd></div></div>
      ${pianoHTML}<div class="take"><b>This take</b><span>${rec ? 'Recording…' : take.length ? `${take.length} notes` : 'Nothing yet'}</span><div class="hits">${takeHTML}</div></div></div>`;
    return;
  }
  const pat = open ? P.patterns[open.pat] : null;
  const wantKind = dock === 'rack' ? 'steps' : 'notes';
  if (!pat || INST[pat.inst].kind !== wantKind) {
    const isSteps = dock === 'rack'; const can = t && (INST[t.inst].kind === wantKind);
    D.innerHTML = head(isSteps ? 'Channel rack' : 'Piano roll', t ? esc(t.name) : '') + `<div class="empty"><div class="eic" style="--c:${c.color}">${icon(isSteps ? 'grid' : 'piano', 22)}</div><b>${isSteps ? 'No drum pattern open' : 'No notes open'}</b><p>${can ? (isSteps ? 'Make a new pattern, or double-click a drum clip in your song.' : 'Make a new clip, or double-click a clip in your song.') : (isSteps ? 'Select the Drums or Shekere track first.' : 'Select a melodic track like Keys or 808 first.')}</p>${can ? `<div class="row"><button class="btn soft" data-newpat>${icon('plus')}New ${isSteps ? 'pattern' : 'clip'}</button></div>` : ''}</div>`;
    return;
  }
  const lens = [1, 2, 4, 8].map(l => `<button class="${pat.len === l ? 'on' : ''}" data-len="${l}">${l}</button>`).join('');
  const extra = `<div class="patmeta"><input class="pname" data-pname value="${esc(pat.name)}" aria-label="Pattern name" /><div class="seg" title="Length in bars">${lens}</div>${dock === 'roll' ? `<button class="btn soft sm" data-quant>${icon('wand', 14)}Tighten <kbd>Q</kbd></button>` : ''}<button class="btn soft sm" data-savepreset>${icon('bmplus', 14)}Save as preset</button></div>`;
  const pc = INST[pat.inst];
  D.innerHTML = head(dock === 'rack' ? 'Channel rack' : 'Piano roll', `${pc.name} · ${pat.len} bar${pat.len > 1 ? 's' : ''}`, extra) + (dock === 'rack' ? rackHTML(pat) : rollHTML(pat));
  if (dock === 'roll') { const sc = $('[data-rollscroll]'); const mid = $('[data-rowmid]'); if (sc && mid && !sc.dataset.scrolled) { sc.scrollTop = mid.offsetTop - sc.clientHeight / 2; sc.dataset.scrolled = '1'; } }
}
function rackHTML(pat: Pattern) {
  const rows = rowsFor(pat.inst), L = patLen(pat), col = INST[pat.inst].color;
  const nums = [...Array(L / 4).keys()].map(b => `<span style="grid-column:${b * 4 + 1}/span 4">${b + 1}</span>`).join('');
  return `<div class="rack" style="--c:${col};--n:${L}"><div class="rnums">${nums}</div>${rows.map((r, ri) => `<div class="rrow"><button class="rname" data-audition="${ri}"><span>${r.name}</span><kbd>${r.key}</kbd></button><div class="steps">${[...Array(L).keys()].map(i => { const n = pat.notes.find(x => x.n === ri && x.t === i); return `<button class="st${n ? (n.v >= 0.95 ? ' loud' : ' on') : ''}${Math.floor(i / 4) % 2 ? ' alt' : ''}" data-step="${ri}:${i}" aria-label="${r.name} step ${i + 1}"></button>`; }).join('')}</div></div>`).join('')}
    <p class="hint">Click a step to add a hit. Shift click for a loud one. <kbd>Ctrl</kbd> <kbd>D</kbd> repeats the clip in your song.</p></div>`;
}
function rollHTML(pat: Pattern) {
  const base = (BASE_OCT[pat.inst] + 1) * 12; const lo = base - 12, hi = base + 24; const L = patLen(pat); const col = INST[pat.inst].color;
  const rows: string[] = []; const keymap: Record<number, string> = {}; WHITE.forEach((k, i) => keymap[baseNote(pat.inst) + WOFF[i]] = k.toUpperCase()); Object.entries(BLACK).forEach(([k, o]) => keymap[baseNote(pat.inst) + o] = k.toUpperCase());
  for (let n = hi; n >= lo; n--) { const blk = [1, 3, 6, 8, 10].includes(n % 12); rows.push(`<div class="rk${blk ? ' b' : ''}${n % 12 === 0 ? ' c' : ''}" data-rkey="${n}"${n === base + 7 ? ' data-rowmid' : ''}>${keymap[n] ? `<kbd>${keymap[n]}</kbd>` : ''}<span>${noteName(n)}</span></div>`); }
  const notes = pat.notes.map((nt, i) => nt.n < lo || nt.n > hi ? '' : `<div class="nt${selNotes.has(i) ? ' sel' : ''}" data-ni="${i}" style="left:calc(${nt.t} * var(--cw));width:calc(${nt.d} * var(--cw) - 2px);top:${(hi - nt.n) * 20 + 2}px;opacity:${0.55 + nt.v * 0.45}"><s data-nresize></s></div>`).join('');
  return `<div class="roll" style="--c:${col};--L:${L}"><div class="rscroll" data-rollscroll><div class="rkeys">${rows.join('')}</div><div class="rgrid" data-rgrid style="height:${(hi - lo + 1) * 20}px" data-lo="${lo}" data-hi="${hi}">${[...Array(hi - lo + 1).keys()].map(i => `<div class="gr${[1, 3, 6, 8, 10].includes((hi - i) % 12) ? ' b' : ''}" style="top:${i * 20}px"></div>`).join('')}${[...Array(L + 1).keys()].map(i => `<div class="gc${i % 16 === 0 ? ' bar' : i % 4 === 0 ? ' beat' : ''}" style="left:calc(${i} * var(--cw))"></div>`).join('')}${notes}<div class="marq" data-marq hidden></div></div></div>
    <p class="hint">Click to add a note, drag to move, drag its end to make it longer. Drag on empty space to select. <kbd>Ctrl</kbd> <kbd>D</kbd> copies the selection right after it.</p></div>`;
}

// ---------------- render all ----------------
function renderAll() { renderTop(); renderLeft(); renderTimeline(); renderDock(); renderOverlay(); }

// ---------------- overlays ----------------
function renderOverlay() {
  const O = $('[data-overlay]'); O.hidden = !overlay; root.classList.toggle('has-ov', !!overlay); if (!overlay) { O.innerHTML = ''; return; }
  O.className = `ov ov-${overlay}`;
  if (overlay === 'start') return startHTML(O);
  if (overlay === 'keys-help') return helpHTML(O);
  if (overlay === 'mixer') return mixerHTML(O);
  if (overlay === 'export') return exportHTML(O);
  if (overlay === 'voice') return voiceHTML(O);
  if (overlay === 'save') return saveHTML(O);
}
function startHTML(O: HTMLElement) {
  const saved = load(); const hasSaved = saved && saved.clips.length;
  O.innerHTML = `<div class="start"><p class="greet">${greeting()}</p><h1>What are we cooking today?</h1><p class="lead">Pick a starter. It loads the sounds, the tempo and a first groove, then you take it from there.</p>
    <div class="starters">${Object.entries(STARTERS).map(([k, s], i) => { const main = s.uses[0] === 'drums' && k !== 'highlife' ? (k === 'piano' ? 'log' : k === 'rave' ? 'syn' : 'drums') : 'gtr'; const col = INST[main].color; return `<button class="starter${i === 0 ? ' first' : ''}" data-starter="${k}" style="--c:${col}"><div class="art"><img src="${illo(main)}" alt="" /><span class="tag">${s.bpm} BPM</span></div><b>${s.name}</b><span class="mono">${s.bpm} BPM · ${s.key}</span><div class="uses">${s.uses.slice(0, 3).map(u => `<span style="--c:${INST[u].color}"><i></i>${INST[u].name}</span>`).join('')}</div><span class="btn ${i === 0 ? 'cta' : 'soft'} wide">${icon('play', 15)}Start with this</span></button>`; }).join('')}</div>
    <div class="srow"><button class="sopt" data-silence><span class="eic sm">${icon('plus')}</span><div><b>Start from silence</b><span>Empty song, 100 BPM, one drum track</span></div><kbd>Ctrl N</kbd></button>
    ${hasSaved ? `<button class="sopt" data-continue><span class="eic sm">${icon('play')}</span><div><b>Continue "${esc(saved!.name)}"</b><span>${saved!.tracks.length} tracks · ${saved!.bpm} BPM · saved on this computer</span></div>${icon('arrowR')}</button>` : `<button class="sopt" data-voice-start><span class="eic sm red">${icon('mic')}</span><div><b>Start with your voice</b><span>Beatbox it, pick the instrument, done</span></div>${icon('arrowR')}</button>`}</div></div>`;
}
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning, Prof' : h < 17 ? 'Good afternoon, Prof' : 'Good evening, Prof'; };
function helpHTML(O: HTMLElement) {
  const g: [string, [string, string, string?][]][] = [['Record and play', [['Space', 'Record, press again to stop', 'rec'], ['Enter', 'Play or pause'], ['Home', 'Back to the start'], ['L', 'Loop the selected clips'], ['M', 'Metronome'], ['- =', 'Slower or faster']]],
    ['Play the keys', [['A S D F G H J K L', 'White keys', 'key'], ['W E T Y U O P', 'Black keys', 'key'], ['Z X', 'Octave down or up'], ['C V', 'Softer or harder'], ['1 to 8', 'Switch track']]],
    ['Edit', [['Ctrl Z', 'Undo'], ['Ctrl Shift Z', 'Redo'], ['Ctrl D', 'Duplicate right after'], ['Ctrl C / V', 'Copy, paste at playhead'], ['Q', 'Tighten timing'], ['Del', 'Delete']]],
    ['Panels', [['Ctrl B', 'Instruments'], ['Ctrl R', 'Channel rack'], ['Ctrl P', 'Piano roll'], ['Ctrl K', 'Keyboard'], ['Ctrl M', 'Mixer'], ['Ctrl Shift V', 'Voice to beat'], ['Ctrl Shift S', 'Save as preset'], ['Ctrl E', 'Export']]]];
  O.innerHTML = `<div class="sheet help"><div class="sh"><span class="eic sm">${icon('keyboard')}</span><div><b>Everything has a key</b><span>Press ? any time to see this.</span></div><button class="ib" data-close-ov aria-label="Close">${icon('x')}</button></div>
    <div class="hcols">${g.map(([t, items]) => `<div class="hcol"><p class="cap">${t}</p>${items.map(([k, d, hi]) => `<div class="hk"><span class="keys">${k.split(' ').map(x => `<kbd class="${hi || ''}">${x}</kbd>`).join('')}</span><span>${d}</span></div>`).join('')}</div>`).join('')}</div>
    <div class="tip">${icon('sparkles')}<span>Try this: press Space, play <b>A S D · A S D · A A S D</b>, press Space. Select the clip, <kbd>Ctrl</kbd> <kbd>D</kbd> twice and you have more bars.</span></div></div>`;
}
function mixerHTML(O: HTMLElement) {
  O.innerHTML = `<div class="sheet mixer"><div class="sh"><span class="eic sm">${icon('sliders')}</span><div><b>Mixer</b><span>Turn things up and down. Your song keeps playing while you change it.</span></div><button class="ib" data-close-ov aria-label="Close">${icon('x')}</button></div>
    <div class="strips">${P.tracks.map(t => { const c = INST[t.inst]; return `<div class="strip${t.id === selTrack ? ' on' : ''}" style="--c:${c.color}"><i class="top"></i><div class="tic"><img src="${illo(t.inst)}" alt="" /></div><b>${esc(t.name)}</b>
      ${t.inst === 'drums' ? `<select data-kit aria-label="Drum kit">${KITS.map(k => `<option${k === P.kit ? ' selected' : ''}>${k}</option>`).join('')}</select>` : `<span class="sub">${c.sub}</span>`}
      <label class="knob"><span>Pan</span><input type="range" min="-1" max="1" step="0.05" value="${t.pan}" data-mpan="${t.id}" /></label>
      <label class="knob"><span>Space</span><input type="range" min="0" max="0.8" step="0.02" value="${t.verb}" data-mverb="${t.id}" /></label>
      <div class="fad"><div class="meter"><i data-meter="${t.id}"></i></div><input type="range" class="vfader" min="0" max="1.2" step="0.01" value="${t.vol}" data-mvol="${t.id}" aria-label="${esc(t.name)} volume" /></div>
      <span class="db">${t.vol <= 0 ? '-∞' : (20 * Math.log10(t.vol)).toFixed(1)} dB</span>
      <div class="ms"><button class="kb${t.mute ? ' m' : ''}" data-mute="${t.id}">M</button><button class="kb${t.solo ? ' s' : ''}" data-solo="${t.id}">S</button></div></div>`; }).join('')}
      <div class="strip master"><b>Master</b><span class="sub">Everything you hear</span><div class="lufs"><small>LEVEL</small><b data-mlvl>-∞</b></div><div class="fad"><div class="meter wide"><i data-meter="master"></i></div><input type="range" class="vfader" min="-24" max="3" step="0.5" value="${eng.ready ? eng.rig.master.volume.value : -3}" data-master aria-label="Master volume" /></div><span class="db" data-mdb>${(eng.ready ? eng.rig.master.volume.value : -3).toFixed(1)} dB</span></div></div></div>`;
}
let exportFmt: 'wav' | 'mp3' = 'wav', exportRange: 'song' | 'loop' = 'song', exporting = false;
function exportHTML(O: HTMLElement) {
  const secs = songSixteenths(P) * s16();
  O.innerHTML = `<div class="sheet export"><div class="sh"><div><b>Export your beat</b><span>${esc(P.name)} · ${fmt(secs).replace(/\.\d+/, '')} · ${P.bpm} BPM</span></div><button class="ib" data-close-ov aria-label="Close">${icon('x')}</button></div>
    <p class="cap">Format</p><div class="fmts">${(['wav', 'mp3'] as const).map(f => `<button class="fmt${exportFmt === f ? ' on' : ''}" data-fmt="${f}"><b>${f.toUpperCase()}</b><span>${f === 'wav' ? 'Full quality. Best for mixing and keeping.' : 'Small file. Best for WhatsApp and sharing.'}</span>${exportFmt === f ? `<em>${icon('check', 12)}</em>` : ''}</button>`).join('')}</div>
    <p class="cap">What to export</p><div class="seg wide">${[['song', 'Whole song'], ['loop', 'Loop only']].map(([k, l]) => `<button class="${exportRange === k ? 'on' : ''}" data-range="${k}"${k === 'loop' && !P.loop ? ' disabled' : ''}>${l}</button>`).join('')}</div>
    <p class="cap">File name</p><input class="inp" data-fname value="${esc(P.name)}" />
    <div class="eprog" data-eprog hidden><span data-etext>Rendering…</span><div class="bar"><i data-ebar></i></div></div>
    <div class="ef"><span class="mono" data-esize>${exportFmt === 'wav' ? `About ${Math.max(1, Math.round(secs * 0.176))} MB` : `About ${Math.max(1, Math.round(secs * 0.024))} MB`}</span><button class="btn cta" data-doexport${exporting ? ' disabled' : ''}>${icon('download')}Export ${exportFmt.toUpperCase()}</button></div></div>`;
}
function saveHTML(O: HTMLElement) {
  const pat = presetSource(); if (!pat) { overlay = null; return renderOverlay(); }
  const c = INST[pat.inst];
  O.innerHTML = `<div class="sheet save" style="--c:${c.color}"><div class="sh"><span class="eic sm" style="--c:${c.color}">${icon('bmplus')}</span><div><b>Save as preset</b><span>Use it again in any song, no starting over.</span></div><button class="ib" data-close-ov aria-label="Close">${icon('x')}</button></div>
    <p class="cap">Name</p><input class="inp" data-presetname value="${esc(pat.name)}" maxlength="40" />
    <div class="incl">${c.name} · ${pat.len} bar${pat.len > 1 ? 's' : ''} · ${pat.notes.length} notes</div>
    <div class="ef"><span></span><button class="btn cta" data-dosave>${icon('check')}Save preset</button></div></div>`;
  setTimeout(() => ($('[data-presetname]') as HTMLInputElement)?.select(), 30);
}

// ---------------- voice to beat ----------------
type Hit = { step: number; kind: 'K' | 'S' | 'H'; amp: number };
let voice: { state: 'idle' | 'count' | 'listen' | 'done' | 'blocked' | 'nothing'; hits: Hit[]; wave: number[]; play: InstId; count: number } = { state: 'idle', hits: [], wave: [], play: 'drums', count: 0 };
function voiceHTML(O: HTMLElement) {
  const v = voice; const kc = { K: '#FF8A5B', S: '#FFC9B5', H: '#FFB38F' } as const; const kn = { K: 'Kick', S: 'Snare', H: 'Hat' } as const;
  const lanes = (['K', 'S', 'H'] as const).map(k => `<div class="vl"><span>${kn[k]}</span><div class="vsteps">${[...Array(32).keys()].map(i => { const on = v.hits.some(h => h.step === i && h.kind === k); return `<button class="st${on ? ' on' : ''}${Math.floor(i / 4) % 2 ? ' alt' : ''}" data-vstep="${k}:${i}" style="--c:${kc[k]}"></button>`; }).join('')}</div></div>`).join('');
  const mic = v.state === 'listen' || v.state === 'count';
  const status = { idle: ['Tap the mic and beatbox', `2 bars at ${P.bpm} BPM. You get one bar of clicks first.`], count: [`Get ready… ${v.count}`, 'Start on the next one'], listen: ['Listening', 'Boom, tss, kah. Tap the mic to stop early.'], done: ['Here is what we heard', 'Tap any hit to change it, then add it to your song.'], blocked: ['Microphone is blocked', 'Click the lock icon next to the web address, allow the microphone, then try again.'], nothing: ['We did not catch any hits', 'Get a little closer to the mic and make short, sharp sounds.'] }[v.state];
  O.innerHTML = `<div class="sheet voice"><div class="sh"><span class="eic sm red">${icon('mic')}</span><div><b>Voice to beat</b><span>Make the sound with your mouth. Big Brain turns it into a real instrument.</span></div><button class="ib" data-close-ov aria-label="Close">${icon('x')}</button></div>
    <div class="vbody"><div class="vset"><p class="cap">Play it with</p><div class="vplay">${(['drums', 'log', 'talk'] as InstId[]).map(k => `<button class="vp${v.play === k ? ' on' : ''}" data-vplay="${k}" style="--c:${INST[k].color}"><img src="${illo(k)}" alt="" /><b>${INST[k].name}</b></button>`).join('')}</div>
      <div class="tip">${icon('sparkles')}<span>One sound at a time works best. Kick is a low "boom", snare a "kah" or "pff", hat a short "ts".</span></div></div>
    <div class="vcap"><button class="micbtn${mic ? ' live' : ''}${v.state === 'blocked' ? ' bad' : ''}" data-mic aria-label="Record your voice">${icon('mic', 30)}</button><b>${status[0]}</b><span>${status[1]}</span>
      <canvas class="vwave" data-vwave width="1600" height="200"></canvas>
      <p class="cap">Turned into · ${INST[v.play].name} · snapped to 1/16</p><div class="vlanes">${lanes}</div>
      <div class="ef"><button class="btn ghost line" data-mic>${icon('repeat2')}Try again</button><span></span><button class="btn soft" data-vhear${v.hits.length ? '' : ' disabled'}>${icon('play')}Hear it</button><button class="btn cta" data-vadd${v.hits.length ? '' : ' disabled'}>${icon('arrowR')}Add to song</button></div></div></div></div>`;
  drawWave();
}
function drawWave() {
  const cv = root.querySelector<HTMLCanvasElement>('[data-vwave]'); if (!cv) return; const g = cv.getContext('2d')!; g.clearRect(0, 0, cv.width, cv.height);
  const w = voice.wave; const N = w.length; if (!N) { g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 200; i++) g.fillRect(i * 8, 98, 4, 4); return; }
  for (let i = 0; i < N; i++) { const a = Math.min(1, w[i] * 4) * 90 + 2; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect((i / N) * 1600, 100 - a, Math.max(2, 1600 / N - 2), a * 2); }
  const kc = { K: '#FF8A5B', S: '#FFC9B5', H: '#FFB38F' }; for (const h of voice.hits) { g.fillStyle = kc[h.kind]; g.fillRect((h.step / 32) * 1600, 0, 6, 200); g.font = '600 26px Geist Mono, monospace'; g.fillText(h.kind, (h.step / 32) * 1600 + 10, 30); }
}
async function voiceRecord() {
  if (voice.state === 'listen' || voice.state === 'count') { mr?.stop(); return; }
  let stream: MediaStream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { voice.state = 'blocked'; renderOverlay(); return; }
  await boot(); const beat = 60 / P.bpm; voice.hits = []; voice.wave = [];
  for (let i = 4; i >= 1; i--) { voice.state = 'count'; voice.count = i; renderOverlay(); eng.metro.triggerAttackRelease(i === 4 ? 'C6' : 'G5', '32n'); await new Promise(r => setTimeout(r, beat * 1000)); }
  voice.state = 'listen'; renderOverlay();
  const chunks: Blob[] = []; mr = new MediaRecorder(stream); mr.ondataavailable = e => chunks.push(e.data);
  const dur = beat * 8; const tick = setInterval(() => eng.metro.triggerAttackRelease('G5', '32n'), beat * 1000);
  const done = new Promise<void>(r => (mr!.onstop = () => r())); mr.start(); const to = setTimeout(() => mr?.state === 'recording' && mr.stop(), dur * 1000 + 120);
  await done; clearInterval(tick); clearTimeout(to); stream.getTracks().forEach(t => t.stop());
  try { const ab = await new Blob(chunks).arrayBuffer(); const buf = await Tone.getContext().rawContext.decodeAudioData(ab); analyse(buf, dur); } catch { voice.state = 'nothing'; }
  renderOverlay();
}
let mr: MediaRecorder | null = null;
function fftMag(x: Float32Array) { // radix 2, in place, returns magnitudes of first half
  const n = x.length, re = Float32Array.from(x), im = new Float32Array(n);
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = (-2 * Math.PI) / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); const ur = re[i + k], ui = im[i + k]; const vr = re[i + k + len / 2] * c - im[i + k + len / 2] * s, vi = re[i + k + len / 2] * s + im[i + k + len / 2] * c; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; } }
  const m = new Float32Array(n / 2); for (let i = 0; i < n / 2; i++) m[i] = Math.hypot(re[i], im[i]); return m;
}
function analyse(buf: AudioBuffer, dur: number) {
  const x = buf.getChannelData(0), sr = buf.sampleRate, hop = 256; const env: number[] = [];
  for (let i = 0; i + hop < x.length; i += hop) { let s = 0; for (let j = 0; j < hop; j++) s += x[i + j] * x[i + j]; env.push(Math.sqrt(s / hop)); }
  const N = 200, per = Math.max(1, Math.floor(env.length / N)); voice.wave = [...Array(N).keys()].map(i => Math.max(...env.slice(i * per, i * per + per), 0));
  const sorted = [...env].sort((a, b) => a - b); const floor = sorted[Math.floor(sorted.length * 0.3)] || 0; const thr = Math.max(0.02, floor * 4, (sorted[Math.floor(sorted.length * 0.95)] || 0) * 0.3);
  const s16v = 60 / P.bpm / 4; const hits: Hit[] = []; let last = -1e9;
  for (let i = 2; i < env.length; i++) {
    const t = (i * hop) / sr; if (env[i] > thr && env[i] > env[i - 2] * 1.8 && t - last > 0.09) {
      last = t; const st = Math.round(t / s16v); if (st < 0 || st > 31) continue; const at = i * hop; const win = new Float32Array(1024); for (let j = 0; j < 1024 && at + j < x.length; j++) win[j] = x[at + j] * (0.5 - 0.5 * Math.cos((2 * Math.PI * j) / 1023));
      const m = fftMag(win); let num = 0, den = 0; for (let k = 1; k < m.length; k++) { const f = (k * sr) / 1024; num += f * m[k]; den += m[k]; } const cen = num / (den || 1);
      const kind: Hit['kind'] = cen < 1300 ? 'K' : cen > 3600 ? 'H' : 'S';
      if (!hits.some(h => h.step === st)) hits.push({ step: st, kind, amp: env[i] });
    }
  }
  void dur; voice.hits = hits; voice.state = hits.length ? 'done' : 'nothing';
}
function voicePattern(): Pattern {
  const inst = voice.play; const p = newPattern(inst, inst === 'drums' ? 'Voice groove' : `Voice ${INST[inst].name.toLowerCase()}`, 2);
  const maxA = Math.max(...voice.hits.map(h => h.amp), 0.001);
  for (const h of voice.hits) {
    const v = 0.6 + 0.4 * (h.amp / maxA);
    if (inst === 'drums') p.notes.push({ t: h.step, n: h.kind === 'K' ? 0 : h.kind === 'S' ? 1 : 3, d: 1, v });
    else { const base = (BASE_OCT[inst] + 1) * 12; p.notes.push({ t: h.step, n: base + (h.kind === 'K' ? 0 : h.kind === 'S' ? 7 : 12), d: 2, v }); }
  }
  return p;
}

// ---------------- actions ----------------
function trackFor(inst: InstId, create = true): Track | null { let t = P.tracks.find(x => x.inst === inst) || null; if (!t && create) { t = newTrack(inst); P.tracks.push(t); } return t; }
const playBar = () => Math.floor(eng.pos16 / 16) * 16;
function addPatternClip(inst: InstId, pat: Pattern, at = playBar()) {
  const t = trackFor(inst)!; P.patterns[pat.id] = pat; const c: Clip = { id: uid('c'), track: t.id, start: at, len: patLen(pat), pat: pat.id }; P.clips.push(c);
  selTrack = t.id; selClips.clear(); selClips.add(c.id); open = { clip: c.id, pat: pat.id }; return c;
}
function presetSource(): Pattern | null {
  if (open && P.patterns[open.pat]) return P.patterns[open.pat];
  const c = P.clips.find(x => selClips.has(x.id)); return c ? P.patterns[c.pat] : null;
}
function duplicateClips() {
  const cs = P.clips.filter(c => selClips.has(c.id)); if (!cs.length) return toast('Select a clip first. Click one in your song.', 'alert');
  edit(() => {
    const s = Math.min(...cs.map(c => c.start)), e = Math.max(...cs.map(c => c.start + c.len)); const off = Math.ceil((e - s) / 4) * 4;
    selClips.clear(); for (const c of cs) { const n = { ...c, id: uid('c'), start: c.start + off }; P.clips.push(n); selClips.add(n.id); }
  });
  toast(`Duplicated ${cs.length} clip${cs.length > 1 ? 's' : ''}`, 'copy', { label: 'Undo', fn: undo });
}
function duplicateNotes() {
  const pat = open && P.patterns[open.pat]; if (!pat || !selNotes.size) return false;
  edit(() => {
    const ns = [...selNotes].map(i => pat.notes[i]); const s = Math.min(...ns.map(n => n.t)), e = Math.max(...ns.map(n => n.t + n.d)); const off = Math.ceil((e - s) / 4) * 4;
    const start = pat.notes.length; selNotes = new Set(); ns.forEach((n, k) => { pat.notes.push({ ...n, t: n.t + off }); selNotes.add(start + k); });
    const end = Math.max(...pat.notes.map(n => n.t + n.d)); if (end > patLen(pat)) { pat.len = [1, 2, 4, 8].find(l => l * 16 >= end) || 8; for (const c of P.clips) if (c.pat === pat.id && c.len < patLen(pat)) c.len = patLen(pat); }
  }, { soft: true });
  toast(`Copied ${selNotes.size} notes right after`, 'copy', { label: 'Undo', fn: undo }); return true;
}
function deleteSel() {
  if (dock === 'roll' && selNotes.size && open) { const pat = P.patterns[open.pat]; edit(() => { pat.notes = pat.notes.filter((_, i) => !selNotes.has(i)); selNotes.clear(); }, { soft: true }); return; }
  if (!selClips.size) return; const n = selClips.size;
  edit(() => { P.clips = P.clips.filter(c => !selClips.has(c.id)); selClips.clear(); });
  toast(`Deleted ${n} clip${n > 1 ? 's' : ''}`, 'undo', { label: 'Undo', fn: undo });
}
let clipboard: Clip[] = [];
function copyClips() { clipboard = P.clips.filter(c => selClips.has(c.id)).map(c => ({ ...c })); if (clipboard.length) toast(`Copied ${clipboard.length} clip${clipboard.length > 1 ? 's' : ''}`, 'copy'); }
function pasteClips() { if (!clipboard.length) return; const s = Math.min(...clipboard.map(c => c.start)); const at = playBar(); edit(() => { selClips.clear(); for (const c of clipboard) { const n = { ...c, id: uid('c'), start: at + c.start - s }; P.clips.push(n); selClips.add(n.id); } }); }
function quantize() { const pat = open && P.patterns[open.pat]; if (!pat) return; const idx = selNotes.size ? [...selNotes] : pat.notes.map((_, i) => i); edit(() => { for (const i of idx) pat.notes[i].t = Math.round(pat.notes[i].t); }, { soft: true }); toast('Timing tightened'); }
function newPatHere() {
  const t = selT(); if (!t) return; const want = dock === 'rack' ? 'steps' : 'notes'; if (INST[t.inst].kind !== want) return;
  edit(() => { const pat = newPattern(t.inst, `${INST[t.inst].name} ${Object.values(P.patterns).filter(p => p.inst === t.inst).length + 1}`, 1); addPatternClip(t.inst, pat); });
}
function openClip(id: string) { const c = P.clips.find(x => x.id === id); if (!c) return; const pat = P.patterns[c.pat]; open = { clip: id, pat: c.pat }; selTrack = c.track; selNotes.clear(); dock = INST[pat.inst].kind === 'steps' ? 'rack' : 'roll'; renderAll(); }
function loopToggle() {
  if (P.loop) { edit(() => (P.loop = null)); toast('Loop off'); return; }
  const cs = P.clips.filter(c => selClips.has(c.id)); const s = cs.length ? Math.min(...cs.map(c => c.start)) : 0; const e = cs.length ? Math.max(...cs.map(c => c.start + c.len)) : songSixteenths(P);
  edit(() => (P.loop = [s, e])); toast(cs.length ? 'Looping your selection' : 'Looping the song', 'loop' as any);
}
function setBpm(b: number) { edit(() => (P.bpm = Math.max(60, Math.min(180, Math.round(b)))), { soft: true }); renderTop(); }

// ---------------- recording with your keys ----------------
let rec = false, recStart = 0; let take: { t: number; n: number; v: number; d: number; label: string; down?: number }[] = [];
const held = new Map<string, { n: number; at: number; idx: number }>();
async function toggleRecord() {
  await boot();
  if (!rec) {
    const t = selT() || P.tracks[0]; if (!t) return toast('Add an instrument first', 'alert'); selTrack = t.id;
    recStart = eng.playing ? eng.pos16 : playBar(); recStart = Math.floor(recStart / 16) * 16; take = [];
    eng.stop(); eng.seek(recStart); Tone.getTransport().loop = false; eng.metronome(metroOn); eng.play(); rec = true; root.classList.add('recording');
    if (dock === 'closed') dock = 'keys'; renderAll(); return;
  }
  rec = false; root.classList.remove('recording'); eng.pause(); eng.metronome(false); held.clear();
  const t = selT();
  if (!take.length || !t) { eng.apply(P); renderAll(); return toast('Nothing recorded. Press Space and play some keys.', 'alert'); }
  edit(() => {
    const end = Math.max(...take.map(n => n.t + n.d)); const len = [1, 2, 4, 8].find(l => l * 16 >= end) || 8;
    const pat = newPattern(t.inst, `Take ${Object.values(P.patterns).filter(p => p.name.startsWith('Take')).length + 1}`, len, take.map(({ t, n, v, d }) => ({ t, n, v, d })));
    P.patterns[pat.id] = pat; let dest = t.id;
    const busy = P.clips.some(x => x.track === t.id && x.start < recStart + len * 16 && x.start + x.len > recStart);
    if (busy) { const nt = newTrack(t.inst); nt.name = `${INST[t.inst].name} take`; P.tracks.splice(P.tracks.indexOf(t) + 1, 0, nt); dest = nt.id; selTrack = nt.id; }
    const c: Clip = { id: uid('c'), track: dest, start: recStart, len: len * 16, pat: pat.id }; P.clips.push(c); selClips.clear(); selClips.add(c.id); open = { clip: c.id, pat: pat.id };
  });
  toast('Take added. Select it and Ctrl D to repeat it.', 'check');
}
function noteOn(key: string, n: number, label: string) {
  const t = selT(); if (!t || held.has(key)) return; boot();
  if (!loaded) return; eng.rig.voice(t.id)?.on?.(n, vel);
  $$(`[data-note="${n}"],[data-pad="${n}"]`).forEach(el => el.classList.add('down'));
  if (rec) { const at = eng.pos16 - recStart; const st = Math.max(0, Math.round(at)); take.push({ t: st, n, v: vel, d: 1, label }); held.set(key, { n, at, idx: take.length - 1 }); renderDock(); }
  else held.set(key, { n, at: 0, idx: -1 });
}
function noteOff(key: string) {
  const h = held.get(key); if (!h) return; held.delete(key); const t = selT();
  if (t && loaded && INST[t.inst].kind === 'notes') eng.rig.voice(t.id)?.off?.(h.n);
  $$(`[data-note="${h.n}"],[data-pad="${h.n}"]`).forEach(el => el.classList.remove('down'));
  if (rec && h.idx >= 0) { const d = Math.max(1, Math.round(eng.pos16 - recStart - h.at)); take[h.idx].d = INST[t!.inst].kind === 'steps' ? 1 : d; }
}

// ---------------- frame loop: playhead, time, meters ----------------
function frame() {
  if (eng.ready) {
    const pos = eng.pos16; const ph = root.querySelector<HTMLElement>('[data-playhead]'); if (ph) ph.style.left = `${HEAD + pos * px16()}px`;
    $('[data-time]').textContent = fmt(eng.seconds); const bar = Math.floor(pos / 16) + 1, beat = Math.floor((pos % 16) / 4) + 1; $('[data-bar]').textContent = `${bar}.${beat}`;
    $('[data-playbtn]').innerHTML = icon(eng.playing ? 'pause' : 'play'); $('[data-playbtn]').classList.toggle('live', eng.playing);
    if (dock === 'rack' && open) { const pat = P.patterns[open.pat]; const c = P.clips.find(x => x.id === open!.clip); if (pat && c && eng.playing && pos >= c.start && pos < c.start + c.len) { const i = Math.floor((pos - c.start) % patLen(pat)); $$('.rack .st.ph').forEach(e => e.classList.remove('ph')); $$(`.rack [data-step$=":${i}"]`).forEach(e => e.classList.add('ph')); } }
    if (overlay === 'mixer') { for (const [id, ch] of eng.rig.chans) { const el = root.querySelector<HTMLElement>(`[data-meter="${id}"]`); if (el && ch.meter) el.style.height = `${Math.min(100, (ch.meter.getValue() as number) * 140)}%`; } const m = root.querySelector<HTMLElement>('[data-meter="master"]'); if (m && eng.rig.meter) { const v = eng.rig.meter.getValue() as number; m.style.height = `${Math.min(100, v * 130)}%`; $('[data-mlvl]').textContent = v > 0.0001 ? (20 * Math.log10(v)).toFixed(1) : '-∞'; } }
    if (rec) { const lane = root.querySelector<HTMLElement>(`[data-lane="${selTrack}"]`); let g = root.querySelector<HTMLElement>('.clip.recording'); if (lane && !g) { g = document.createElement('div'); g.className = 'clip recording'; g.innerHTML = '<b>Recording</b>'; lane.appendChild(g); } if (g) { g.style.left = `${recStart * px16()}px`; g.style.width = `${Math.max(8, (pos - recStart) * px16())}px`; } $('[data-time]').classList.add('rec'); } else $('[data-time]').classList.remove('rec');
  }
  requestAnimationFrame(frame);
}

// ---------------- events: clicks ----------------
root.addEventListener('click', async e => {
  const t = e.target as HTMLElement; if (['INPUT', 'SELECT'].includes(t.tagName)) return; const b = t.closest<HTMLElement>('button, [data-thead], [data-ruler]'); if (!b) return;
  const d = b.dataset;
  if (d.playbtn !== undefined) { await boot(); eng.playing ? eng.pause() : eng.play(); return; }
  if (d.backbtn !== undefined) { eng.seek(P.loop ? P.loop[0] : 0); return; }
  if (d.recbtn !== undefined || d.recHint !== undefined) return toggleRecord();
  if (d.loopbtn !== undefined) return loopToggle();
  if (d.undo !== undefined) return undo(); if (d.redo !== undefined) return redo();
  if (d.rail) { const r = d.rail as any; if (r === 'inst' || r === 'presets') { left = left === r ? null : r; } else { overlay = overlay === r ? null : r; } renderAll(); return; }
  if (d.presetsbtn !== undefined) { left = left === 'presets' ? null : 'presets'; renderAll(); return; }
  if (d.voicebtn !== undefined) { overlay = overlay === 'voice' ? null : 'voice'; renderAll(); return; }
  if (d.exportbtn !== undefined) { overlay = 'export'; renderAll(); return; }
  if (d.logo !== undefined) { overlay = 'start'; renderAll(); return; }
  if (d.closeLeft !== undefined) { left = null; renderAll(); return; }
  if (d.closeOv !== undefined) { overlay = null; renderAll(); return; }
  if (d.openInst !== undefined) { left = 'inst'; renderAll(); return; }
  if (d.openStart !== undefined) { overlay = 'start'; renderAll(); return; }
  if (d.openMixer !== undefined) { overlay = 'mixer'; renderAll(); return; }
  if (d.add) { const k = d.add as InstId; await boot(); edit(() => { const ex = P.tracks.find(x => x.inst === k); if (ex) selTrack = ex.id; else { const tr = newTrack(k); P.tracks.push(tr); selTrack = tr.id; } }); toast(`${INST[k].name} is ready. Your keys play it.`); return; }
  if (d.starter) { const s = STARTERS[d.starter]; P = s.make(); undoS.length = 0; redoS.length = 0; selTrack = P.tracks[0].id; selClips.clear(); open = null; overlay = null; dock = 'closed'; await boot(); eng.seek(0); afterEdit(); toast(`${s.name} loaded. Press Enter to hear it.`); return; }
  if (d.silence !== undefined) { P = emptyProject(); undoS.length = 0; selTrack = P.tracks[0].id; selClips.clear(); open = null; overlay = null; await boot(); afterEdit(); return; }
  if (d.continue !== undefined) { overlay = null; await boot(); renderAll(); return; }
  if (d.voiceStart !== undefined) { overlay = 'voice'; renderAll(); return; }
  if (d.dockTo) { dock = d.dockTo as any; if ((dock === 'rack' || dock === 'roll') && !open) { const c = P.clips.find(x => selClips.has(x.id)) || P.clips.find(x => x.track === selTrack); if (c) open = { clip: c.id, pat: c.pat }; } renderDock(); return; }
  if (d.mute) { edit(() => { const tr = P.tracks.find(x => x.id === d.mute)!; tr.mute = !tr.mute; }); return; }
  if (d.solo) { edit(() => { const tr = P.tracks.find(x => x.id === d.solo)!; tr.solo = !tr.solo; }); return; }
  if (d.thead) { selTrack = d.thead; octShift = 0; renderTimeline(); renderDock(); return; }
  if (d.ruler !== undefined) { const r = b.getBoundingClientRect(); eng.seek(Math.max(0, Math.round((e.clientX - r.left) / px16() / 4) * 4)); return; }
  if (d.metro !== undefined) { metroOn = !metroOn; renderDock(); return; }
  if (d.step) { const [ri, i] = d.step.split(':').map(Number); const pat = P.patterns[open!.pat]; edit(() => { const k = pat.notes.findIndex(n => n.n === ri && n.t === i); if (k >= 0 && !e.shiftKey) pat.notes.splice(k, 1); else if (k >= 0) pat.notes[k].v = pat.notes[k].v >= 0.95 ? 0.75 : 1; else { pat.notes.push({ t: i, n: ri, d: 1, v: e.shiftKey ? 1 : 0.75 }); if (loaded) eng.rig.voice(selTrack!)?.hit(ri, Tone.now(), 0.1, 0.8); } }, { soft: true }); return; }
  if (d.audition) { await boot(); eng.rig.voice(selTrack!)?.hit(+d.audition, Tone.now(), 0.2, 0.9); return; }
  if (d.pad) { await boot(); const tr = selT(); if (tr) eng.rig.voice(tr.id)?.hit(+d.pad, Tone.now(), 0.2, vel); return; }
  if (d.note && !d.dragged) { await boot(); const tr = selT(); if (tr) eng.rig.voice(tr.id)?.hit(+d.note, Tone.now(), 0.5, vel); return; }
  if (d.len) { const pat = P.patterns[open!.pat]; const l = +d.len; edit(() => { pat.len = l; for (const c of P.clips) if (c.pat === pat.id) c.len = Math.max(c.len, l * 16); }, { soft: true }); return; }
  if (d.quant !== undefined) return quantize();
  if (d.savepreset !== undefined) { overlay = 'save'; renderOverlay(); return; }
  if (d.newpat !== undefined) return newPatHere();
  if (d.dosave !== undefined) { const pat = presetSource(); if (!pat) return; const name = ($('[data-presetname]') as HTMLInputElement).value.trim() || pat.name; presets.unshift({ id: uid('pr'), name, inst: pat.inst, pattern: { ...clone(pat), name }, made: Date.now() }); localStorage.setItem(PKEY, JSON.stringify(presets)); overlay = null; renderAll(); toast('Preset saved', 'check'); return; }
  if (d.pplay) { await boot(); const pr = [...presets, ...BUILTIN_PRESETS].find(x => x.id === d.pplay)!; const tr = trackFor(pr.inst, false); if (!tr) { const tmp = clone(P); const nt = newTrack(pr.inst); tmp.tracks.push(nt); eng.rig.sync(tmp, true); tmp.patterns[pr.pattern.id] = pr.pattern; eng.preview(tmp, nt.id, pr.pattern.id); setTimeout(() => eng.rig.sync(P, true), patLen(pr.pattern) * s16() * 1000 + 1500); } else { const tmp = clone(P); tmp.patterns[pr.pattern.id] = pr.pattern; eng.preview(tmp, tr.id, pr.pattern.id); } return; }
  if (d.puse) { await boot(); const pr = [...presets, ...BUILTIN_PRESETS].find(x => x.id === d.puse)!; edit(() => { const pat = { ...clone(pr.pattern), id: uid('p') }; addPatternClip(pr.inst, pat); }); toast(`${pr.name} added at bar ${Math.floor(eng.pos16 / 16) + 1}`); return; }
  if (d.pdel) { const pr = presets.find(x => x.id === d.pdel)!; if (!confirm(`Delete "${pr.name}"? Songs that already use it keep their copy.`)) return; presets = presets.filter(x => x.id !== d.pdel); localStorage.setItem(PKEY, JSON.stringify(presets)); renderLeft(); toast('Preset deleted', 'undo'); return; }
  if (d.fmt) { exportFmt = d.fmt as any; renderOverlay(); return; }
  if (d.range) { exportRange = d.range as any; renderOverlay(); return; }
  if (d.doexport !== undefined) return doExport();
  if (d.mic !== undefined) return voiceRecord();
  if (d.vplay) { voice.play = d.vplay as InstId; renderOverlay(); return; }
  if (d.vstep) { const [k, i] = d.vstep.split(':'); const st = +i; const ex = voice.hits.find(h => h.step === st); if (ex && ex.kind === k) voice.hits = voice.hits.filter(h => h !== ex); else if (ex) ex.kind = k as any; else voice.hits.push({ step: st, kind: k as any, amp: 0.5 }); voice.state = voice.hits.length ? 'done' : voice.state; renderOverlay(); return; }
  if (d.vhear !== undefined) { await boot(); const pat = voicePattern(); const tmp = clone(P); const nt = newTrack(voice.play); tmp.tracks.push(nt); tmp.patterns[pat.id] = pat; eng.rig.sync(tmp, true); eng.preview(tmp, nt.id, pat.id); setTimeout(() => eng.rig.sync(P, true), 2 * 16 * s16() * 1000 + 1500); return; }
  if (d.vadd !== undefined) { edit(() => addPatternClip(voice.play, voicePattern())); overlay = null; voice = { ...voice, state: 'idle', hits: [], wave: [] }; renderAll(); toast('Your voice groove is in the song'); return; }
});
root.addEventListener('dblclick', e => {
  const t = e.target as HTMLElement; const c = t.closest<HTMLElement>('[data-clip]'); if (c) return openClip(c.dataset.clip!);
  const lane = t.closest<HTMLElement>('[data-lane]'); if (lane) { const tr = P.tracks.find(x => x.id === lane.dataset.lane)!; const r = lane.getBoundingClientRect(); const at = Math.floor((e.clientX - r.left) / px16() / 16) * 16; edit(() => { const pat = newPattern(tr.inst, `${INST[tr.inst].name} ${Object.values(P.patterns).filter(p => p.inst === tr.inst).length + 1}`, 1); addPatternClip(tr.inst, pat, at); }); openClip([...selClips][0]); }
  const nt = t.closest<HTMLElement>('[data-ni]'); if (nt && open) { const pat = P.patterns[open.pat]; edit(() => { pat.notes.splice(+nt.dataset.ni!, 1); selNotes.clear(); }, { soft: true }); }
});
root.addEventListener('input', e => {
  const t = e.target as HTMLInputElement; const d = t.dataset;
  if (d.tvol) { const tr = P.tracks.find(x => x.id === d.tvol)!; tr.vol = +t.value; t.style.setProperty('--v', `${tr.vol * 100}%`); eng.apply(P); save(); }
  if (d.mvol) { const tr = P.tracks.find(x => x.id === d.mvol)!; tr.vol = +t.value; t.closest('.strip')!.querySelector('.db')!.textContent = `${tr.vol <= 0 ? '-∞' : (20 * Math.log10(tr.vol)).toFixed(1)} dB`; eng.rig?.sync(P, true); save(); }
  if (d.mpan) { P.tracks.find(x => x.id === d.mpan)!.pan = +t.value; eng.rig?.sync(P, true); save(); }
  if (d.mverb) { P.tracks.find(x => x.id === d.mverb)!.verb = +t.value; eng.rig?.sync(P, true); save(); }
  if (d.master !== undefined && eng.ready) { eng.rig.master.volume.value = +t.value; $('[data-mdb]').textContent = `${(+t.value).toFixed(1)} dB`; }
});
root.addEventListener('change', e => {
  const t = e.target as HTMLInputElement | HTMLSelectElement; const d = t.dataset;
  if (d.kit !== undefined) { const kit = t.value; edit(() => (P.kit = kit)); loadSamples(kit).then(() => eng.apply(P)); toast(`Drum kit: ${kit}`); }
  if (d.pname !== undefined && open) { const pat = P.patterns[open.pat]; const v = (t as HTMLInputElement).value.trim(); if (v) edit(() => (pat.name = v), { soft: true }); }
});

// name + bpm editing
$('[data-name]').addEventListener('click', () => { const el = $('[data-name]'); el.contentEditable = 'true'; el.focus(); document.getSelection()?.selectAllChildren(el); });
$('[data-name]').addEventListener('blur', () => { const el = $('[data-name]'); el.contentEditable = 'false'; const v = el.textContent?.trim(); if (v && v !== P.name) edit(() => (P.name = v.slice(0, 40)), { soft: true }); renderTop(); });
$('[data-bpmwrap]').addEventListener('click', () => { const v = prompt('Tempo (60 to 180 BPM)', String(P.bpm)); if (v && +v) setBpm(+v); });
$('[data-bpmwrap]').addEventListener('wheel', e => { e.preventDefault(); setBpm(P.bpm + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
$('[data-zoom]').addEventListener('input', e => { zoom = +(e.target as HTMLInputElement).value; renderTimeline(); });

// ---------------- pointer: clips + notes ----------------
let drag: any = null;
root.addEventListener('pointerdown', e => {
  const t = e.target as HTMLElement; if (e.button !== 0) return;
  const clip = t.closest<HTMLElement>('[data-clip]');
  if (clip && !clip.classList.contains('recording')) {
    const id = clip.dataset.clip!; const c = P.clips.find(x => x.id === id)!;
    if (e.shiftKey) { selClips.has(id) ? selClips.delete(id) : selClips.add(id); } else if (!selClips.has(id)) { selClips.clear(); selClips.add(id); }
    selTrack = c.track; open = { clip: id, pat: c.pat };
    drag = { kind: t.hasAttribute('data-resize') ? 'resize' : 'move', x: e.clientX, snap: JSON.stringify(P), orig: P.clips.filter(x => selClips.has(x.id)).map(x => ({ id: x.id, start: x.start, len: x.len })), moved: false };
    renderTimeline(); if (dock === 'rack' || dock === 'roll') { dock = INST[P.patterns[c.pat].inst].kind === 'steps' ? 'rack' : 'roll'; renderDock(); }
    return;
  }
  if (t.closest('[data-lane]') && !e.shiftKey) { selClips.clear(); renderTimeline(); }
  const grid = t.closest<HTMLElement>('[data-rgrid]');
  if (grid && open) {
    const pat = P.patterns[open.pat]; const r = grid.getBoundingClientRect(); const cw = r.width / patLen(pat); const hi = +grid.dataset.hi!;
    const nt = t.closest<HTMLElement>('[data-ni]');
    if (nt) { const i = +nt.dataset.ni!; if (e.shiftKey) { selNotes.has(i) ? selNotes.delete(i) : selNotes.add(i); } else if (!selNotes.has(i)) { selNotes = new Set([i]); } const tr = selT(); if (tr && loaded) eng.rig.voice(tr.id)?.hit(pat.notes[i].n, Tone.now(), 0.25, vel);
      drag = { kind: t.hasAttribute('data-nresize') ? 'nresize' : 'nmove', x: e.clientX, y: e.clientY, cw, snap: JSON.stringify(P), orig: [...selNotes].map(k => ({ k, ...pat.notes[k] })), moved: false }; renderDock(); return; }
    drag = { kind: 'marq', x: e.clientX, y: e.clientY, r, cw, hi, moved: false, grid };
  }
});
addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 3 || (drag.y !== undefined && Math.abs(e.clientY - drag.y) > 3)) drag.moved = true; if (!drag.moved) return;
  if (drag.kind === 'move' || drag.kind === 'resize') {
    const q = e.altKey ? 1 : 4; const d16 = Math.round(dx / px16() / q) * q;
    for (const o of drag.orig) { const c = P.clips.find(x => x.id === o.id)!; if (drag.kind === 'move') c.start = Math.max(0, o.start + d16); else c.len = Math.max(4, o.len + d16); }
    renderTimeline(); return;
  }
  if (drag.kind === 'nmove' || drag.kind === 'nresize') {
    const pat = P.patterns[open!.pat]; const dt = Math.round(dx / drag.cw); const dn = -Math.round((e.clientY - drag.y) / 20);
    for (const o of drag.orig) { const n = pat.notes[o.k]; if (drag.kind === 'nmove') { n.t = Math.max(0, Math.min(patLen(pat) - 1, o.t + dt)); n.n = o.n + dn; } else n.d = Math.max(1, o.d + dt); }
    renderDock(); return;
  }
  if (drag.kind === 'marq') { const m = root.querySelector<HTMLElement>('[data-marq]'); if (!m) return; const x0 = Math.min(drag.x, e.clientX) - drag.r.left, y0 = Math.min(drag.y, e.clientY) - drag.r.top; m.hidden = false; Object.assign(m.style, { left: `${x0}px`, top: `${y0}px`, width: `${Math.abs(dx)}px`, height: `${Math.abs(e.clientY - drag.y)}px` }); drag.box = [x0, y0, x0 + Math.abs(dx), y0 + Math.abs(e.clientY - drag.y)]; }
});
addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null;
  if ((d.kind === 'move' || d.kind === 'resize' || d.kind === 'nmove' || d.kind === 'nresize') && d.moved) { undoS.push(d.snap); redoS.length = 0; afterEdit(d.kind.startsWith('n')); return; }
  if (d.kind === 'marq' && open) {
    const pat = P.patterns[open.pat];
    if (d.moved && d.box) { const [x0, y0, x1, y1] = d.box; selNotes = new Set(pat.notes.map((n, i) => ({ n, i })).filter(({ n }) => { const nx = n.t * d.cw, ny = (d.hi - n.n) * 20; return nx + n.d * d.cw > x0 && nx < x1 && ny + 20 > y0 && ny < y1; }).map(o => o.i)); renderDock(); }
    else { const t = Math.floor((e.clientX - d.r.left) / d.cw); const n = d.hi - Math.floor((e.clientY - d.r.top) / 20); edit(() => { pat.notes.push({ t, n, d: 2, v: vel }); selNotes = new Set([pat.notes.length - 1]); }, { soft: true }); const tr = selT(); if (tr && loaded) eng.rig.voice(tr.id)?.hit(n, Tone.now(), 0.3, vel); }
  }
});

// ---------------- keyboard ----------------
const typing = (e: KeyboardEvent) => { const t = e.target as HTMLElement; return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) && (t as HTMLInputElement).type !== 'range'; };
addEventListener('keydown', async e => {
  if (typing(e)) { if (e.key === 'Enter' && overlay === 'save') $('[data-dosave]').click(); if (e.key === 'Escape') (e.target as HTMLElement).blur(); return; }
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod) {
    const map: Record<string, () => void> = {
      z: () => (e.shiftKey ? redo() : undo()), y: redo, d: () => { if (!(dock === 'roll' && duplicateNotes())) duplicateClips(); }, c: copyClips, v: () => (e.shiftKey ? (overlay = 'voice', renderAll()) : pasteClips()),
      b: () => { left = left === 'inst' ? null : 'inst'; renderAll(); }, r: () => { dock = dock === 'rack' ? 'closed' : 'rack'; renderDock(); }, p: () => { dock = dock === 'roll' ? 'closed' : 'roll'; renderDock(); }, k: () => { dock = dock === 'keys' ? 'closed' : 'keys'; renderDock(); },
      m: () => { overlay = overlay === 'mixer' ? null : 'mixer'; renderAll(); }, e: () => { overlay = 'export'; renderAll(); }, s: () => { if (e.shiftKey) { if (presetSource()) { overlay = 'save'; renderOverlay(); } else toast('Select a clip first, then save it as a preset', 'alert'); } else { save(); toast('Saved on this computer', 'bookmark'); } }, n: () => { overlay = 'start'; renderAll(); },
    };
    if (map[k]) { e.preventDefault(); map[k](); }
    return;
  }
  if (e.repeat && (WHITE.includes(k) || k in BLACK)) { e.preventDefault(); return; }
  if (k === ' ') { e.preventDefault(); if (overlay === 'voice') return voiceRecord(); return toggleRecord(); }
  if (k === 'escape') { if (overlay) { overlay = null; renderAll(); } else { selClips.clear(); selNotes.clear(); renderTimeline(); renderDock(); } return; }
  if (overlay && overlay !== 'mixer') return;
  if (k === 'enter') { e.preventDefault(); await boot(); eng.playing ? eng.pause() : eng.play(); return; }
  if (k === 'home') { eng.seek(P.loop ? P.loop[0] : 0); return; }
  if (k === 'delete' || k === 'backspace') { e.preventDefault(); return deleteSel(); }
  if (k === '?') { overlay = 'keys-help'; renderAll(); return; }
  if (k === 'm') { metroOn = !metroOn; toast(metroOn ? 'Metronome on when recording' : 'Metronome off'); renderDock(); return; }
  if (k === 'q') return quantize();
  if (k === 'z' || k === 'x') { octShift = Math.max(-2, Math.min(2, octShift + (k === 'x' ? 1 : -1))); renderDock(); return; }
  if (k === 'c' || k === 'v') { vel = Math.max(0.2, Math.min(1, vel + (k === 'v' ? 0.1 : -0.1))); renderDock(); return; }
  if (k === '-' || k === '=') return setBpm(P.bpm + (k === '=' ? 1 : -1));
  if (/^[1-8]$/.test(k)) { const tr = P.tracks[+k - 1]; if (tr) { selTrack = tr.id; octShift = 0; renderTimeline(); renderDock(); } return; }
  const tr = selT(); if (!tr) return;
  if (INST[tr.inst].kind === 'steps') { const rows = rowsFor(tr.inst); const i = rows.findIndex(r => r.key.toLowerCase() === k); if (i >= 0) { e.preventDefault(); noteOn(k, i, rows[i].key); } return; }
  if (k === 'l' && !e.shiftKey && WHITE.indexOf(k) >= 0 && false) return;
  const wi = WHITE.indexOf(k); if (wi >= 0) { e.preventDefault(); noteOn(k, baseNote(tr.inst) + WOFF[wi], k.toUpperCase()); return; }
  if (k in BLACK) { e.preventDefault(); noteOn(k, baseNote(tr.inst) + BLACK[k], k.toUpperCase()); }
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (held.has(k)) noteOff(k); });
addEventListener('resize', () => renderTimeline());
addEventListener('pointerdown', () => { boot(); }, { once: true });

// ---------------- export ----------------
async function doExport() {
  if (exporting) return; exporting = true; const name = (($('[data-fname]') as HTMLInputElement).value.trim() || P.name).replace(/[\\/:*?"<>|]/g, '');
  const prog = $('[data-eprog]'); prog.hidden = false; $('[data-doexport]').setAttribute('disabled', ''); $('[data-etext]').textContent = 'Rendering your song…'; ($('[data-ebar]') as HTMLElement).style.width = '30%';
  try {
    let src = P; if (exportRange === 'loop' && P.loop) { src = clone(P); const [s, e2] = P.loop; src.clips = src.clips.filter(c => c.start < e2 && c.start + c.len > s).map(c => { const ns = Math.max(c.start, s); const cut = ns - c.start; return { ...c, start: ns - s, len: Math.min(c.start + c.len, e2) - ns, pat: c.pat, off: cut } as any; }); }
    const buf = await render(src); ($('[data-ebar]') as HTMLElement).style.width = '75%'; $('[data-etext]').textContent = exportFmt === 'mp3' ? 'Making the MP3…' : 'Writing the WAV…';
    const blob = exportFmt === 'wav' ? wav(buf) : await mp3(buf, 192);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${name}.${exportFmt}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    ($('[data-ebar]') as HTMLElement).style.width = '100%'; $('[data-etext]').textContent = 'Done. Check your downloads.'; toast(`Exported ${name}.${exportFmt}`, 'check');
  } catch (err) { console.error(err); $('[data-etext]').textContent = 'Export failed. Try again.'; toast('Export failed. Try again.', 'alert'); }
  exporting = false; $('[data-doexport]')?.removeAttribute('disabled');
}

// ---------------- go ----------------
if (!P.clips.length && !load()) overlay = 'start';
renderAll(); requestAnimationFrame(frame);
samplesP.then(() => { const el = $('[data-loading]'); el.querySelector('span')!.textContent = 'Sounds ready'; setTimeout(() => (el.hidden = true), 900); });
void Tone;
