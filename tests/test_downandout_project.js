const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/downandout.html'), 'utf8');
const liveUrl = 'https://downandoutpestcontrol.com.au/';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const card = cards.find((block) => block.includes('projects/downandout.html'));

assert(card, 'Down & Out Pest Control should be listed in the portfolio.');
assert(card.includes('data-cat="design"'), 'Down & Out should sit with the website projects.');
assert(card.includes('data-project-order="25"'), 'Down & Out should be the newest ordered portfolio project.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live website.');
assert(project.includes(`href="${liveUrl}"`), 'The case study should link to the live website.');
for (const feature of ['sydney', 'general pest removal', 'rodent management', 'termite inspections', 'lawn mowing', 'wordpress', 'find + seek digital', 'macbook air', 'quote form', 'pet-safety']) {
  assert(project.toLowerCase().includes(feature), `The case study should describe: ${feature}.`);
}
assert(project.includes('Full-page desktop capture'), 'The full-page supplied capture should have a useful caption.');
assert(project.includes('Find + Seek Digital (public footer)'), 'The visible public site credit should remain transparent.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
const images = [
  'downandout-desktop-hero.webp',
  'downandout-quote-mobile.webp',
  'downandout-pets-mobile.webp',
  'downandout-mobile.webp',
  'downandout-full-page.webp',
];
for (const image of images) {
  assert(project.includes(`../images/downandout/${image}`), `Screenshot should be used in the case study: ${image}`);
  assert(card.includes(`images/downandout/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
  assert(fs.statSync(path.join(root, 'images/downandout', image)).size < 400_000, `Screenshot should be optimized: ${image}`);
}
console.log('Down & Out portfolio card, case study, live link, supplied captures and site credit verified.');
