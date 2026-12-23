const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/smartresume.html'), 'utf8');
const liveUrl = 'https://smartcvs.vercel.app/';
const githubUrl = 'https://github.com/Htechdigitalconcept/smartresume';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const card = cards.find((block) => block.includes('projects/smartresume.html'));

assert(card, 'SmartResume should be listed in the portfolio.');
assert(card.includes('data-cat="development"'), 'SmartResume should sit with the digital products.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live app.');
const products = cards.filter((block) => block.includes('data-cat="development"')).length;
assert(portfolio.includes(`<b>${String(products).padStart(2, '0')} projects`), 'The digital products count should match the number of cards.');
assert(project.includes(`href="${liveUrl}"`) && project.includes(`href="${githubUrl}"`), 'The case study should link to the live app and its source.');
for (const feature of ['live preview matches the PDF', 'reads the finished PDF back as text', 'missing keywords', 'from saved to offer', 'React 19 and TypeScript', 'IndexedDB', 'AI is optional']) {
  assert(project.includes(feature), `The case study should describe: ${feature}.`);
}
assert(!project.includes('Supabase'), 'Supabase should stay out of the stack while cloud sync is off on the live site.');
assert(project.includes('fictional sample resume'), 'The case study should say that its screenshots use sample data.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
for (const image of fs.readdirSync(path.join(root, 'images/smartresume'))) {
  assert(project.includes(`../images/smartresume/${image}`), `Screenshot should be used in the case study: ${image}`);
  assert(card.includes(`images/smartresume/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
  assert(fs.statSync(path.join(root, 'images/smartresume', image)).size < 200_000, `Screenshot should be optimized: ${image}`);
}
console.log('SmartResume portfolio card, case study, links and screenshots verified.');
