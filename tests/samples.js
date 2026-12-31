'use strict';
// Made-up games for the tests. Never use a real person's. The day is Wednesday, January 6, 2027.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), ROOT = path.join(__dirname, '..');
const NOON = '2027-01-06T08:00:00', { version } = require('../scripts/project.js').readApp(ROOT);
const box = vm.createContext({}); box.self = box; vm.runInContext(fs.readFileSync(path.join(ROOT, 'words.js'), 'utf8'), box); const WORDS = [...box.WORDS];
// The first 24 words, with the free space in the middle. Square 0 is Abandoned and square 24 is Drain.
const CARD = [...WORDS.slice(0, 12), 'FREE SPACE', ...WORDS.slice(12, 24)], marks = (...on) => Array.from({ length: 25 }, (_, i) => i === 12 || on.includes(i));
// Exactly what version 1.8.0 keeps.
const data = (more = {}) => ({ card: [...CARD], marks: marks(0, 1), called: [], wins: 2, games: 5, view: 'all', look: 'pond', mode: 'light', text: 'normal', contrast: false, sound: false, voice: false, huzzah: true, earOk: false, autoMark: true, auto: [], role: 'video', type: 'line', name: 'Zoë', asked: true, room: null, toured: true, ...more });
const calling = (more = {}) => data({ role: 'caller', called: ['Wildlife', 'Abandoned'], auto: ['Abandoned'], marks: marks(0), ...more });
const ideas = () => ({ ok: true, ideas: { limit: 2, week: '2027-01-03', now: [{ id: 'a', idea: 'A louder chime', group: 'Sounds' }, { id: 'b', idea: 'A bigger clock', more: 'For reading across the room.', group: 'Screens' }, { id: 'c', idea: 'More pictures', group: 'Screens' }], planned: [{ id: 'd', idea: 'A weekly look back', version: '9.0.0' }], live: [{ id: 'e', idea: 'A plain comment choice', version: '1.2.0' }] } });

module.exports = { NOON, version, WORDS, CARD, marks, data, calling, ideas };
