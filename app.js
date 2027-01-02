// Post 10 Bingo. Two screens: your card, and the caller's word list.
APP.invite = 'Try Post 10 Bingo, a game for watching drains get unclogged.';
APP.thanks = 'With thanks to post 10, whose YouTube videos inspired this game. It’s fan-made, and post 10 isn’t connected with it. Room QR codes are drawn with QR Code Generator by Kazuhiko Arase. Read aloud icon by Microsoft, from Fluent System Icons.';
const THEMES = { classic: 'Classic', pond: 'Pond', autumn: 'Autumn', storm: 'Storm', snow: 'Snow', fantastic: 'Fantastic' };
const ROLES = ['caller', 'player', 'video'], FREE = 'FREE SPACE', app = $('#app');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const blank = () => Array.from({ length: 25 }, (_, i) => i === 12);
const newCard = () => { const c = shuffle(WORDS).slice(0, 24); c.splice(12, 0, FREE); return c; };
const FRESH = () => ({ card: newCard(), marks: blank(), called: [], wins: 0, games: 0, view: 'all', look: 'classic', mode: 'auto', text: 'normal', contrast: false, sound: false, voice: false, huzzah: true, earOk: false, autoMark: true, auto: [], role: '', type: 'line', name: '', asked: false, room: null, toured: false });
const canTalk = () => document.documentElement.dataset.voice === 'yes'; // the kit found a voice stored on this phone
let S = load(), page = 'card', find = '', win = null, heard = '', talk = null; // talk: the word being said right now. win: the line just made. heard: the last word a listening phone picked up

function has(list, k) { return typeof k === 'string' && Object.hasOwn(list, k); } // so words every list already knows, like "constructor", don't count
function playable(o) { return !!o && Array.isArray(o.card) && o.card.length === 25 && Array.isArray(o.marks) && o.marks.length === 25; } // it holds a card
function clean(o) { // keeps only what this version understands
  const d = FRESH(), ok = playable(o); if (!ok) return o && typeof o === 'object' ? { ...d, ...looks(o, d) } : d;
  const card = o.card.map(String), marks = o.marks.map(Boolean), spare = shuffle(WORDS.filter(w => !card.includes(w))), used = new Set();
  card.forEach((w, i) => { if (i !== 12 && (!WORDS.includes(w) || used.has(w))) { card[i] = spare.pop(); marks[i] = false; } used.add(card[i]); }); card[12] = FREE; marks[12] = true;
  return { ...d, ...looks(o, d), card, marks, called: [...new Set(Array.isArray(o.called) ? o.called : [])].filter(w => WORDS.includes(w)), auto: (Array.isArray(o.auto) ? o.auto : []).filter(w => card.includes(w)), wins: +o.wins || 0, games: +o.games || 0, role: ROLES.includes(o.role) ? o.role : '', type: has(TYPES, o.type) ? o.type : 'line', room: o.room && typeof o.room.code === 'string' && Array.isArray(o.room.called) && Array.isArray(o.room.players) ? { ...o.room, wins: o.room.wins || [] } : null, toured: !!o.toured };
}
function looks(o, d) { return { name: String(o.name || '').slice(0, 20), asked: !!o.asked, look: has(THEMES, o.look) ? o.look : d.look, mode: has(MODES, o.mode) ? o.mode : d.mode, text: has(TEXTS, o.text) ? o.text : d.text, contrast: !!o.contrast, sound: !!o.sound, voice: !!(o.voice ?? o.sayWords), huzzah: o.huzzah !== false, earOk: !!o.earOk, autoMark: o.autoMark !== false, view: o.view === 'order' ? 'order' : 'all' }; }
function load() {
  const o = Saves.read(APP.id + '.game'); if (o) return clean(o);
  try { const p = JSON.parse(localStorage.getItem('p10')); if (p?.cells?.length === 25) return clean({ card: p.cells.map(c => c[0]), marks: p.cells.map(c => c[1]), called: p.called }); } catch { /* no older game */ }
  return FRESH();
}
const save = () => Saves.write(APP.id + '.game', JSON.stringify(S));
const full = () => TYPES[S.type].all.filter(l => l.every(i => S.marks[i])), lines = () => full().filter(l => !S.room || l.every(i => i === 12 || known().includes(S.card[i]))), // in a room, only called words count
  dress = () => { const r = document.documentElement.dataset; r.look = S.look; r.mode = S.mode; r.text = S.text; r.contrast = S.contrast ? 'high' : ''; };

/* ---------- Sounds, made on the phone ---------- */
let ac = null; function tone(list, always) { if (!S.sound && !always) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); let t = ac.currentTime + .02; for (const [f, d, type = 'triangle', v = .16] of list) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .72; } } catch { /* no sound here */ } }

/* ---------- Drawing ---------- */
const quiet = () => !S.sound && !S.huzzah;
// A phone is either calling or playing, so one spot at the top holds the switch it needs: a megaphone for the caller, an ear for a player.
const roleBtn = () => page === 'card' && S.role === 'video' && !calling() ? '' : page === 'caller' || calling() || joined() ? (speech ? `<button class="round needs-voice${S.voice ? ' lit' : ''}" type="button" data-do="voice" aria-pressed="${S.voice}" aria-label="Say called words">${icon('horn', !S.voice)}</button>` : '') : `<button class="round${ear.on ? ' lit' : ''}" type="button" data-do="ear" aria-pressed="${ear.on}" aria-label="Listen for called words">${icon('ear', !ear.on)}</button>`;
const topBar = () => `<header class="top" data-safe>${title()}<span>${roleBtn()}<button class="round" type="button" data-do="audio" aria-haspopup="dialog" aria-label="Sound and listening">${icon('note', quiet())}</button><button class="round" type="button" data-do="feedback" aria-label="Feedback">${icon('talk')}</button><button class="round" type="button" data-do="help" aria-label="Help">${icon('help')}</button></span></header>`;
const TAB = { card: 'M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16', caller: 'M19 4.500L7 9H3.500v6H7l12 4.500zM7 9v6M8.500 15.600V20h3.500v-3.100' };
const nav = () => `<nav data-safe aria-label="Main menu">${[['card', 'Card'], ['caller', joined() ? 'Called' : 'Caller']].map(([k, t]) => `<button type="button" data-do="go" data-to="${k}" ${page === k ? 'aria-current="page"' : ''}><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${TAB[k]}"/></svg>${t}</button>`).join('')}<button type="button" data-do="more" aria-haspopup="dialog">${icon('more')}More</button></nav>`;
function tally() { if (S.type !== 'line') { const t = TYPES[S.type], best = Math.max(...t.all.map(l => l.filter(i => S.marks[i]).length)); return `${t.name}: ${best} of ${t.all[0].length}`; } const n = S.marks.filter(Boolean).length - 1, l = lines().length; return l ? `${l} ${l === 1 ? 'line' : 'lines'}. ${n} of 24 marked` : `${n} of 24 marked`; }
const calling = () => S.role === 'caller' || S.called.length > 0, allCalled = () => S.called.length === WORDS.length;
const btn = (act, text, lit) => `<button class="btn${lit ? ' main' : ''}" type="button" data-do="${act}">${text}</button>`;
const unsure = w => WORDS.includes(w) ? '' : ' data-private'; // in a room, words come from the caller's phone. Only words from our own list show in a picture for Feedback
function nowBox() { // the word to look for, beside "Your card"
  const w = calling() || joined() ? known().at(-1) : heard; if (!w) return ear.on ? `<small>Listening…</small>` : '';
  return `<small>${calling() || joined() ? 'Now' : 'Heard'}${S.card.includes(w) ? '' : ', not on your card'}</small><b${unsure(w)}>${esc(w)}</b>`;
}
const callBtn = () => talk ? `<button class="btn main" type="button" data-do="call" aria-disabled="true">Saying the word…</button>` : btn('call', 'Call next word', true);
function cardActs() {
  if (win) return `<div class="acts">${btn('readback', S.type !== 'line' ? 'Read back the words' : win.lines > 1 ? 'Read back the lines' : 'Read back the line', true)}</div><div class="acts">${btn('keep', 'Keep playing')}${btn('newgame', 'New game')}${btn('brag', 'Share')}</div>`;
  const started = S.marks.filter(Boolean).length > 1;
  return `<div class="acts">${calling() && !allCalled() ? callBtn() : btn('newgame', 'New game', (!started && !joined()) || allCalled())}${btn('clear', 'Clear marks')}</div>`;
}
function draw(focus) {
  if (!talk) hush(); // marking a square doesn't cut off the word being said
  const last = known().at(-1), aim = aims(S.type), won = new Set(lines().flat()), fresh = new Set(win?.squares);
  const cls = i => (aim.has(i) ? ' aim' : '') + (won.has(i) ? ' won' : '') + (fresh.has(i) ? ' flash' : '') + (!calling() && heard && S.card[i] === heard && !S.marks[i] ? ' look' : '');
  app.innerHTML = topBar() + (page === 'card' ? `<main class="card" data-safe><div class="head${win ? ' huzzah' : ''}"><div><h1 tabindex="-1">${win ? 'Huzzah! Bingo!' : 'Your card'}</h1><p id="status">${tally()}</p></div>${win ? '' : `<p class="now" aria-live="polite">${nowBox()}</p>`}</div>
    <div class="board" role="group" aria-label="Bingo card, 5 rows of 5. ${TYPES[S.type].how}">${S.card.map((w, i) => i === 12 ? `<div class="sq free${cls(i)}" data-read="Free space"><span>FREE</span></div>` : `<button type="button" class="sq${cls(i)}" data-do="mark" data-i="${i}" aria-pressed="${S.marks[i]}" data-read="${esc(w)}${aim.has(i) && S.type !== 'full' ? ', needed' : ''}${S.marks[i] ? ', marked' : ''}"><span>${esc(w)}</span></button>`).join('')}</div>
    ${cardActs()}</main>`
    : `<main class="caller" data-safe><div class="head"><h1 tabindex="-1">${joined() ? 'Called words' : 'Caller'}</h1><p>${known().length} of ${WORDS.length} called</p></div>
    <div class="last"><p class="small">Last called</p><p class="big"${last ? unsure(last) : ''} aria-live="polite">${last ? esc(last) : 'Nothing yet'}</p><p class="small"${!last && joined() ? ' data-private' : ''}>${!last ? (joined() ? `Waiting for ${esc(S.room.caller)} to call` : 'Tap the button to start') : !S.card.includes(last) ? 'Not on your card' : S.marks[S.card.indexOf(last)] ? 'On your card, and marked' : 'On your card'}</p></div>
    ${joined() ? '' : `<div class="acts">${allCalled() ? '<button class="btn" type="button" disabled>All words called</button>' : callBtn()}<button class="btn" type="button" data-do="undo" ${last ? '' : 'disabled'}>Undo</button></div>`}
    <div class="tools"><div class="seg" role="group" aria-label="Show words">${[['all', 'All words'], ['order', 'In order']].map(([v, t]) => `<button type="button" data-do="view" data-v="${v}" aria-pressed="${S.view === v}">${t}</button>`).join('')}</div><label><span class="sr">Search words</span><input id="find" type="search" placeholder="Search" value="${esc(find)}" autocomplete="off"></label></div>
    <div class="list" tabindex="0" role="region" aria-label="${S.view === 'all' ? 'All words' : 'Words in the order they were called'}">${wordList()}</div></main>`) + nav();
  if (page === 'card') fit(); else $('#find').oninput = e => { find = e.target.value; $('.list').innerHTML = wordList(); };
  if (focus) $(focus)?.focus({ preventScroll: true }); Back.need(depth());
}
function wordList() {
  const q = find.trim().toLowerCase(), hit = w => !q || w.toLowerCase().includes(q), at = new Map(known().map((w, i) => [w, i + 1]));
  if (S.view === 'order') { const l = known().map((w, i) => [w, i + 1]).filter(x => hit(x[0])); return l.length ? `<ol class="order">${l.map(([w, n]) => `<li value="${n}"${unsure(w)}>${esc(w)}</li>`).join('')}</ol>` : `<p class="soft">${q ? 'None of the called words match.' : 'Words show here in the order they’re called.'}</p>`; }
  const l = WORDS.filter(hit); return l.length ? `<ul class="words">${l.map(w => at.has(w) ? `<li class="done"><s>${esc(w)}</s><span class="sr">, called, number ${at.get(w)}</span><small aria-hidden="true">${at.get(w)}</small></li>` : `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="soft">No words match.</p>';
}
// One text size for every square: the largest that fits the longest word.
function fit() {
  const b = $('.board'), sq = $('.sq', b); if (!sq) return; const w = sq.clientWidth - 6, h = sq.clientHeight - 6; const c = document.createElement('canvas').getContext('2d'); c.font = '700 100px ' + getComputedStyle(sq).fontFamily;
  const longest = Math.max(...S.card.flatMap(x => x === FREE ? ['FREE'] : x.split(/ |(?<=-)/)).map(x => c.measureText(x).width)), want = { normal: 17, large: 20, xl: 23, xxl: 27 }[S.text];
  b.style.setProperty('--fs', Math.max(9, Math.min(want, w / longest * 100, h / 2.3)).toFixed(1) + 'px');
}
addEventListener('resize', () => { if (page === 'card') fit(); });

/* ---------- Playing ---------- */
Object.assign(ACTIONS, {
  go: b => { if (page !== b.dataset.to) { page = b.dataset.to; draw('h1'); } },
  mark: b => {
    const i = +b.dataset.i, was = lines(); S.marks[i] = !S.marks[i]; S.auto = S.auto.filter(w => w !== S.card[i]); save(); navigator.vibrate?.(12);
    if (made(was)) { const now = win; hush(); win = now; return bingo(); } win = null; draw(`[data-i="${i}"]`); if (S.marks[i] && full().some(l => l.includes(i))) { const miss = full().find(l => l.includes(i)).filter(x => x !== 12 && !known().includes(S.card[x])); if (S.room && miss.length) toast(`Almost! Not called yet: ${miss.map(x => S.card[x]).join(', ')}.`); } tone(S.marks[i] ? [[520, .12]] : [[330, .12]]);
  },
  clear: () => { ask('Clear your marks?', 'Your card keeps the same words.', 'Clear marks', () => { S.marks = blank(); S.auto = []; win = null; save(); draw('h1'); }); allSafe(); },
  call: () => {
    if (talk || joined()) return; const left = WORDS.filter(w => !S.called.includes(w)); if (!left.length) return; if (ear.on) { ear.stop(); toast('This phone is the caller now, so it stopped listening.'); }
    const w = left[Math.floor(Math.random() * left.length)], i = S.card.indexOf(w), was = lines(); S.role = 'caller'; S.called.push(w); heard = ''; if (S.autoMark && i >= 0 && !S.marks[i]) { S.marks[i] = true; S.auto.push(w); } save(); win = null; hush(); callsChanged();
    const won = made(was) ? win : null; if (won && !(S.voice && canTalk())) return bingo();
    win = null; tone([[660, .12], [880, .16]]); if (S.voice && canTalk()) sayWord(w, won); draw('[data-do=call]'); if (page === 'card') { if (allCalled()) $('h1').focus(); blink(w); } $(`.order li:last-child`)?.scrollIntoView({ block: 'nearest' });
  },
  keep: () => { win = null; draw(calling() && !allCalled() ? '[data-do=call]' : 'h1'); },
  undo: () => { if (talk) talk.won = null; hush(); const w = S.called.pop(), i = S.card.indexOf(w); if (S.auto.includes(w)) { S.auto = S.auto.filter(x => x !== w); if (i >= 0) S.marks[i] = false; } win = null; save(); callsChanged(); draw(S.called.length ? '[data-do=undo]' : '[data-do=call]'); toast(`${w} is back in the list.`); },
  view: b => { S.view = b.dataset.v; save(); draw(`[data-v=${S.view}]`); },
  audio: () => {
    const tick = (n, on, t, sub, voice) => `<label class="check${voice ? ' needs-voice' : ''}"><input type="checkbox" name="${n}" ${on ? 'checked' : ''}><span>${t}${sub ? `<small class="soft">${sub}</small>` : ''}</span></label>`;
    open('Sound and listening', `<form id="snd">${tick('sound', S.sound, 'Sound effects')}${speech ? tick('huzzah', S.huzzah, 'Huzzah for a bingo') + tick('voice', S.voice, 'Say called words', 'In your phone’s own voice.', true) : ''}
      ${tick('ear', ear.on, 'Listen for called words <span class="tag">Beta</span>', 'For players. When the caller’s phone says a word on your card, it blinks.')}</form>${speech ? `<button class="btn needs-voice" type="button" data-do="readscreen">${page === 'card' ? 'Read my card aloud' : 'Read the caller screen aloud'}</button>` : ''}`, 'Done'); allSafe();
    const f = $('#snd'); f.onsubmit = e => e.preventDefault(); whenClosed(() => { draw('[data-do=audio]'); });
    f.onchange = e => {
      const t = e.target; if (t.name === 'ear') { ACTIONS.ear(); t.checked = ear.on; return; }
      S[t.name] = t.checked; save(); if (t.name === 'sound') tone([[523, .1], [784, .16]]); else if (t.checked) speak(t.name === 'huzzah' ? 'Huzzah!' : 'Culvert'); else hush();
    };
  },
  voice: () => { hush(); S.voice = !S.voice; save(); draw('[data-do=voice]'); if (S.voice) speak('Calling words out loud.'); toast(S.voice ? 'Called words are spoken.' : 'Called words are silent.'); },
  ear: () => {
    if (ear.on) { ear.stop('Listening is off.'); return; }
    if (!ear.can) toast('This browser can’t listen for words. Try Chrome on Android or Safari on iPhone.'); else if (joined()) toast('Words come through the room, so there’s no need to listen.'); else if (calling()) toast('This phone is the caller. Start a new game to listen instead.'); else if (S.earOk) { ear.start(); toast('Listening for called words.'); } else earAsk();
  },
  earyes: () => { S.earOk = true; save(); ear.start(); close(); },
  readscreen: () => { try { speech.speak(new SpeechSynthesisUtterance('')); } catch { /* wakes the voice on iPhones */ } whenClosed(() => { draw(); const b = $('.top [data-do=audio]'); b.dataset.do = 'read'; ACTIONS.read(b); b.focus({ preventScroll: true }); }); close(); },
  readback,
  brag: () => shareText(`BINGO! I got ${S.type === 'line' ? 'a line' : 'the ' + TYPES[S.type].name.toLowerCase()} in Post 10 Bingo.`),
  more: () => open('More', `<div class="menu" data-safe>${row('cards', 'New game', 'newgame')}${lines().length ? row('aloud', 'Read back my bingo', 'readback') : ''}${row('person', 'Your name', 'name', S.name).replace('<small>', '<small data-private>')}${row('gear', 'Settings', 'settings', THEMES[S.look])}${row('share', 'Share this app', 'share')}${row('talk', 'Feedback and rating', 'feedback')}${Vote.mark(row('talk', 'Vote on ideas', 'vote'))}${row('phone', 'Put it on your phone', 'install')}${row('news', 'What’s new', 'news', APP.version)}${row('apps', 'More of our apps', 'apps')}${row('info', 'About this app', 'credits')}</div>`),
  settings: () => {
    open('Settings', `<form id="set"><details name="s" open><summary>Colors</summary><div class="looks">${Object.entries(THEMES).map(([k, t]) => `<label class="sw-${k}"><input type="radio" name="look" value="${k}" ${k === S.look ? 'checked' : ''}><i aria-hidden="true"></i><span>${t}</span></label>`).join('')}</div>${seg('mode', MODES, S.mode)}</details>
      <details name="s"><summary>Text</summary>${seg('text', TEXTS, S.text)}<label class="check"><input type="checkbox" name="contrast" ${S.contrast ? 'checked' : ''}>High contrast</label></details>
      <details name="s"><summary>Calling</summary><label class="check"><input type="checkbox" name="autoMark" ${S.autoMark ? 'checked' : ''}>Mark my card when I call a word</label><p class="soft small">For the caller’s own card. Other players mark theirs on their own phones.</p></details>
      <details name="s"><summary>Backup</summary><p>Saves your game and settings to a small file, so you can bring them back or move to a new phone.</p><button class="btn" type="button" data-do="backup">Save a backup</button><label class="btn filel">Bring back a backup<input type="file" accept=".json,application/json"></label></details></form>`, 'Done'); allSafe();
    const f = $('#set'); f.onsubmit = e => e.preventDefault();
    f.onchange = async e => {
      const t = e.target; if (t.type === 'file') { try { const o = JSON.parse(await t.files[0].text()); if (o.app !== APP.id || !playable(o.game)) throw 0; S = clean({ ...o.game, room: null }); /* a backup never holds a room */ save(); dress(); draw(); close(); toast('Your backup is back.'); } catch { toast('That isn’t a Post 10 Bingo backup.'); } return; }
      S[t.name] = t.type === 'checkbox' ? t.checked : t.value; save(); dress(); draw();
    };
  },
  backup: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: APP.id, version: APP.version, game: { ...S, room: null } })], { type: 'application/json' })); a.download = 'post-10-bingo-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); toast('Backup saved to your downloads.'); },
  help: () => { help(TOPICS, `<button class="btn main" type="button" data-do="tour">Show me around</button>`); allSafe(); },
  tour: () => tour()
});

/* ---------- Bingo: a huzzah, the line flashes, and the line can be read back ---------- */
const FANFARE = [[523, .14], [659, .14], [784, .14], [1047, .5, 'sawtooth', .1]];
function made(was) { // true when this move finished a line
  const old = new Set(was.map(String)), now = lines().filter(l => !old.has(String(l))); if (!now.length) return false;
  win = { lines: now.length, squares: [...new Set(now.flat())] }; S.wins++; save(); return true;
}
function bingo() {
  claim(); close(); page = 'card'; draw('h1'); tone(FANFARE, S.huzzah); if (S.huzzah) speak('Huzzah! Bingo!'); say('Huzzah! Bingo!'); navigator.vibrate?.([80, 60, 80, 60, 200]);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const p = document.createElement('div'); p.className = 'party'; p.setAttribute('aria-hidden', 'true'); $('main').append(p); setTimeout(() => p.remove(), 3500);
  for (let i = 0; i < 36; i++) { const d = document.createElement('i'); d.style.left = Math.random() * 100 + '%'; d.style.animationDelay = Math.random() * .7 + 's'; d.className = 'c' + i % 4; p.append(d); }
}
// One piece of speech, only in a voice stored on this phone, as in the shared kit. Some other voices send the words over the internet.
function piece(text, rate, then, failed) {
  const all = speech.getVoices().filter(v => v.localService && /^en/i.test(v.lang)), v = all.find(x => x.default) || all.find(x => /^en.US/i.test(x.lang)) || all[0]; if (!v) { setTimeout(failed); return; }
  const u = piece.last = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = rate; u.onend = then; u.onerror = failed; speech.speak(u);
}
/* ---------- Saying a called word: "Next word", the word, its letters, then the word again slowly. No new word until it's done ---------- */
function sayWord(w, won) {
  const parts = [['Next word.', .95], [w, .9], ...w.split(/[ -]/).map(x => [[...x.toUpperCase()].join(', ') + '.', .8]), [w, .6]], t = talk = { won, timer: 0 }; let k = 0;
  const next = () => {
    if (talk !== t) return; clearTimeout(t.timer); const p = parts[k++]; if (!p) return endTalk(true);
    t.timer = setTimeout(() => { if (talk === t) { speech.cancel(); endTalk(true); } }, 9000 + p[0].length * 400); // never leaves the button stuck if the voice fails
    piece(p[0], p[1], () => { if (talk === t) { clearTimeout(t.timer); t.timer = setTimeout(next, 350); } }, () => { if (talk === t) endTalk(true); });
  }; next();
}
function endTalk(party) { // a bingo waits until the word has been said
  const t = talk; if (!t) return; talk = null; clearTimeout(t.timer); const b = $('#app [data-do=call]'); if (b) { const had = b === document.activeElement; b.outerHTML = callBtn(); if (had) $('#app [data-do=call]').focus({ preventScroll: true }); }
  if (t.won?.squares.every(i => S.marks[i])) { win = t.won; if (party) bingo(); else draw(); }
}
// The caller's phone knows what was called, so it checks each word. A player's phone reads them out for the caller to check.
function readback() {
  const squares = win?.squares || [...new Set(lines().flat())].sort((a, b) => a - b), list = squares.filter(i => i !== 12).map(i => S.card[i]), mine = calling() || joined(), missing = list.filter(w => !known().includes(w));
  const note = !mine ? 'Caller: check that each word is crossed off your list.' : missing.length ? `Not called yet: ${missing.join(', ')}. Unmark ${missing.length > 1 ? 'those squares' : 'that square'} and keep playing.` : 'Every word was called. It’s a bingo!';
  open('Read back', `<ul class="back">${list.map(w => { const n = known().indexOf(w) + 1; return `<li><b>${esc(w)}</b>${mine ? `<span class="${n ? 'yes' : 'no'}">${n ? `Called, number ${n}` : 'Not called'}</span>` : ''}</li>`; }).join('')}</ul><p id="verdict">${esc(note)}</p>${speech ? '<button class="btn main needs-voice" type="button" data-do="readback">Read again</button>' : ''}`); allSafe();
  if (!canTalk()) return; const run = quiets, items = [...document.querySelectorAll('.back li')]; let k = 0;
  const next = () => {
    if (run !== quiets) return; items[k - 1]?.classList.remove('now-reading'); if (k > items.length) return; const li = items[k], text = li ? list[k] + (mine && missing.includes(list[k]) ? ', not called' : '') : mine ? note : 'Those are the words.'; k++;
    li?.classList.add('now-reading'); li?.scrollIntoView({ block: 'nearest' }); piece(text, 1, () => setTimeout(next, mine ? 250 : 900), () => { if (run === quiets) hush(); });
  }; next();
}

/* ---------- Listening: hears "Next word: culvert" and blinks that square ---------- */
const plain = t => ` ${t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `;
const ALIKE = { Acorns: ['acorn', 'a corn', 'a corns'], Beach: ['beech'], Brick: ['bricks'], 'Catch basin': ['catch basins', 'catch bason', 'catch base in'], Clog: ['clogs', 'clogged'], Culvert: ['culverts', 'colbert', 'calvert', 'covert', 'culvers'], Curb: ['kerb'], Current: ['currant'], Dam: ['damn', 'damned'], Debris: ['debre', 'the breeze', 'de brie'], Deer: ['dear'], Duck: ['ducks', 'duct'], Fish: ['fishes'], Grate: ['great'], 'Hard hat': ['hardhat'], Heron: ['herron', 'herring'], Ice: ['eyes'], Inlet: ['in let'], Leaves: ['leaf', 'leave'], Maine: ['main', 'mane'], Manhole: ['man hole'], Moss: ['mosque'], Mosquito: ['mosquitoes', 'mosquitos'], Muskrat: ['musk rat'], Neighbor: ['neighbour'], 'Parking lot': ['parking lots'], 'Pine needles': ['pine needle'], Pitchfork: ['pitch fork'], Pond: ['ponds', 'pawned'], Rake: ['rakes', 'break', 'brake'], Road: ['rode', 'rowed'], Rocks: ['rock'], Roots: ['root', 'routes', 'route'], Sinkhole: ['sink hole'], Spillway: ['spill way'], Sticks: ['stick', 'styx'], Tide: ['tied'], 'Time-lapse': ['timelapse'], Tire: ['tires', 'tyre'], Trees: ['tree'], Trestle: ['tressel', 'trestles', 'wrestle'], Umbrella: ['umbrellas'], Waders: ['waiters', 'wader', 'weighters'], Waterfall: ['water fall'], Whirlpool: ['world pool', 'whirl pool'], Wildlife: ['wild life'] };
const SAID = WORDS.flatMap(w => [plain(w), plain(w + 's'), plain([...w.replace(/[^a-z]/gi, '')].join(' ')), ...(ALIKE[w] || []).map(plain)].map((p, i) => [p, w, i])).sort((a, b) => b[0].length - a[0].length);
const CUE = / next (?:words?|ward|work|world|were|word is) /g;
function pick(tail) { // the bingo word that comes first; the longest wins a tie
  let best = null; for (const [p, w, i] of SAID) { const at = tail.indexOf(p); if (at >= 0 && (!best || at < best.at)) best = { w, at }; } return best?.w || '';
}
const ear = {
  Rec: self.SpeechRecognition || self.webkitSpeechRecognition, on: false, rec: null, armed: 0, last: '', lastAt: 0, quick: 0, timers: [], lock: null,
  get can() { return !!this.Rec; },
  // Everything a phone hears goes through here. Only a bingo word right after "next word" counts.
  take(texts) {
    for (const t of texts) {
      const p = plain(t), cues = [...p.matchAll(CUE)], cue = cues.at(-1), tail = cue ? p.slice(cue.index + cue[0].length - 1) : Date.now() < this.armed ? p : ''; if (!tail) continue;
      const w = pick(tail.split(' ').slice(0, 24).join(' ') + ' '); if (w) { this.armed = 0; return this.got(w); } if (cue) this.armed = Date.now() + 14000;
    }
  },
  got(w) { if (w === this.last && Date.now() - this.lastAt < 20000) return; this.last = w; this.lastAt = Date.now(); heard = w; blink(w); },
  start() { if (this.on || !this.can) return; this.on = true; this.quick = 0; this.last = ''; this.run(); this.awake(); this.timers = [setInterval(() => { if (speech?.speaking) this.rec?.abort(); }, 400)]; showNow(); say('Listening for called words.'); },
  stop(why) { if (!this.on) return; this.on = false; this.timers.forEach(clearInterval); const r = this.rec; this.rec = null; try { r?.abort(); } catch { /* already off */ } this.lock?.release().catch(() => {}); this.lock = null; const box = $('#snd [name=ear]'); if (box) box.checked = false; showNow(); if (why) toast(why); },
  async awake() { try { const l = await navigator.wakeLock?.request('screen'); if (this.on) this.lock = l; else l?.release(); } catch { /* the screen may dim */ } },
  run() {
    if (!this.on || this.rec || document.hidden) return; if (speech?.speaking) { setTimeout(() => this.run(), 500); return; }
    const r = this.rec = new this.Rec(), began = Date.now(); let settle = 0, dog = 0, wait = 250; const alive = () => { clearTimeout(dog); dog = setTimeout(() => { try { r.abort(); } catch { /* gone */ } if (this.rec === r) { this.rec = null; this.run(); } }, 45000); };
    r.lang = 'en-US'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3; alive();
    r.onresult = e => {
      if (this.rec !== r) return; alive(); this.quick = 0; clearTimeout(settle); const res = e.results[e.results.length - 1], texts = [...res].map(a => a.transcript);
      if (res.isFinal) this.take(texts); else settle = setTimeout(() => this.take(texts), 700); // don't wait for a slow final answer
    };
    r.onerror = e => { if (this.rec !== r) return; if (e.error === 'not-allowed' || e.error === 'service-not-allowed') this.stop('Listening is blocked. Allow the microphone for this app in your phone’s settings.'); else if (e.error === 'audio-capture') this.stop('No microphone was found.'); else if (e.error === 'network') wait = 4000; };
    r.onend = () => { clearTimeout(dog); if (this.rec !== r) return; this.rec = null; if (!speech?.speaking && Date.now() - began < 700 && ++this.quick > 5) { this.stop('Listening isn’t working here. If this is the installed app, try it in your browser.'); return; } setTimeout(() => this.run(), wait); };
    try { r.start(); } catch { this.rec = null; this.stop('This phone couldn’t start listening.'); }
  }
};
document.addEventListener('visibilitychange', () => { if (!ear.on) return; if (document.hidden) { const r = ear.rec; ear.rec = null; try { r?.abort(); } catch { /* already off */ } } else { ear.run(); ear.awake(); } });
function earAsk() {
  open('Let this phone listen?', `<p>While the game is open, it uses your microphone to catch the words the caller’s phone says. Words on your card blink, and you tap to mark them. The caller’s megaphone has to be on.</p><p>Your phone turns the sound into words, and may send it to Google or Apple to do that. This game doesn’t record or keep it.</p><p class="soft">This is new, so it can miss a word. It stops when you close the game.</p>${btn('earyes', 'Start listening', true)}`, 'Not now'); allSafe();
  whenClosed(() => draw('[data-do=audio]'));
}
const showNow = () => { const n = $('.now'); if (n) n.innerHTML = nowBox(); const b = $('.top [data-do=ear]'); if (b) { const had = b === document.activeElement; b.outerHTML = roleBtn(); if (had) $('.top [data-do=ear]').focus({ preventScroll: true }); } };
function blink(w) { showNow(); document.querySelectorAll('.look,.blink').forEach(x => x.classList.remove('look', 'blink')); const i = S.card.indexOf(w), q = i >= 0 && $(`[data-i="${i}"]`); if (!q) return; void q.offsetWidth; q.classList.add('blink'); if (!S.marks[i]) q.classList.add('look'); }
// The kit calls this whenever speech stops, and gives the button that was reading
let quiets = 0; APP.hushed = b => { quiets++; endTalk(false); if (b?.closest('.top')) { const had = b === document.activeElement; $('.top').outerHTML = topBar(); if (had) $('[data-do=audio]').focus({ preventScroll: true }); } };

const TOPICS = [
  ['How to play', ['<b>New game</b> asks how you’re playing: as the caller, with someone else calling, or with a video. Then you pick the kind of bingo.', 'Watch a post 10 video and listen for the words on your card. When you hear or see one, tap its square.', 'Mark the squares the game asks for, and you have bingo. The middle square is free.', 'When you get a bingo, the squares flash. Tap <b>Read back the line</b> so the caller can check it. It’s also under More until you start a new game.', 'Tap a marked square again to unmark it.']],
  ['Kinds of bingo', ['The caller, or you if you’re playing alone, picks one when a game starts. The squares you need are highlighted on your card.', '<b>Any line</b>: five in a row, across, down or corner to corner.<br><b>Diagonal</b>: corner to corner, either way.<br><b>L shape</b>: down the left side and across the bottom.<br><b>Square</b>: all the way around the border.<br><b>Middle nine</b>: the nine squares in the middle.<br><b>Full board</b>: every square.']],
  ['Playing in a room', ['A room code connects the phones, so called words show up on everyone’s card. Everyone needs a signal, but you don’t have to be in the same place.', '<b>Caller:</b> tap New game, <b>I’m the caller</b>, pick the kind of bingo, then <b>Start with a room code</b>. Share the code, the QR code or the link.', '<b>Players:</b> tap New game, <b>Someone else is calling</b>, and type the code. Each called word blinks on your card a few seconds after it’s called. Tap it to mark it.', 'When someone gets a bingo, the game checks every word and tells the caller and the other players who won.', 'Tap the code at the top to see who’s playing or to leave. For another round, the caller taps New game, then <b>Another game</b>, and everyone gets a new card.', 'If it says No signal, keep playing. It catches up by itself.']],
  ['Playing with a caller', ['No video? One person can be the caller. Swipe left on your card, or tap <b>Caller</b>, then tap <b>Call next word</b>.', 'To have your phone say each word, tap the megaphone at the top. It says the word, spells it, then says it again slowly. You can call another when it finishes. <b>Undo</b> stops it early.', 'While you’re the caller, <b>Call next word</b> is on your card too, with the word just called at the top. <b>New game</b> moves to More.', 'Everyone else plays on their own phone with their own card. A room code connects them, but you can play without one.', 'If a called word is on the caller’s own card, it’s marked by itself. You can turn that off in Settings, under Calling.', 'Called the wrong thing? <b>Undo</b> puts the last word back and takes off its automatic mark.']],
  ['The word list', ['<b>All words</b> is in alphabetical order. Called words are crossed off, with a small number for when they were called.', '<b>In order</b> shows only the called words, first to last, so you can check a winning card.', 'If the caller gets a bingo, Read back says whether each word was called.', 'Search finds any word.']],
  ['Colors, text and contrast', ['Open <b>More</b>, then <b>Settings</b>. There are six themes, four text sizes and high contrast.', 'Choose System, Light or Dark there too. System matches your phone.', 'On the card, words are as large as the squares allow.']],
  ['Sound and reading aloud', ['The music note at the top has every sound choice: sound effects, the huzzah, saying called words, listening, and reading the screen aloud.', 'Beside it is a quick switch. The caller has a megaphone, for saying called words. Players have an ear, for listening. A line through it means it’s off, and both start off.', 'While your phone is reading, the button you tapped turns into a stop button. On the main screen, that’s the music note. On other screens, it’s the letter A with sound waves.', 'To change the voice or speed, use your phone’s text-to-speech settings.']],
  ['Listening for words', ['Playing in the same room without a code? Players can have their phones listen. Tap the ear at the top. The caller taps the megaphone on their phone, so there’s something to hear. When the caller’s phone says a word on your card, it blinks. Tap it to mark it.', 'It waits for “next word”, which the caller’s phone says before each word. If a person is calling, have them say it too.', 'Keep the game open and near the caller. It usually needs a signal, and some phones chime when listening starts.', 'It’s a beta, so it can miss a word. If it won’t start in the installed app, open the game in Chrome or Safari.']],
  ['The Back button', ['Your phone’s Back button closes what’s open, and goes from the caller back to your card.', 'From your card, press it twice to leave. Your game is saved.']],
  ['Feedback', ['Feedback is on every screen. Tap the speech bubble, or open <b>More</b>, then <b>Feedback and rating</b>.', 'It can say which screen, kind of bingo and settings you were using. You see it first, and can untick it.', 'You can add a picture of the screen. It goes only if you tick its box, and tapping it shows all of it first. Names and room codes are covered.']],
  Vote.topic('Open <b>More</b>, then <b>Vote on ideas</b>.'),
  ['Saving and privacy', ['Your card and settings stay on this phone. There are no accounts, ads or tracking.', 'If you play in a room, your name, your card and the called words go to the app’s private storage so the phones can share the game. The other players see your name. That copy is cleared after about a day.', 'The app’s owner keeps a history of room games: the date, the kind of game, how long it took, the players’ names, who called and who won. Use a nickname if you like. Games without a code aren’t recorded.', 'Listening is off until you turn it on, and stops when you close the game. Your phone may send the sound to Google or Apple to turn it into words. This game doesn’t record or keep it.', 'If you send feedback, it includes your stars, your comment, the app’s version and a random number that stays the same for this app on this phone. It also says which screen, kind of bingo and settings you were using, unless you untick that. You can add a picture of the screen. It goes only if you tick its box, and names and room codes are covered. Your name and email aren’t included.', Vote.privacy, 'Clearing your browser’s data erases your game. Save a backup in Settings if you want to keep it.']],
  ['Installing and updates', ['Open <b>More</b>, then <b>Put it on your phone</b>. It then works without a signal.', 'When there’s an update, a message says which version you have, which one is ready and the main change. It installs when you tap <b>Update now</b>.']]
];
const STEPS = [['Listen for the words', 'Put on a post 10 video. When you hear or see a word on your card, tap its square.'], ['Six kinds of bingo', 'Any line, diagonal, L shape, square, middle nine or full board. The squares you need are highlighted, and the middle one is free.'], ['Or be the caller', 'Swipe left on your card to reach the caller. Called words are crossed off. Tap the megaphone at the top to have your phone say them.'], ['Play together', 'The caller can start a room and share a code. Join with it, and called words blink on your card.'], ['Make it yours', 'More has themes and text sizes. The question mark at the top has help any time.']];
// A small picture for each step, drawn from the game's own parts.
const PICS = [
  () => `<span class="sq">Bridge</span><span class="sq on">Camera</span><span class="sq">Duck</span>`,
  () => Object.keys(TYPES).map(mini).join(''),
  () => `${icon('horn')}<span class="sq on">Camera</span>`,
  () => `${icon('person')}${icon('person')}${icon('person')}`,
  () => `${icon('more')}${icon('help')}`
];
// The shared kit shows the steps: Back, "2 of 5" and Next, with read aloud, Feedback and an X at the top.
// However it closes, it counts as seen. The first time, a room's link or the question about a name comes next.
function tour() {
  Kit.walk('How to play', STEPS.map(([head, text], i) => ({ head, html: `<div class="walkpic" aria-hidden="true">${PICS[i]()}</div><p>${text}</p>` })), { words: 'own', then: () => { if (!S.toured) { S.toured = true; save(); if (!fromLink()) nameSheet(ACTIONS.newgame); return; } $('h1')?.focus({ preventScroll: true }); } });
}

/* ---------- Swipe between the two screens ---------- */
let t0 = null;
app.addEventListener('touchstart', e => { t0 = e.touches.length === 1 && !e.target.closest('input') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
app.addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * .6) return; const to = dx < 0 ? 'caller' : 'card'; if (to !== page) { page = to; draw('h1'); } }, { passive: true });

/* ---------- The phone's Back button. The card is the first screen, and the caller is one step further ---------- */
function depth() { return page === 'caller' ? 2 : 1; }
function goBack() { if (page !== 'caller') return false; page = 'card'; draw('h1'); return true; }

/* ---------- What Feedback can say about the game. Never a name, a room's code, or how a room's game is going ---------- */
const SHEETS = ['More', 'New game', 'Settings', 'Help', 'What’s new', 'Share this app', 'About this app', 'Vote on ideas', 'Put it on your phone', 'Sound and listening', 'What kind of bingo?', 'What’s your name?', 'Join a room', 'Read back', 'Let this phone listen?', 'Clear your marks?', 'Close the room?', 'Leave the room?'];
function screenName() { // some titles are a code or a name, so only these are named
  const t = document.querySelector('#ksheet[open] #sheet-title')?.textContent, at = STEPS.findIndex(x => x[0] === document.querySelector('#ksheet[open][data-walk] .step h3')?.textContent);
  return at >= 0 ? `Walkthrough, step ${at + 1} of ${STEPS.length}` : !t ? page === 'caller' ? (joined() ? 'Called words' : 'Caller') : win ? 'Bingo' : 'Your card' : SHEETS.includes(t) ? t : 'Playing in a room';
}
APP.context = () => {
  const on = (k, t) => `${t} ${S[k] ? 'on' : 'off'}`, how = S.room ? `in a room, as ${S.room.key ? 'the caller' : 'a player'}` : { caller: 'as the caller', player: 'with someone calling', video: 'with a video' }[S.role] || 'not chosen yet';
  return `Screen: ${screenName()}. Kind of bingo: ${TYPES[S.type].name}, ${how}${S.room ? '' : `. ${S.marks.filter(Boolean).length - 1} of 24 marked, ${S.called.length} called`}. Theme: ${THEMES[S.look]}, ${MODES[S.mode]}, text ${TEXTS[S.text]}${S.contrast ? ', high contrast' : ''}. ${on('sound', 'Sound effects')}, ${on('huzzah', 'huzzah')}, ${on('voice', 'spoken words')}, listening ${ear.on ? 'on' : 'off'}, ${on('autoMark', 'marking for the caller')}.`;
};

takeLink(); Back.start({ back: goBack, depth });
dress(); draw(); save(); Kit.startUpdates(); try { navigator.storage?.persist?.(); } catch { /* fine */ }
if (S.room) soon(50);
hello();
