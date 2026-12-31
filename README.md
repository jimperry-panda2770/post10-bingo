# Post 10 Bingo

Bingo for watching drains get unclogged. Listen for the words, mark your card, and get five in a row. One person can also be the caller, with a list that crosses off each word.

**Play:** https://jimperry-panda2770.github.io/post10-bingo/

It installs to the home screen and works offline. There are no accounts, ads or tracking. Room codes need a signal. They share players' names, cards and called words through a private script, which also keeps a history of room games for the app's owner. Games without a code are not recorded. The card and settings stay on the player's own device. Players can choose to have their phone listen for called words. That uses the browser's own speech recognition, which may send sound to Google or Apple. The game doesn't record or keep it.

## Changing the game

`main` is what people play, so nothing goes there directly. Each change gets its own branch and pull request, and merging publishes it. When a file people download changes, raise the version in `version.js` and `CHANGELOG.md`, or players won't get it. Players see what's new and install it when they tap **Update now**.

`npm ci`, then `npm run checks` for the quick checks, or `npm test` for everything. [docs/testing.md](docs/testing.md) explains them, and [docs/how-it-works.md](docs/how-it-works.md) says what is saved and what is sent.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `app.js`, `styles.css` | The game |
| `room.js` | Names, kinds of bingo and room codes |
| `qrcode.js` | QR Code Generator by Kazuhiko Arase, MIT license |
| `words.js` | The word list |
| `kit.js`, `kit.css` | Help, feedback, updates, sharing and read aloud. Part of the shared kit, never changed here |
| `back.js`, `back.css` | The phone's Back button. Part of the shared kit, never changed here |
| `snapshot.js` | The picture of the screen for feedback, with names and room codes covered. Part of the shared kit, never changed here |
| `names.js` | The names the game uses from the kit |
| `version.js` | Version number, what's-new notes and web addresses |
| `saves.js` | Warns when saving fails, and keeps a copy of a damaged save. The same in every app that has it |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `sw.js` | Offline play and updates |
| `working.js`, `working.css` | Covers the screen while something is saved or sent, then says how it ended. The same in every app that has it |
| `CLAUDE.md`, `.claude/`, `.github/`, `docs/`, `scripts/`, `tests/` | Rules, checks, tests and guides. Never downloaded by players |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `qr.svg` | The code people scan to open the game |

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic. With thanks to post 10, whose YouTube videos inspired this game. It's fan-made, and post 10 isn't connected with it.
