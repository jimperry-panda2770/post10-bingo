'use strict';
/* What is different about Post 10 Bingo, so the shared checks fit it. Each line is a decision, with its reason.
   Changing one changes what the checks allow, so say why in the pull request. */
module.exports = {
  // Every outside address the game may contact. It must match the policy in index.html exactly.
  // Feedback, voting and the optional rooms all use Apps Script, which answers from a second address.
  hosts: ['https://script.google.com', 'https://script.googleusercontent.com'],
  // Where code may come from. Only the game itself.
  scripts: ["'self'"],
  // All looks are in style files, so the policy allows no styles or scripts written in the page.
  inlineStyles: false,
  pageStyles: false,
  // Everything is kept offline.
  notOffline: [],
  // Code from other people, kept exactly as it came.
  others: ['qrcode.js'],
  // Every note has a main line.
  noMainUpTo: '',
  // kit.js is the older kit, from before PWA-Template's. So it isn't compared with it.
  // Take this line out when the game moves to the shared kit. The check fails until then if kit.js is the new one.
  olderKit: true
};
