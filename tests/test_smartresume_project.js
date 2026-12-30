const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/smartresume.html'), 'utf8');
const liveUrl = 'https://smartresumes.vercel.app/';
const githubUrl = 'https://github.com/Htechdigitalconcept/smartresume';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const smartResumeCards = cards.filter((block) => block.includes('projects/smartresume.html'));
const card = smartResumeCards[0];

assert.equal(smartResumeCards.length, 1, 'SmartResume should have one portfolio card, not a duplicate project.');
assert(card, 'SmartResume should be listed in the portfolio.');
assert(card.includes('data-cat="development"'), 'SmartResume should sit with the digital products.');
assert(card.includes('data-project-order="23"'), 'The existing SmartResume card should keep its project order.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the canonical live app.');
assert(card.includes('100 templates') && card.includes('50 role-based examples'), 'The card should use the current library counts.');
const products = cards.filter((block) => block.includes('data-cat="development"')).length;
assert(portfolio.includes(`<b>${String(products).padStart(2, '0')} projects`), 'The digital products count should match the number of cards.');
assert(project.includes(`href="${liveUrl}"`) && project.includes(`href="${githubUrl}"`), 'The case study should link to the live app and its source.');
for (const feature of [
  'live preview matches the PDF',
  'PDF read-back',
  'missing keywords',
  'from saved to offer',
  'React 19 and TypeScript',
  'IndexedDB',
  'AI help is optional',
  '100 single-column templates',
  '50 role-based example resumes',
  '228 example bullets',
  '12 starter templates',
  'Premium-labelled',
]) {
  assert(project.includes(feature), `The case study should describe: ${feature}.`);
}
assert(project.includes('Supabase'), 'The case study should document optional Supabase sync.');
assert(!project.includes('not switched on for the public site'), 'The case study should not repeat the outdated sync-status claim.');
assert(!project.includes('14 resume templates') && !project.includes('12 app screens'), 'Stale template and screen counts should stay out.');
assert(!project.includes('smartcvs.vercel.app') && !card.includes('smartcvs.vercel.app'), 'The old live URL should not remain in the SmartResume entry.');
assert(project.includes('fictional sample resume'), 'The case study should say that its screenshots use sample data.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
const images = fs.readdirSync(path.join(root, 'images/smartresume'));
const gallery = card.match(/data-project-gallery="([^"]+)"/);
assert(gallery, 'The SmartResume card should include its popup gallery.');
assert.equal(gallery[1].split('|').length, images.length, 'The popup gallery should include every SmartResume asset.');
for (const image of images) {
  assert(project.includes(`../images/smartresume/${image}`), `Screenshot should be used in the case study: ${image}`);
  assert(card.includes(`images/smartresume/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
  assert(fs.statSync(path.join(root, 'images/smartresume', image)).size < 200_000, `Screenshot should be optimized: ${image}`);
}
console.log('SmartResume portfolio card, current claims, canonical links and all gallery assets verified.');
