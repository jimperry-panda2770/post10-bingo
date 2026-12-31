# How Post 10 Bingo works

General guides, such as branches, versions, publishing and recovery, are in [PWA-Template](https://github.com/jimperry-panda2770/PWA-Template/tree/main/docs). This page covers only what is particular to this game.

## What is saved, and where

Everything is on this device. There are no accounts. **Only a backup file survives clearing the browser's data.**

| Name | Holds |
| --- | --- |
| `post10-bingo.game` | The card, marks, called words, counts, settings, name and the room this device is in |
| `post10-bingo.game.damaged` | A copy of a save that couldn't be read, so it isn't lost |
| `post10-bingo.version` | The version last opened, to say "Updated to version X" once |
| `post10-bingo.stars`, `.phone`, `.outbox` | The last rating, a random number for this device, and feedback waiting to be sent |
| `post10-bingo.voter`, `.votes`, `.votes.draft`, `.votes.wait`, `.ideas` | Voting |
| `post10-bingo.player` | A random number used only for rooms |
| `p10` | The first version's game. It is read once, when there is nothing newer, and left where it is |

A renamed place looks empty to the game. All our apps share one web address and one storage area, so the beginning of each name keeps them apart.

### The shape

```
{ card, marks, called, auto, wins, games, role, type, room, name, asked, toured,
  view, look, mode, text, contrast, sound, voice, huzzah, earOk, autoMark }
```

- `card` is 25 words from `words.js`, in rows. The one in the middle, number 12, is always `FREE SPACE`. `marks` goes with it, true or false.
- `called` is the caller's words, in order. `auto` is which marks the game made by itself, so Undo can take them back.
- `role` is `caller`, `player`, `video` or empty. `type` is the kind of bingo, from `TYPES` in `room.js`.
- `room` is `null`, or `{ code, key, round, rev, seq, dirty, called, caller, players, seen, claim, wins }`. Only the caller's device has a `key`.
- `earOk` means someone said yes to listening once. It still starts off each time.

### Changing it is high risk

`clean()` tidies what it finds each time the game opens, and what comes from a backup file. Words that aren't in `words.js` are swapped for others. **It leaves out what it doesn't know**, so a new part that isn't added there is lost. Before any change:

1. Add a test that opens a game saved by the published version, and see it fail.
2. Teach `clean()` the new part. Keep reading the old one.
3. Compare the card, marks, words and counts afterward.

## Rooms

The caller's device picks the words. The others ask the rooms script for news every few seconds, less often when nothing happens or there is no signal. Without a signal, everyone can go on, and the caller's words are sent later.

The script makes the code and gives the caller's device a key. Only that key can call words, start another game or close the room. In a room, a line counts only when every word in it was called.

## What leaves the device

| To | When | What is sent |
| --- | --- | --- |
| The App Feedback script (Google) | When someone presses Send | Stars, kind, comment, the version and random numbers. Also which screen, kind of bingo and settings they were using, unless they untick it, and a picture of the screen, only if they tick it. Never a name, a room's code, or how a room's game is going |
| The App Feedback script (Google) | When someone opens or sends Vote on ideas | To open it, only the game's name. To vote, the thumbs and random numbers |
| The rooms script (Google) | Only in a room someone started or joined | A random number, the name they typed, their card and the kind of bingo. From the caller, the called words. From a player, that they got bingo |
| The browser's own speech service | Only while listening is on | Sound from the microphone. The browser decides, and may send it to Google or Apple. The game keeps none of it |

The rooms script also keeps a private history of room games for the game's owner: the date, the kind of game, how long it took, names, who called and who won. The name screen and Help say so.

The tests check everything the game itself sends. A new address needs Jim's approval, and goes in both `hosts` in `scripts/app-facts.js` and the policy in `index.html`.

## Offline use and updates

`sw.js` keeps a copy of every file under the game's version. A new version downloads in the background and waits for **Update now**. The message shows above the game, also in the middle of one, and doesn't stop anyone from playing. A download that fails is dropped, and the old version keeps working.

Any change to a file people download needs a higher version. Otherwise it never reaches their devices.

## The Back button

`depth()` and `goBack()` in `app.js` say where Back goes. The card is the first screen, and the caller is one step further. Pop-ups from the kit close by themselves. A room's code is taken out of the address by `takeLink()` **before** `Back.start()`, which copies the address. The other way around, going back would open the link again.

## The picture for feedback

`snapshot.js` covers everything that isn't marked `data-safe`. The card, the caller and most menus are marked, because they hold only the game's own words. A room's code, names, and called words that aren't in `words.js` are marked `data-private`, or are in a menu that stays covered. **Never call `allSafe()` for a menu that shows a name, a code or anything a person typed.** `standards.spec.js` checks each of these with a made-up room.

## How it differs from the template

- It uses the shared kit, without changes. `names.js` lists the names the game uses from it, and `styles.css` gives it the game's colors.
- Its own saving code, in `app.js`.
- `room.js` belongs to this game only. Huzzah Sudoku and Stardust 2048 share a different `rooms.js`.
- `qrcode.js` is other people's code, kept exactly as it came. `qr.svg` has to be made again if the game's address ever changes.
