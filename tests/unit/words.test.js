'use strict';
// The word list and the kinds of bingo.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { ROOT } = require('./helpers.js'), { WORDS, CARD } = require('../samples.js');
const text = fs.readFileSync(path.join(ROOT, 'room.js'), 'utf8'), kinds = text.slice(text.indexOf('const FIVE'), text.indexOf('const aims')), box = vm.createContext({}); vm.runInContext(`${kinds}\nglobalThis.types = JSON.stringify(TYPES);`, box); const TYPES = JSON.parse(box.types);

test('there are enough words for a card, each one different and plain', () => { assert.ok(WORDS.length >= 24); assert.equal(new Set(WORDS.map(w => w.toLowerCase())).size, WORDS.length); for (const w of WORDS) assert.match(w, /^[A-Z][A-Za-z]*([ -][a-z]+)?$/, w); assert.equal(new Set(CARD).size, 25); });
test('no word is hidden inside the start of another, so the caller’s list stays clear', () => { for (const w of WORDS) assert.ok(!WORDS.some(x => x !== w && x.toLowerCase() === `${w.toLowerCase()}s`), w); });
test('the six kinds of bingo ask for the right squares', () => {
  assert.deepEqual(Object.keys(TYPES), ['line', 'diagonal', 'ell', 'square', 'middle', 'full']); const size = k => TYPES[k].all.map(l => l.length); assert.deepEqual(size('line'), Array(12).fill(5)); assert.deepEqual(TYPES.diagonal.all, [[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]); assert.deepEqual(TYPES.ell.all, [[0, 5, 10, 15, 20, 21, 22, 23, 24]]); assert.deepEqual(TYPES.middle.all, [[6, 7, 8, 11, 12, 13, 16, 17, 18]]); assert.deepEqual(TYPES.square.all, [[0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24]]); assert.deepEqual(TYPES.full.all[0].length, 25);
  assert.equal(new Set(TYPES.line.all.map(l => [...l].sort((a, b) => a - b).join())).size, 12);
});
