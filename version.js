// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under Help > What's new.
self.APP = {
  id: 'post10-bingo',
  name: 'Post 10 Bingo',
  version: '1.8.1',
  url: 'https://jimperry-panda2770.github.io/post10-bingo/',
  // The address of the App Feedback script. It adds feedback and votes, and gives back only the ideas chosen for the voting list.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // The address of the Bingo Rooms script. If it is empty, the game works without room codes.
  rooms: 'https://script.google.com/macros/s/AKfycbxooPNQAr-S6WaeXrYqQezRkjRx44gpg6K7YKqqFYE4wNmQlAvtsazmpmdoW8B1iGic/exec',
  // The page that lists all the apps. The menu and About this app link to it.
  more: 'https://jimperry-panda2770.github.io/app-list/',
  notes: [
    { version: '1.8.1', date: 'December 30, 2026', main: 'The menu stays in reach with large text.', items: [
      'With large text on a small phone, the caller’s screen now scrolls. Before, it covered the menu.',
      'Bringing back a file that holds no card changes nothing. Before, it replaced your card with a new one.',
      'A damaged backup can’t leave the game stuck or add things to the screen.'
    ] },
    { version: '1.8.0', date: 'December 30, 2026', main: 'Vote on what comes next.', items: [
      'Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the game. You have only a few thumbs up, so pick the ones you want most.',
      'The same screen shows what’s planned and what’s already here. The list can change every Sunday.',
      'Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.'
    ] },
    { version: '1.7.0', date: 'December 29, 2026', main: 'Feedback has a plain Comment choice.', items: [
      'Under Feedback, choose Comment when it isn’t an idea, a problem or a question.'
    ] },
    { version: '1.6.2', date: 'December 29, 2026', main: 'A warning if your phone can’t save.', items: [
      'A warning shows if your phone can’t save. Before, you weren’t told.',
      'If a save is ever damaged, a copy is put aside and a message tells you.',
      'The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.'
    ] },
    { version: '1.6.1', date: 'December 26, 2026', main: 'The card fits the screen, with square squares.', items: [
      'The squares on your card are no longer tall and narrow.',
      'The buttons and menu stay on the screen under the card, so you don\u2019t have to scroll to reach them.'
    ] },
    { version: '1.6.0', date: 'December 26, 2026', main: 'A clear message shows while a room connects.', items: [
      'Starting or joining a room, sending feedback and checking for updates show a message until they’re finished.',
      'A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.'
    ] },
    { version: '1.5.2', date: 'December 26, 2026', main: 'Our other apps are easier to find.', items: [
      'More of our apps is now its own choice in the menu. It opens the list of all our apps.',
      'Credits is now called About this app. It still shows who made it.'
    ] },
    { version: '1.5.1', date: 'December 26, 2026', main: 'Clearer buttons for sound and read aloud.', items: [
      'The sound button at the top is now a music note, the same as our other apps.',
      'The read aloud button is now a letter A with sound waves, so it doesn\u2019t look like a volume switch.'
    ] },
    { version: '1.5.0', date: 'December 26, 2026', main: 'Room codes connect your phones, and six kinds of bingo.', items: [
      'Room codes: the caller shares a code, and called words show up on everyone’s card. No listening needed.',
      'Six kinds of bingo: any line, diagonal, L shape, square, middle nine and full board. The squares you need are highlighted.',
      'The game asks your name, so a room can show who’s playing, who’s calling and who got bingo.',
      'In a room, the game checks every word of a bingo by itself.',
      'Room games are kept in a private history for the app’s owner: date, names, kind of game, how long it took and who won.'
    ] },
    { version: '1.4.0', date: 'December 26, 2026', main: 'Clearer calling, and New game asks how you’re playing.', items: [
      'The megaphone now says “Next word”, the word, its spelling, then the word again slowly.',
      'You can’t call another word until your phone finishes saying the last one. Undo stops it early.',
      'New game asks how you’re playing: as the caller, with someone else calling, or with a video.',
      'If a called word makes a bingo, the huzzah waits until the word has been said.'
    ] },
    { version: '1.3.0', date: 'December 26, 2026', main: 'Spoken words, a bingo celebration, and phones that listen.', items: [
      'The caller’s phone can say each word aloud. Tap the megaphone at the top to turn it on.',
      'Get a bingo and you hear a huzzah while the line flashes.',
      'New: Read back the line. It says the words aloud so the caller can check them. On the caller’s phone, it shows whether each one was called.',
      'New for players, in beta: your phone can listen for called words and blink them on your card. Tap the ear at the top to turn it on.',
      'During a game, the caller’s card has Call next word and shows the word just called. New game is under More.',
      'The megaphone and ear both start off. The speaker at the top holds all the sound choices.'
    ] },
    { version: '1.2.0', date: 'December 26, 2026', main: 'Called words mark your card by themselves.', items: [
      'When you’re the caller and a word is on your own card, it’s marked for you. You can turn this off in Settings, under Calling.',
      'The caller screen says whether the last word is on your card, and tells you if it makes a bingo.',
      'Undo also takes off the automatic mark.',
      'Feedback and star ratings are now sent. Any you wrote earlier go out by themselves.',
      'Credits has a link to all of our apps.'
    ] },
    { version: '1.1.0', date: 'December 26, 2026', main: '100 words, a separate caller screen and offline play.', items: [
      'Twice as many words: 100, with the near-duplicates taken out.',
      'The caller has its own screen. Swipe left on your card, or tap Caller.',
      'Called words are crossed off the list. Tap In order to see them in the order they were called.',
      'The game installs properly and works without a signal.',
      'Six themes with light and dark, including Fantastic. Four text sizes and high contrast.',
      'Sounds, and a choice to have your phone say each word it calls.',
      'New Help, walkthrough, feedback and star ratings, sharing, backups and credits.'
    ] },
    { version: '1.0.0', date: 'August 22, 2026', main: 'The first version.', items: ['A bingo card with 50 words, and a word caller.'] }
  ]
};
