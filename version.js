// The ONE file to change for every update: raise "version" and add a note at the TOP of the list.
// "main" is the one line people see when an update is ready. "items" is the full list, shown under Help > What's new.
self.APP = {
  id: 'post10-bingo',
  name: 'Post 10 Bingo',
  version: '1.1.0',
  url: 'https://jimperry-panda2770.github.io/post10-bingo/',
  // The address of the App Feedback script. Until it is filled in, feedback waits on the phone and is sent later.
  inbox: '',
  // The page that lists all the apps. Credits links to it once it is filled in.
  more: '',
  notes: [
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
