// Post 10 Bingo. Two screens: your card, and the caller's word list.
APP.invite = 'Try Post 10 Bingo, a game for watching drains get unclogged.';
APP.thanks = 'With thanks to post 10, whose YouTube videos inspired this game. It’s fan-made, and post 10 isn’t connected with it.';
const THEMES = { classic: 'Classic', pond: 'Pond', autumn: 'Autumn', storm: 'Storm', snow: 'Snow', fantastic: 'Fantastic' };
const FREE = 'FREE SPACE', app = $('#app');
const LINES = [0, 1, 2, 3, 4].flatMap(n => [[0, 1, 2, 3, 4].map(x => n * 5 + x), [0, 1, 2, 3, 4].map(r => r * 5 + n)]).concat([[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const blank = () => Array.from({ length: 25 }, (_, i) => i === 12);
const newCard = () => { const c = shuffle(WORDS).slice(0, 24); c.splice(12, 0, FREE); return c; };
const FRESH = () => ({ card: newCard(), marks: blank(), called: [], wins: 0, games: 0, view: 'all', look: 'classic', mode: 'auto', text: 'normal', contrast: false, sound: false, sayWords: false, autoMark: true, auto: [], toured: false });
let S = load(), page = 'card', find = '';

function clean(o) { // keeps only what this version understands
  const d = FRESH(), ok = o && Array.isArray(o.card) && o.card.length === 25 && Array.isArray(o.marks) && o.marks.length === 25; if (!ok) return o && typeof o === 'object' ? { ...d, ...looks(o, d) } : d;
  const card = o.card.map(String), marks = o.marks.map(Boolean), spare = shuffle(WORDS.filter(w => !card.includes(w))), used = new Set();
  card.forEach((w, i) => { if (i !== 12 && (!WORDS.includes(w) || used.has(w))) { card[i] = spare.pop(); marks[i] = false; } used.add(card[i]); }); card[12] = FREE; marks[12] = true;
  return { ...d, ...looks(o, d), card, marks, called: [...new Set(Array.isArray(o.called) ? o.called : [])].filter(w => WORDS.includes(w)), auto: (Array.isArray(o.auto) ? o.auto : []).filter(w => card.includes(w)), wins: +o.wins || 0, games: +o.games || 0, toured: !!o.toured };
}
function looks(o, d) { return { look: THEMES[o.look] ? o.look : d.look, mode: MODES[o.mode] ? o.mode : d.mode, text: TEXTS[o.text] ? o.text : d.text, contrast: !!o.contrast, sound: !!o.sound, sayWords: !!o.sayWords, autoMark: o.autoMark !== false, view: o.view === 'order' ? 'order' : 'all' }; }
function load() {
  const o = store.get('game'); if (o) return clean(o);
  try { const p = JSON.parse(localStorage.getItem('p10')); if (p?.cells?.length === 25) return clean({ card: p.cells.map(c => c[0]), marks: p.cells.map(c => c[1]), called: p.called }); } catch { /* no older game */ }
  return FRESH();
}
const save = () => store.set('game', S);
const lines = () => LINES.filter(l => l.every(i => S.marks[i])), dress = () => { const r = document.documentElement.dataset; r.look = S.look; r.mode = S.mode; r.text = S.text; r.contrast = S.contrast ? 'high' : ''; };

/* ---------- Sounds, made on the phone ---------- */
let ac = null; function tone(list) { if (!S.sound) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); let t = ac.currentTime + .02; for (const [f, d, type = 'triangle', v = .16] of list) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .72; } } catch { /* no sound here */ } }

/* ---------- Drawing ---------- */
const topBar = () => `<header class="top"><b>Post 10 Bingo</b><span><button class="round" type="button" data-do="sound" aria-pressed="${S.sound}" aria-label="Sound">${icon('note', !S.sound)}</button><button class="round" type="button" data-do="feedback" aria-label="Feedback">${icon('talk')}</button><button class="round" type="button" data-do="help" aria-label="Help">${icon('help')}</button></span></header>`;
const TAB = { card: 'M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16', caller: 'M4 10v4h3l8 5V5L7 10zM18.500 9a4 4 0 0 1 0 6' };
const nav = () => `<nav aria-label="Main menu">${[['card', 'Card'], ['caller', 'Caller']].map(([k, t]) => `<button type="button" data-do="go" data-to="${k}" ${page === k ? 'aria-current="page"' : ''}><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${TAB[k]}"/></svg>${t}</button>`).join('')}<button type="button" data-do="more" aria-haspopup="dialog">${icon('more')}More</button></nav>`;
const readBtn = what => speech ? `<button class="round" type="button" data-do="read" aria-label="Read ${what} aloud">${icon('speak')}</button>` : '';
function tally() { const n = S.marks.filter(Boolean).length - 1, l = lines().length; return l ? `${l} ${l === 1 ? 'line' : 'lines'}. ${n} of 24 marked` : `${n} of 24 marked`; }
function draw(focus) {
  hush(); const last = S.called.at(-1), won = new Set(lines().flat());
  app.innerHTML = topBar() + (page === 'card' ? `<main class="card"><div class="head"><h1 tabindex="-1">Your card</h1><p id="status">${tally()}</p>${readBtn('your card')}</div>
    <div class="board" role="group" aria-label="Bingo card, 5 rows of 5">${S.card.map((w, i) => i === 12 ? `<div class="sq free${won.has(i) ? ' won' : ''}" data-read="Free space"><span>FREE</span></div>` : `<button type="button" class="sq${won.has(i) ? ' won' : ''}" data-do="mark" data-i="${i}" aria-pressed="${S.marks[i]}" data-read="${esc(w)}${S.marks[i] ? ', marked' : ''}"><span>${esc(w)}</span></button>`).join('')}</div>
    <div class="acts"><button class="btn main" type="button" data-do="newgame">New game</button><button class="btn" type="button" data-do="clear">Clear marks</button></div></main>`
    : `<main class="caller"><div class="head"><h1 tabindex="-1">Caller</h1><p>${S.called.length} of ${WORDS.length} called</p>${readBtn('the caller screen')}</div>
    <div class="last"><p class="small">Last called</p><p class="big" aria-live="polite">${last ? esc(last) : 'Nothing yet'}</p><p class="small">${!last ? 'Tap the button to start' : !S.card.includes(last) ? 'Not on your card' : S.marks[S.card.indexOf(last)] ? 'On your card, and marked' : 'On your card'}</p></div>
    <div class="acts"><button class="btn main" type="button" data-do="call" ${S.called.length === WORDS.length ? 'disabled' : ''}>${S.called.length === WORDS.length ? 'All words called' : 'Call next word'}</button><button class="btn" type="button" data-do="undo" ${last ? '' : 'disabled'}>Undo</button></div>
    <div class="tools"><div class="seg" role="group" aria-label="Show words">${[['all', 'All words'], ['order', 'In order']].map(([v, t]) => `<button type="button" data-do="view" data-v="${v}" aria-pressed="${S.view === v}">${t}</button>`).join('')}</div><label><span class="sr">Search words</span><input id="find" type="search" placeholder="Search" value="${esc(find)}" autocomplete="off"></label></div>
    <div class="list" tabindex="0" role="region" aria-label="${S.view === 'all' ? 'All words' : 'Words in the order they were called'}">${wordList()}</div></main>`) + nav();
  if (page === 'card') fit(); else $('#find').oninput = e => { find = e.target.value; $('.list').innerHTML = wordList(); };
  if (focus) $(focus)?.focus({ preventScroll: true });
}
function wordList() {
  const q = find.trim().toLowerCase(), hit = w => !q || w.toLowerCase().includes(q), at = new Map(S.called.map((w, i) => [w, i + 1]));
  if (S.view === 'order') { const l = S.called.map((w, i) => [w, i + 1]).filter(x => hit(x[0])); return l.length ? `<ol class="order">${l.map(([w, n]) => `<li value="${n}">${esc(w)}</li>`).join('')}</ol>` : `<p class="soft">${q ? 'None of the called words match.' : 'Words show here in the order you call them.'}</p>`; }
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
    const i = +b.dataset.i, before = lines().length; S.marks[i] = !S.marks[i]; S.auto = S.auto.filter(w => w !== S.card[i]); const now = lines().length, gained = now > before; if (gained) S.wins++; save(); navigator.vibrate?.(12);
    draw(`[data-i="${i}"]`); if (gained) bingo(now); else { tone(S.marks[i] ? [[520, .12]] : [[330, .12]]); }
  },
  clear: () => ask('Clear your marks?', 'Your card keeps the same words.', 'Clear marks', () => { S.marks = blank(); S.auto = []; save(); draw('h1'); }),
  newgame: () => ask('Start a new game?', 'You get a new card, and the caller’s list starts over.', 'New game', () => { S.card = newCard(); S.marks = blank(); S.auto = []; S.called = []; S.games++; save(); page = 'card'; draw('h1'); say('New card ready'); }),
  yes: () => { const f = asked; onClose = null; close(); f?.(); },
  call: () => { const left = WORDS.filter(w => !S.called.includes(w)); if (!left.length) return; const w = left[Math.floor(Math.random() * left.length)]; S.called.push(w); const i = S.card.indexOf(w), before = lines().length, hit = S.autoMark && i >= 0 && !S.marks[i]; if (hit) { S.marks[i] = true; S.auto.push(w); } const gained = lines().length > before; if (gained) S.wins++; save(); tone([[660, .12], [880, .16]]); draw('[data-do=call]'); if (gained) bingo(lines().length); if (S.sayWords) speak(gained ? w + '. Bingo!' : w); $(`.order li:last-child`)?.scrollIntoView({ block: 'nearest' }); },
  undo: () => { const w = S.called.pop(), i = S.card.indexOf(w); if (S.auto.includes(w)) { S.auto = S.auto.filter(x => x !== w); if (i >= 0) S.marks[i] = false; } save(); draw(S.called.length ? '[data-do=undo]' : '[data-do=call]'); toast(`${w} is back in the list.`); },
  view: b => { S.view = b.dataset.v; save(); draw(`[data-v=${S.view}]`); },
  sound: () => { S.sound = !S.sound; save(); draw('[data-do=sound]'); tone([[523, .1], [784, .16]]); toast(S.sound ? 'Sound is on.' : 'Sound is off.'); },
  brag: () => shareText('BINGO! I got a line in Post 10 Bingo.'),
  more: () => open('More', `<div class="menu">${row('gear', 'Settings', 'settings', THEMES[S.look])}${row('share', 'Share this app', 'share')}${row('talk', 'Feedback and rating', 'feedback')}${row('phone', 'Put it on your phone', 'install')}${row('news', 'What’s new', 'news', APP.version)}${row('star', 'Credits', 'credits')}</div>`),
  settings: () => {
    open('Settings', `<form id="set"><details name="s" open><summary>Colors</summary><div class="looks">${Object.entries(THEMES).map(([k, t]) => `<label class="sw-${k}"><input type="radio" name="look" value="${k}" ${k === S.look ? 'checked' : ''}><i aria-hidden="true"></i><span>${t}</span></label>`).join('')}</div>${seg('mode', MODES, S.mode)}</details>
      <details name="s"><summary>Text</summary>${seg('text', TEXTS, S.text)}<label class="check"><input type="checkbox" name="contrast" ${S.contrast ? 'checked' : ''}>High contrast</label></details>
      <details name="s"><summary>Sound</summary><label class="check"><input type="checkbox" name="sound" ${S.sound ? 'checked' : ''}>Play sounds</label>${speech ? `<label class="check"><input type="checkbox" name="sayWords" ${S.sayWords ? 'checked' : ''}>Say each word as it’s called</label><p class="soft small">Uses your phone’s own voice and speed.</p>` : ''}</details>
      <details name="s"><summary>Calling</summary><label class="check"><input type="checkbox" name="autoMark" ${S.autoMark ? 'checked' : ''}>Mark my card when I call a word</label><p class="soft small">For the caller’s own card. Other players mark theirs on their own phones.</p></details>
      <details name="s"><summary>Backup</summary><p>Saves your game and settings to a small file, so you can bring them back or move to a new phone.</p><button class="btn" type="button" data-do="backup">Save a backup</button><label class="btn file">Bring back a backup<input type="file" accept=".json,application/json"></label></details></form>`, 'Done');
    const f = $('#set'); f.onsubmit = e => e.preventDefault();
    f.onchange = async e => {
      const t = e.target; if (t.type === 'file') { try { const o = JSON.parse(await t.files[0].text()); if (o.app !== APP.id) throw 0; S = clean(o.game); save(); dress(); draw(); close(); toast('Your backup is back.'); } catch { toast('That isn’t a Post 10 Bingo backup.'); } return; }
      S[t.name] = t.type === 'checkbox' ? t.checked : t.value; save(); dress(); draw(); if (t.name === 'sayWords' && t.checked) speak('Culvert');
    };
  },
  backup: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: APP.id, version: APP.version, game: S })], { type: 'application/json' })); a.download = 'post-10-bingo-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); toast('Backup saved to your downloads.'); },
  help: () => help(TOPICS, `<button class="btn main" type="button" data-do="tour">Show me the walkthrough</button>`),
  tour: () => tour(0), tourgo: b => tour(+b.dataset.n)
});
let asked = null; function ask(title, text, yes, fn) { asked = fn; open(title, `<p>${text}</p><button class="btn main" type="button" data-do="yes">${yes}</button>`, 'Cancel'); }
function bingo(n) {
  tone([[523, .14], [659, .14], [784, .14], [1047, .5, 'sawtooth', .1]]); say('Bingo!');
  open('BINGO!', `<div class="party" aria-hidden="true"></div><p class="center">${n === 1 ? 'You got a line.' : `That’s ${n} lines.`} ${S.wins > 1 ? `You’ve made ${S.wins} in all.` : ''}</p><button class="btn main" type="button" data-do="newgame">New game</button><button class="btn" type="button" data-do="brag">Share my bingo</button>`, 'Keep playing');
  const p = $('.party'); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (let i = 0; i < 36; i++) { const d = document.createElement('i'); d.style.left = Math.random() * 100 + '%'; d.style.animationDelay = Math.random() * .7 + 's'; d.className = 'c' + i % 4; p.append(d); }
}
const TOPICS = [
  ['How to play', ['Watch a post 10 video and listen for the words on your card. When you hear or see one, tap its square.', 'Mark five in a row, across, down or corner to corner, and you have bingo. The middle square is free.', 'Tap a marked square again to unmark it.']],
  ['Playing with a caller', ['No video? One person can be the caller. Swipe left on your card, or tap <b>Caller</b>, then tap <b>Call next word</b>.', 'Everyone else plays on their own phone. Each phone makes its own card.', 'If a called word is on the caller’s own card, it’s marked by itself. You can turn that off in Settings, under Calling.', 'Called the wrong thing? <b>Undo</b> puts the last word back and takes off its automatic mark.']],
  ['The word list', ['<b>All words</b> is in alphabetical order. Called words are crossed off, with a small number for when they were called.', '<b>In order</b> shows only the called words, first to last, so you can check a winning card.', 'Search finds any word.']],
  ['Colors, text and contrast', ['Open <b>More</b>, then <b>Settings</b>. There are six themes, light and dark, four text sizes and high contrast.', 'On the card, words are as large as the squares allow.']],
  ['Sound and reading aloud', ['The music note turns sounds on or off. They start off.', 'In Settings, under Sound, your phone can say each word it calls.', 'The speaker button reads a screen aloud in your phone’s own voice. Tap it again to stop. To change the voice or speed, use your phone’s text-to-speech settings.']],
  ['Saving and privacy', ['Your card and settings stay on this phone. There are no accounts, ads or tracking.', 'If you send feedback, it includes your stars, your comment and the app’s version, but not your name or email.', 'Clearing your browser’s data erases your game. Save a backup in Settings if you want to keep it.']],
  ['Installing and updates', ['Open <b>More</b>, then <b>Put it on your phone</b>. It then works without a signal.', 'When there’s an update, a message says which version you have, which one is ready and the main change. It installs when you tap <b>Update now</b>.']]
];
const STEPS = [['Listen for the words', 'Put on a post 10 video. When you hear or see a word on your card, tap its square.'], ['Five in a row wins', 'Across, down or corner to corner. The middle square is free.'], ['Or be the caller', 'Swipe left on your card to reach the caller. Called words are crossed off, and you can see them in order.'], ['Make it yours', 'More has themes, text sizes and sounds. The question mark at the top has help any time.']];
function tour(n) {
  if (n >= STEPS.length) { close(); return; }
  open(STEPS[n][0], `<p class="soft small">${n + 1} of ${STEPS.length}</p><p>${STEPS[n][1]}</p><div class="row"><button class="btn main" type="button" data-do="tourgo" data-n="${n + 1}">${n === STEPS.length - 1 ? 'Play' : 'Next'}</button>${n ? `<button class="btn" type="button" data-do="tourgo" data-n="${n - 1}">Back</button>` : ''}</div>`, n === STEPS.length - 1 ? 'Close' : 'Skip');
  onClose = () => { if (!S.toured) { S.toured = true; save(); } $('h1')?.focus({ preventScroll: true }); };
}

/* ---------- Swipe between the two screens ---------- */
let t0 = null;
app.addEventListener('touchstart', e => { t0 = e.touches.length === 1 && !e.target.closest('input') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
app.addEventListener('touchend', e => { if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * .6) return; const to = dx < 0 ? 'caller' : 'card'; if (to !== page) { page = to; draw('h1'); } }, { passive: true });

dress(); draw(); save(); startUpdates(); try { navigator.storage?.persist?.(); } catch { /* fine */ }
if (!S.toured) tour(0);
