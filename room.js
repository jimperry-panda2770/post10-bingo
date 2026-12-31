// Names, kinds of bingo, and room codes. A room passes the called words between phones, so nothing has to be heard.
/* ---------- Kinds of bingo ---------- */
const FIVE = [0, 1, 2, 3, 4], DIAG = [[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]], shape = f => [Array.from({ length: 25 }, (_, i) => i).filter(i => f(Math.floor(i / 5), i % 5))];
const TYPES = {
  line: { name: 'Any line', how: 'Five in a row, across, down or corner to corner.', all: [...FIVE.flatMap(n => [FIVE.map(x => n * 5 + x), FIVE.map(r => r * 5 + n)]), ...DIAG] },
  diagonal: { name: 'Diagonal', how: 'Corner to corner, either way.', all: DIAG },
  ell: { name: 'L shape', how: 'Down the left side and across the bottom.', all: shape((r, c) => c === 0 || r === 4) },
  square: { name: 'Square', how: 'All the way around the border.', all: shape((r, c) => r === 0 || r === 4 || c === 0 || c === 4) },
  middle: { name: 'Middle nine', how: 'The nine squares in the middle.', all: shape((r, c) => r > 0 && r < 4 && c > 0 && c < 4) },
  full: { name: 'Full board', how: 'Every square on the card.', all: shape(() => true) }
};
const aims = t => t === 'line' ? new Set() : new Set(TYPES[t].all.flat()); // the squares to highlight
const mini = t => { const on = t === 'line' ? new Set([10, 11, 12, 13, 14]) : t === 'diagonal' ? new Set(DIAG.flat()) : aims(t); return `<svg class="mini" viewBox="0 0 25 25" aria-hidden="true">${Array.from({ length: 25 }, (_, i) => `<rect x="${i % 5 * 5 + .4}" y="${Math.floor(i / 5) * 5 + .4}" width="4.200" height="4.200" rx=".8"${on.has(i) ? ' class="on"' : ''}/>`).join('')}</svg>`; };
const typePick = () => `<div class="looks kinds">${Object.entries(TYPES).map(([k, t]) => `<label><input type="radio" name="type" value="${k}" ${k === S.type ? 'checked' : ''}>${mini(k)}<span>${t.name}</span></label>`).join('')}</div><p id="how" class="center" aria-live="polite">${TYPES[S.type].how}</p>`;
const typeWatch = () => { $('.kinds', sheet).onchange = e => { S.type = e.target.value; $('#how').textContent = TYPES[S.type].how; }; }; // saved when the game starts

/* ---------- The room this phone is in ---------- */
const popup = () => !!document.querySelector('dialog[open]'); // a menu, Feedback or a message from the shared kit
const joined = () => !!S.room && !S.room.key, known = () => joined() ? S.room.called : S.called; // the words called so far, as far as this phone knows
const link = () => `${APP.url}#${S.room.code}`;
const myId = () => { let p = store.get('player'); if (!p) store.set('player', p = newId()); return p; }; // a random number, only for rooms
let checking = 0, asking = false, lost = 0, news = [], still = 0;
async function send(m) { // null means no answer
  try { const r = await fetch(APP.rooms, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ id: myId(), code: S.room?.code, round: S.room?.round, ...m }), signal: AbortSignal.timeout(20000) }); return await r.json(); } catch { return null; }
}
const SORRY = { noroom: 'There’s no room with that code. Check it with the caller.', full: 'That room is full.', toomany: 'Too many rooms were made today. Play without a code.', none: 'Couldn’t connect. Check your signal and try again.' };
const sorry = r => SORRY[r?.error] || SORRY.none;
const roomFrom = (r, key) => ({ code: r.code, key: key || '', round: r.round, rev: r.rev, seq: 0, dirty: false, called: r.called, caller: r.caller, players: r.players, seen: r.wins.length, claim: false, wins: r.wins });
function enter(r, key) { S.room = roomFrom(r, key); S.type = has(TYPES, r.type) ? r.type : 'line'; heard = ''; lost = 0; still = 0; news = []; save(); }
// Asks for news every few seconds, one question at a time. Slows down when nothing is happening or there's no signal.
function soon(ms) { clearTimeout(checking); if (S.room) checking = setTimeout(check, ms ?? (lost ? Math.min(20000, 3000 * lost) : still > 200 ? 15000 : S.room.key ? 4000 : 2500)); }
async function check() {
  const room = S.room; if (!room || asking || document.hidden) return; asking = true; let r, what = 'state', round = room.round;
  try {
    if (room.rejoin) { what = 'join'; r = await send({ act: 'join', name: S.name, card: S.card }); if (r && S.room === room) room.rejoin = false; } // the room needs to know the new card
    else if (room.key && room.dirty) { what = 'call'; room.dirty = false; room.seq++; save(); r = await send({ act: 'call', key: room.key, seq: room.seq, called: S.called }); if (!r && S.room === room) room.dirty = true; }
    else if (room.claim && !room.dirty) { what = 'bingo'; r = await send({ act: 'bingo' }); if (r && S.room === room) room.claim = false; }
    else r = await send({ act: 'state', rev: room.rev });
  } finally { asking = false; }
  if (S.room !== room || room.round !== round) return soon();
  const was = lost; lost = r ? 0 : lost + 1; if (!!was !== !!lost) chip(); if (r?.same) still++; else still = 0;
  if (r?.error === 'noroom' || (r?.ok && r.open === false)) { closed(); return; }
  if (r?.ok && !r.same) gotNews(r); else if (what === 'bingo' && r?.error === 'notyet') { win = null; draw(); toast('The caller took back one of those words.'); }
  save(); tell(); soon(room.dirty || room.claim ? 50 : undefined);
}
function closed() { S.room = null; news = []; save(); if (!sheet.open) draw(); else chip(); toast('The caller closed the room. You can finish your card.'); }
function gotNews(r) { // something changed in the room
  const room = S.room, before = room.called, was = lines(), crowd = room.players.length; Object.assign(room, { rev: r.rev, caller: r.caller, players: r.players, wins: r.wins });
  if (joined() && r.round !== room.round) { // the caller started another game
    enter(r); begin('player', `New game: ${TYPES[S.type].name}. You have a new card.`); S.room.rejoin = true; save(); soon(50); return;
  }
  for (const w of r.wins.slice(room.seen)) if (!w.you) news.push(w); room.seen = r.wins.length;
  if (joined()) {
    room.called = r.called; const w = r.called.at(-1) || '', more = r.called.length > before.length; heard = w;
    if (String(r.called) !== String(before)) {
      if (made(was)) { bingo(); return; } if (more) tone([[660, .12], [880, .16]]); if (page === 'caller') redraw(); else if (more) { if (S.voice && canTalk() && !talk && !popup()) sayWord(w); $('#status').textContent = tally(); blink(w); } else { win = null; draw(); }
    }
  }
  if (room.players.length !== crowd) { chip(); if (room.key && r.players.length > crowd) toast(`${r.players.slice(crowd).join(', ')} joined.`); } const l = $('#who'); if (l) l.innerHTML = who();
}
function redraw() { const at = document.activeElement?.id === 'find'; draw(at ? '#find' : ''); }
function tell() { // someone else got bingo
  if (!news.length || talk || popup()) return; const w = news.shift(); if (S.huzzah) { tone(FANFARE, true); speak(`Huzzah! ${w.name} got bingo!`); }
  if (!S.room.key) { toast(`Huzzah! ${w.name} got bingo!`); return; }
  open(`Huzzah! ${esc(w.name)} got bingo!`, `<p><b>${TYPES[S.type].name}</b> on word ${esc(w.n)}, in ${esc(w.mins)} ${w.mins === 1 ? 'minute' : 'minutes'}. Every word was called.</p><p class="wins">${w.words.map(esc).join(', ')}</p>${btn('another', 'Another game in this room', true)}`, 'Keep playing');
}
const claim = () => { if (S.room) { S.room.claim = true; save(); soon(50); } };
const callsChanged = () => { if (S.room?.key) { S.room.dirty = true; save(); soon(50); } };

/* ---------- Screens ---------- */
const title = () => S.room ? `<button class="chip" data-private type="button" data-do="room" aria-haspopup="dialog" aria-label="Room ${esc(S.room.code)}, ${S.room.players.length} playing${lost ? ', no signal' : ''}"><b>${esc(S.room.code)}</b><small>${lost ? 'No signal' : `${S.room.players.length} playing`}</small></button>` : '<b>Post 10 Bingo</b>';
const chip = () => { const c = $('.top > :first-child'); if (c) { const had = c === document.activeElement; c.outerHTML = title(); if (had) $('.top > :first-child').focus?.(); } };
const who = () => S.room.players.map(n => `<li>${esc(n)}${n === S.room.caller ? ' <span class="tag">Caller</span>' : ''}</li>`).join('');
function qr() { const q = qrcode(0, 'M'); q.addData(link()); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`; return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR code to join this room"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; }
function nameSheet(then, must) {
  open('What’s your name?', `<form id="nm"><label class="field">First name or nickname<input id="name" type="text" maxlength="20" autocomplete="given-name" autocapitalize="words" value="${esc(S.name)}"></label><p class="err" role="alert"></p><button class="btn main" type="submit">Save</button><p class="soft small">If you play in a room, the other players see it. The app’s owner also keeps a private history of room games: names, date, kind of game, how long it took and who won.</p></form>`, must ? 'Cancel' : 'Not now');
  const f = $('#nm'); let done = false; $('#name').focus();
  f.onsubmit = e => { e.preventDefault(); const n = $('#name').value.replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trim().replace(/^[-'.\s]+/, '').slice(0, 20); if (!n) { $('.err', f).textContent = 'Type a name first.'; return; } S.name = n; S.asked = true; save(); done = true; close(); };
  whenClosed(() => { S.asked = true; save(); if (done || !must) then?.(); });
}
const withName = then => S.name ? then() : nameSheet(then, true);
function begin(role, text) { // a fresh card, whatever the kind of game
  if (role !== 'player' || S.room) ear.stop(); if (talk) talk.won = null; S.role = role; S.card = newCard(); S.marks = blank(); S.auto = []; S.called = []; S.games++; win = null; heard = ''; save(); whenClosed(null); close(); page = 'card'; draw('h1'); say('New card ready'); if (text) toast(text);
}
function leave() { // the caller closes the room; a player just goes
  const r = S.room; if (!r) return; if (r.key) send({ act: 'end', key: r.key }); S.room = null; news = []; clearTimeout(checking); save();
}
const wait = () => Working.show('Connecting…');
function typeSheet(role, again) {
  open('What kind of bingo?', `${typePick()}${again ? btn('startagain', 'Start the next game', true) : role === 'caller' && APP.rooms ? btn('startroom', 'Start with a room code', true) + btn('startcaller', 'Start without a code') : btn(role === 'caller' ? 'startcaller' : role === 'player' ? 'startplayer' : 'startvideo', 'Start', true)}`, 'Cancel'); allSafe(); typeWatch();
}
function joinSheet(code = '') {
  open('Join a room', `<form id="jn"><label class="field">Room code<input id="code" type="text" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Like DUCK42" value="${esc(code && code)}"></label><p class="err" role="alert"></p><button class="btn main" type="submit">Join</button><p class="soft small">The caller has the code. You get a new card, and called words blink on it. Playing as <b>${esc(S.name)}</b>.</p></form>${btn('nocode', 'Play without a code')}`, 'Cancel');
  const f = $('#jn'); if (!code) $('#code').focus();
  f.onsubmit = async e => {
    e.preventDefault(); const c = $('#code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-Z]{3,8}\d\d$/.test(c)) { $('.err', f).textContent = 'A code is a word and two numbers, like DUCK42.'; return; }
    wait(); const card = newCard(), r = await send({ act: 'join', code: c, name: S.name, card }); if (!f.isConnected) { Working.off(); return; } if (!r?.ok) { Working.off(); $('.err', f).textContent = sorry(r); return; }
    if (S.room?.code !== r.code) leave(); enter(r); begin('player', `You’re in. The game is ${TYPES[S.type].name}.`); S.card = card; heard = r.called.at(-1) || ''; save(); draw('h1'); soon(); Working.done('You’re in the room.');
  };
}
Object.assign(ACTIONS, {
  name: () => nameSheet(() => { draw(); if (S.room) toast('Your new name shows from your next room.'); }),
  newgame: () => { open('New game', `${S.room?.key ? btn('another', `Another game in ${esc(S.room.code)}`, true) : ''}<p>${S.room ? `These ${S.room.key ? 'close' : 'leave'} room ${esc(S.room.code)} and give you a new card.` : 'You get a new card, and the last game’s marks and called words are cleared.'}</p><div class="menu" data-safe>${[['horn', 'I’m the caller', 'My phone picks the words', 'caller'], ['ear', 'Someone else is calling', APP.rooms ? 'Join with a room code, or play without one' : 'I’m joining with my own card', 'player'], ['play', 'With a post 10 video', 'No caller, I listen for the words', 'video']].map(([i, t, sub, r]) => `<button class="line" type="button" data-do="start" data-role="${r}">${icon(i)}<span>${t}<small>${sub}</small></span></button>`).join('')}</div>`, 'Cancel'); if (!S.room) allSafe(); },
  start: b => { const r = b.dataset.role; if (r === 'player' && APP.rooms) withName(() => joinSheet()); else typeSheet(r); },
  nocode: () => typeSheet('player'),
  another: () => typeSheet('caller', true),
  startcaller: () => { leave(); begin('caller', S.voice ? 'Tap Call next word to start.' : 'Tap the megaphone at the top to have words spoken.'); },
  startplayer: () => { leave(); begin('player', ear.on ? 'Listening for called words.' : 'Tap the ear at the top to have your phone listen.'); },
  startvideo: () => { leave(); begin('video', 'Put on a video and listen for your words.'); },
  startroom: () => { const type = S.type; withName(async () => {
    if (!$('[data-do=startroom]')) { S.type = type; typeSheet('caller'); } const b = $('[data-do=startroom]'); wait(); const card = newCard(), r = await send({ act: 'create', name: S.name, type: S.type, card }); if (!b.isConnected) { Working.off(); return; } if (!r?.ok) { Working.fail(sorry(r)); return; }
    leave(); enter(r, r.key); begin('caller'); S.card = card; save(); draw(); ACTIONS.room(); soon(); Working.done('Your room is ready.');
  }); },
  startagain: async b => { const room = S.room; if (!room) return; wait(); const card = newCard(), r = await send({ act: 'again', key: room.key, type: S.type, card }); if (!b.isConnected || S.room !== room) { Working.off(); return; } if (!r?.ok) { Working.fail(sorry(r)); return; } enter(r, room.key); begin('caller', 'Everyone in the room gets a new card.'); S.card = card; save(); draw('h1'); soon(); Working.done('The next game is ready.'); },
  room: () => { if (!S.room) return; const mine = !!S.room.key; open(esc(S.room.code), `<p>${TYPES[S.type].name}. ${mine ? 'Players tap <b>Someone else is calling</b> and type this code, or point their camera here.' : `${esc(S.room.caller)} is calling.`}</p>${mine ? qr() : ''}<ul id="who" class="who" aria-label="Playing">${who()}</ul><div class="row">${btn('invite', 'Send the link')}${btn('leaveroom', mine ? 'Close the room' : 'Leave the room')}</div>`, S.called.length || !mine ? 'Back to the game' : 'Start playing'); },
  invite: () => shareText(`Join my Post 10 Bingo room. The code is ${S.room.code}.`, link()),
  leaveroom: () => { const mine = S.room.key; ask(mine ? 'Close the room?' : 'Leave the room?', mine ? 'Called words stop reaching the other phones. Everyone keeps their card.' : 'You keep your card, but called words won’t reach this phone.', mine ? 'Close the room' : 'Leave', () => { leave(); draw('h1'); }); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.room) { still = 0; soon(50); } });
addEventListener('online', () => { if (S.room) soon(50); });
for (const box of [sheet, Kit.feed]) box.addEventListener('close', () => { if (S.room) setTimeout(tell, 400); });
// A room link opens the game with the code filled in.
// The code comes out of the address right away, before Back makes copies of it. Otherwise going back would open the link again.
let invited = '';
function takeLink() { const c = location.hash.slice(1).toUpperCase(); if (!/^[A-Z]{3,8}\d\d$/.test(c) || !APP.rooms) return; history.replaceState(history.state, '', location.pathname + location.search); if (S.room?.code !== c) invited = c; }
function fromLink() { takeLink(); const c = invited; invited = ''; if (!c) return false; withName(() => joinSheet(c)); return true; }
addEventListener('hashchange', fromLink);
function hello() { // on opening: the walkthrough once, then a name, then a game
  if (!S.toured) return tour(0); if (fromLink()) return; if (!S.name && !S.asked) nameSheet();
}
