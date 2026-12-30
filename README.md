# Post 10 Bingo

Bingo for watching drains get unclogged. Listen for the words, mark your card, and get five in a row. One person can also be the caller, with a list that crosses off each word.

**Play:** https://jimperry-panda2770.github.io/post10-bingo/

It installs to the home screen and works offline. There are no accounts, ads or tracking. Room codes need a signal. They share players' names, cards and called words through a private script, which also keeps a history of room games for the app's owner. Games without a code are not recorded. The card and settings stay on the player's own device. Players can choose to have their phone listen for called words. That uses the browser's own speech recognition, which may send sound to Google or Apple. The game doesn't record or keep it.

## Publishing an update

1. Open `version.js`. Raise the version number and add a note at the top of the list. `main` is the one line people see first.
2. Upload every changed file together with `version.js` in one commit to **main**. Start the title with the version, such as `v1.2.0: Add more words`, and summarize the changes in the description.
3. Players see "Update ready" with the old and new version. It installs when they tap **Update now**.

If `version.js` is not changed, players keep the old copy.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `app.js`, `styles.css` | The game |
| `room.js` | Names, kinds of bingo and room codes |
| `qrcode.js` | QR Code Generator by Kazuhiko Arase, MIT license |
| `words.js` | The word list |
| `kit.js` | Shared parts: help, feedback, updates, sharing, read aloud |
| `version.js` | Version number, what's-new notes and web addresses |
| `saves.js` | Warns when saving fails, and keeps a copy of a damaged save. The same in every app that has it |
| `vote.js`, `vote.css` | Vote on ideas. The list comes from the App Feedback script. The same in every app that has it |
| `sw.js` | Offline play and updates |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |
| `qr.svg` | The code people scan to open the game |

## Credits

Made by Jim Perry and Claude, an AI made by Anthropic. With thanks to post 10, whose YouTube videos inspired this game. It's fan-made, and post 10 isn't connected with it.
