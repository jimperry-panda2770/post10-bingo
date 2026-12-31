# Testing

## The commands

| Command | What it checks | Time |
| --- | --- | --- |
| `npm run check:syntax` | Every JavaScript and JSON file can be read | Seconds |
| `npm run lint` | Common code mistakes and unsafe habits (ESLint) | Seconds |
| `npm run check:pwa` | Manifest, icons, offline list, links, version, security policy | Seconds |
| `npm run check:kit` | The shared kit wasn't changed inside this game | Seconds |
| `npm run check:production` | Secrets, leftovers and size | Seconds |
| `npm run test:unit` | That the checks themselves work | Seconds |
| `npm run checks` | All of the above | About ten seconds |
| `npm run test:browser` | Browser tests in Chromium, at computer and phone sizes | About 20 minutes |
| `npm test` | Everything | About 20 minutes |

Run one file with `npx playwright test data`. Watch it happen with `npx playwright test data --headed --project=chromium`. After a failure, `npx playwright show-report` shows pictures and steps if you ran it with `--reporter=html`.

There is no build, so "production build" means: serve the real files in a folder the way GitHub Pages does, open the app, then open it again without a signal. Every browser test runs that way, at an address like `/post10-bingo/`. Nothing is served at the top address, so an app that only works there fails.

## What the browser tests cover

| File | Covers |
| --- | --- |
| `game.spec.js` | Marking, every way to get a bingo, reading back, new games, the caller, undo, spoken words, listening, swiping, the walkthrough, settings, Help and sharing |
| `data.spec.js` | Saved games, the first version's game, damage, backups, full storage |
| `rooms.spec.js` | Rooms with a pretend script, and exactly what is sent |
| `feedback.spec.js` | Feedback, with a pretend answer, and exactly what is sent |
| `vote.spec.js` | Voting on ideas, with a pretend list |
| `injection.spec.js` | Harmful code in backups, links, rooms and messages. Also that the security policy blocks code that gets through |
| `offline.spec.js` | Offline files, opening and playing without a signal, whether it can be installed |
| `update.spec.js` | Updates that wait, fail, or meet other apps' files |
| `layout.spec.js` | Five screen sizes, the largest words, accessibility in each theme, button size |

`tests/unit/words.test.js` checks the word list and the kinds of bingo.

The tests never reach the real feedback, voting or rooms scripts. Their names and rooms are made up. The voice and the microphone are pretend ones too. The clock is set to Wednesday, January 6, 2027, and games start from the card in `tests/samples.js`, so the results don't depend on luck.

`tests/browser/site.js` helps: `site.open()` starts the game with something saved, `site.publish('99.1.0')` releases a pretend update, and `site.broken.add('app.js')` makes a download fail. Open the game only once in each test: after that, its offline copy answers for every address.

A new screen that shows words from people, files or a service belongs in `injection.spec.js`. Nothing adds it by itself.

## Known and not fixed yet

The tests name each of these.

- **With large text on a small phone, the caller's screen covers the menu.** Card and More can't be tapped, so someone can't go back to their card or to Settings that way. It happens with Larger text on screens like 320 by 568 and 360 by 560, and with Largest text also at 360 by 640. Swiping back to the card still works. `.caller` in `styles.css` needs a way to scroll, as `.card` has.
- **A room's code is put on the page without a check.** `title()` and the room screen in `room.js` need `esc()`, and so do a win's number and minutes. A prepared backup file can therefore add things to the page. The page's policy still stops any code in them, and a test proves it. Someone would first have to bring back a file that another person changed.
- **A backup of the wrong thing replaces the game.** A file that says it is from this game but holds no card gives a new card, and says "Your backup is back." The game never makes such a file.
- **A save or backup with `constructor` as its kind of bingo leaves the game stuck,** also after a reload. JavaScript already knows that word. The game never saves one like that.
- **A few words in Settings run past their boxes on phones,** mostly with the Largest text: Standard, Larger, Largest and some theme names. On the smallest phone, the card also scrolls a little after a bingo. How far depends on the device's letters, so the tests have a limit for each. GitHub's computers have wider letters than Android phones.

- **Headings that open are 43 pixels tall.** Our rule is 44.

## Which browser

The tests run in **Chromium**, the engine inside Chrome and Edge. It is the only engine our apps support. Each test runs twice: at a computer's size (`chromium`) and at a phone's size with touch (`phone`).

Firefox and Safari aren't tested, so they may break without anyone noticing. That includes every iPhone and iPad. If someone in the family uses an app there, try it by hand before a release.

## What automatic tests can't show

Try these on a real phone after changing `sw.js`, the manifest or icons:

- [ ] Android, Chrome: install it, and open it from its icon in airplane mode
- [ ] Computer, Chrome or Edge: install it, and open it from its icon
- [ ] Optional, if anyone uses an iPhone (not supported): Safari, **Add to Home Screen**, and open it from its icon in airplane mode
- [ ] The icon isn't cut off, and the name fits under it
- [ ] Publish a small update: the message shows, **Later** and **Update now** both work, and saved information is still there
- [ ] Save a backup file, and bring it back on another phone
- [ ] Two phones in one room: called words blink on the player's card, and the caller hears who won
- [ ] Say called words on one phone, and Listen for called words on another
- [ ] The sounds, and Huzzah for a bingo
- [ ] Read aloud, with TalkBack turned on as well
- [ ] The phone's own largest text size

A phone-sized window on a computer isn't a phone. Never write that installing was tested on Android or iPhone unless someone did it.

## Good habits

- Fixing a bug? First write a test that fails because of it.
- After writing a test, break the app on purpose and see it fail.
- Never loosen a test just to make it pass. If it is wrong, say why in the pull request.
- Write down what wasn't tested.
