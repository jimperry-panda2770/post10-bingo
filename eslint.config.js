'use strict';
// Finds mistakes in the code. Run with: npm run lint. The rules are listed here, so no extra packages are needed.
const names = list => Object.fromEntries(list.split(/\s+/).map(name => [name, 'readonly']));

const browser = names('self window document navigator location localStorage indexedDB caches crypto fetch console matchMedia getComputedStyle addEventListener setTimeout clearTimeout setInterval clearInterval requestAnimationFrame structuredClone URL Blob FormData Event MessageChannel AbortSignal Request Response SpeechSynthesisUtterance Image Audio Storage DOMException MutationObserver NodeFilter innerWidth innerHeight history HTMLDialogElement CanvasRenderingContext2D Path2D dispatchEvent File FileReader TextEncoder TextDecoder');
const node = names('require module process __dirname console setTimeout clearTimeout setInterval clearInterval Buffer URL structuredClone fetch AbortSignal');

const rules = {
  'no-undef': 'error', 'no-unused-vars': ['error', { args: 'after-used', caughtErrors: 'all' }], 'no-redeclare': 'error', 'no-dupe-keys': 'error', 'no-dupe-args': 'error', 'no-dupe-else-if': 'error', 'no-duplicate-case': 'error',
  'no-unreachable': 'error', 'no-const-assign': 'error', 'no-func-assign': 'error', 'no-import-assign': 'error', 'no-self-assign': 'error', 'no-self-compare': 'error', 'no-cond-assign': 'error', 'no-constant-condition': 'error',
  'no-empty': 'error', 'no-fallthrough': 'error', 'no-sparse-arrays': 'error', 'no-unsafe-finally': 'error', 'no-unsafe-negation': 'error', 'no-unsafe-optional-chaining': 'error', 'no-invalid-regexp': 'error', 'no-prototype-builtins': 'error',
  'use-isnan': 'error', 'valid-typeof': 'error', 'getter-return': 'error', 'no-setter-return': 'error', 'no-loss-of-precision': 'error', 'no-async-promise-executor': 'error', 'no-promise-executor-return': 'off', 'no-shadow-restricted-names': 'error',
  eqeqeq: ['error', 'always', { null: 'ignore' }], 'no-var': 'error', 'prefer-const': ['error', { destructuring: 'all' }], strict: ['error', 'global'],
  // Safety: never run text as code, and never clear storage that our other apps share.
  'no-eval': 'error', 'no-implied-eval': 'error', 'no-new-func': 'error', 'no-script-url': 'error', 'no-debugger': 'error',
  'no-restricted-properties': ['error',
    { object: 'document', property: 'write', message: 'Build page parts with textContent instead.' },
    { object: 'localStorage', property: 'clear', message: 'All our apps share this storage. Remove only this app’s own keys.' },
    { object: 'indexedDB', property: 'deleteDatabase', message: 'This would erase people’s information.' }],
  'no-restricted-globals': ['error', { name: 'alert', message: 'Use Kit.open or Kit.toast.' }, { name: 'confirm', message: 'Use Kit.ask.' }, { name: 'prompt', message: 'Use a form in Kit.open.' }]
};

module.exports = [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'blob-report/', 'qrcode.js'] },
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  { files: ['*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'script', globals: { ...browser, ...names('APP Kit') } }, rules: { ...rules, 'no-console': 'error' } },
  // The shared files are written as "const Working = …", so the app can use the name.
  { files: ['*.js'], ignores: ['working.js'], languageOptions: { globals: names('Working') } },
  { files: ['*.js'], ignores: ['saves.js', 'back.js', 'vote.js', 'snapshot.js'], languageOptions: { globals: names('Saves Back Vote Snapshot') } },
  { files: ['working.js', 'saves.js', 'back.js', 'vote.js', 'snapshot.js'], rules: { 'no-unused-vars': ['error', { varsIgnorePattern: '^(Working|Saves|Back|Vote|Snapshot)$' }] } },
  { files: ['version.js', 'sw.js'], rules: { strict: 'off' } },
  { files: ['sw.js'], languageOptions: { globals: names('importScripts') } },
  { files: ['eslint.config.js', 'playwright.config.js', 'scripts/**/*.js', 'tests/**/*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'commonjs', globals: node }, rules },
  { files: ['eslint.config.js', 'playwright.config.js', 'scripts/**/*.js'], rules: { 'no-console': 'off' } },
  // Browser tests hand some code to the page, so they use page names too.
  { files: ['tests/browser/**/*.js'], languageOptions: { globals: { ...browser, ...names('APP Kit Working Saves Back Vote Snapshot Touch TouchEvent') } } },
  // The game's own files were written in a tighter style before these checks, and share their names with each other. The rules that find
  // real mistakes and unsafe code still apply. Only style is relaxed, because tidying it would send everyone an update for nothing.
  { files: ['app.js', 'room.js'], languageOptions: { globals: names('FANFARE S has TYPES WORDS aims bingo blank btn callsChanged canTalk claim draw ear fromLink heard hello joined known lines made mini nameSheet newCard page popup qrcode save sayWord soon blink takeLink talk tally title tone tour win $ ACTIONS open close esc icon store sheet newId toast help hush speak speech say row seg TEXTS MODES shareText whenClosed allSafe ask AudioContext') } },
  { files: ['app.js', 'room.js', 'words.js'], rules: { 'no-empty': 'off', 'prefer-const': 'off', 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^[ni]$', ignoreRestSiblings: true }], strict: 'off', 'no-redeclare': ['error', { builtinGlobals: false }], 'no-self-assign': 'error' } },
  // app.js uses what these two make, so an unused name there isn't a mistake.
  { files: ['names.js', 'room.js'], rules: { 'no-unused-vars': 'off' } },
  // These tests use harmful addresses on purpose, to prove that they do nothing.
  { files: ['tests/browser/injection.spec.js'], rules: { 'no-script-url': 'off' } }
];
