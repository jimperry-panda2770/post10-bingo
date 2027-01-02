# Changelog

What changed in each version, for developers. People playing the game see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

Versions up to 1.8.0 were copied from `version.js` when this file was started.

## [1.10.0] - 2027-01-01

### Added
- A small picture for each step of the walkthrough, drawn from the game's own parts.
- `npm run check:standards`, with this game's answers in `scripts/standards-here.json`. It only warns. The workflow and skills use it.

### Changed
- Shared kit **2.3.1**, from 2.2.1. The walkthrough uses `Kit.walk()`.
- The kit places short messages above the buttons (`above` in `version.js`). The game's own fixed distances are gone.

### Saved data
- No change.

## [1.9.0] - 2026-12-30

### Added
- The phone's Back button closes what's open, and goes from the caller back to the card. From the card, a second press leaves.
- Feedback on every screen, even the walkthrough, and Send another.
- Feedback can include a picture of the screen, only if its box is ticked. Everything is covered unless it's marked `data-safe`. A room's code and names, and words that aren't from our own list, never show.
- Feedback can say which screen, kind of bingo and settings were in use. People see it first, and can untick it.

### Changed
- The game uses the shared kit 2.2.1 from PWA-Template. `kit.js` is no longer the game's own, and `olderKit` is gone from `scripts/app-facts.js`. `names.js` lists the names the game uses.
- Match my phone is called System.
- Choices in Settings wrap, so their words fit with large text.
- Speaking uses only voices stored on the phone. Without one, the megaphone and the read aloud buttons are hidden.
- A room's code is taken out of the address as soon as the game opens, so Back can't open the link again.

### Saved data
- No change.

## [1.8.1] - 2026-12-30

### Fixed
- With Larger or Largest text on a small phone, the caller's screen covered the menu. Now it scrolls, like the card does.
- A backup file without a whole card replaced the game with a new one and said it was back. Now it is refused, and nothing changes.
- `constructor` as the kind of bingo stopped the game, also after a reload. `has()` now checks names from a save, a file or a room.

### Security
- `room.js` puts a room's code, and a win's number and minutes, through `esc()`. A prepared backup file could add things to the page. The page's policy already blocked code.
- A room in a backup file is left out. The game never saved one there.

### Saved data
- No change to the shape. Saves with an unknown kind of bingo go back to Any line.

## [1.8.0] - 2026-12-30

### Changed
- Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the game. You have only a few thumbs up, so pick the ones you want most.
- The same screen shows what’s planned and what’s already here. The list can change every Sunday.
- Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.
- For developers: rules, automatic checks and tests. No file that people download changed for this.

## [1.7.0] - 2026-12-29

### Changed
- Under Feedback, choose Comment when it isn’t an idea, a problem or a question.

## [1.6.2] - 2026-12-29

### Changed
- A warning shows if your phone can’t save. Before, you weren’t told.
- If a save is ever damaged, a copy is put aside and a message tells you.
- The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.

## [1.6.1] - 2026-12-26

### Changed
- The squares on your card are no longer tall and narrow.
- The buttons and menu stay on the screen under the card, so you don’t have to scroll to reach them.

## [1.6.0] - 2026-12-26

### Changed
- Starting or joining a room, sending feedback and checking for updates show a message until they’re finished.
- A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.

## [1.5.2] - 2026-12-26

### Changed
- More of our apps is now its own choice in the menu. It opens the list of all our apps.
- Credits is now called About this app. It still shows who made it.

## [1.5.1] - 2026-12-26

### Changed
- The sound button at the top is now a music note, the same as our other apps.
- The read aloud button is now a letter A with sound waves, so it doesn’t look like a volume switch.

## [1.5.0] - 2026-12-26

### Changed
- Room codes: the caller shares a code, and called words show up on everyone’s card. No listening needed.
- Six kinds of bingo: any line, diagonal, L shape, square, middle nine and full board. The squares you need are highlighted.
- The game asks your name, so a room can show who’s playing, who’s calling and who got bingo.
- In a room, the game checks every word of a bingo by itself.
- Room games are kept in a private history for the app’s owner: date, names, kind of game, how long it took and who won.

## [1.4.0] - 2026-12-26

### Changed
- The megaphone now says “Next word”, the word, its spelling, then the word again slowly.
- You can’t call another word until your phone finishes saying the last one. Undo stops it early.
- New game asks how you’re playing: as the caller, with someone else calling, or with a video.
- If a called word makes a bingo, the huzzah waits until the word has been said.

## [1.3.0] - 2026-12-26

### Changed
- The caller’s phone can say each word aloud. Tap the megaphone at the top to turn it on.
- Get a bingo and you hear a huzzah while the line flashes.
- New: Read back the line. It says the words aloud so the caller can check them. On the caller’s phone, it shows whether each one was called.
- New for players, in beta: your phone can listen for called words and blink them on your card. Tap the ear at the top to turn it on.
- During a game, the caller’s card has Call next word and shows the word just called. New game is under More.
- The megaphone and ear both start off. The speaker at the top holds all the sound choices.

## [1.2.0] - 2026-12-26

### Changed
- When you’re the caller and a word is on your own card, it’s marked for you. You can turn this off in Settings, under Calling.
- The caller screen says whether the last word is on your card, and tells you if it makes a bingo.
- Undo also takes off the automatic mark.
- Feedback and star ratings are now sent. Any you wrote earlier go out by themselves.
- Credits has a link to all of our apps.

## [1.1.0] - 2026-12-26

### Changed
- Twice as many words: 100, with the near-duplicates taken out.
- The caller has its own screen. Swipe left on your card, or tap Caller.
- Called words are crossed off the list. Tap In order to see them in the order they were called.
- The game installs properly and works without a signal.
- Six themes with light and dark, including Fantastic. Four text sizes and high contrast.
- Sounds, and a choice to have your phone say each word it calls.
- New Help, walkthrough, feedback and star ratings, sharing, backups and credits.

## [1.0.0] - 2026-08-22

### Added
- A bingo card with 50 words, and a word caller.
