const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/bambino.html'), 'utf8');
const projectCss = fs.readFileSync(path.join(root, 'assets/css/bambino-project.css'), 'utf8');
const liveUrl = 'https://bambinositters.com/';

assert(portfolio.includes('projects/bambino.html') && portfolio.includes('images/bambino/bambino-home.webp'), 'Bambino should have a screenshot-backed card and dedicated case study.');
assert(portfolio.includes(`data-live-preview="${liveUrl}"`), 'Bambino portfolio card should open the live website preview.');
for (const detail of ['parents', 'babysitters', 'find, book and pay', 'trust', 'safety', 'recommendations', 'sitter levels']) {
  assert(project.toLowerCase().includes(detail.toLowerCase()), `Bambino case study should reflect the supplied screenshots: ${detail}.`);
}
for (const asset of ['bambino-home.webp', 'bambino-mobile.webp', 'bambino-device.webp', 'bambino-parents-full.webp', 'bambino-safety-full.webp', 'bambino-sitters-full.webp']) {
  const file = path.join(root, 'images/bambino', asset);
  assert(fs.existsSync(file), `Missing Bambino screenshot ${asset}.`);
  assert(fs.statSync(file).size < 500_000, `${asset} should be optimized for web delivery.`);
  assert(project.includes(`../images/bambino/${asset}`), `Case study should include ${asset}.`);
}
assert(project.includes(liveUrl), 'Case study should link to Bambino’s live website.');
assert(projectCss.includes('@media(max-width:760px)'), 'Bambino screenshots and journey cards should adapt on mobile.');
console.log('Bambino case study, parent/sitter journeys, supplied screenshots and live preview verified.');
