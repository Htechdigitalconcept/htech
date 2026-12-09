const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/bbn-international.html'), 'utf8');
const projectCss = fs.readFileSync(path.join(root, 'assets/css/bbn-project.css'), 'utf8');
const url = 'https://bbn-international.com/';

assert(portfolio.includes('projects/bbn-international.html') && portfolio.includes('images/bbn/bbn-home.webp'), 'BBN should have a screenshot-backed portfolio card and its own project page.');
assert(portfolio.includes(`data-live-preview="${url}"`), 'The BBN portfolio card should open the live website preview.');
for (const detail of ['global B2B agency', 'data-driven', 'one point of contact', 'expertise', 'locations', 'insights', 'case study']) {
  assert(project.toLowerCase().includes(detail.toLowerCase()), `BBN case study should reflect the supplied website content: ${detail}.`);
}
for (const asset of ['bbn-home.webp', 'bbn-scale.webp', 'bbn-mobile.webp', 'bbn-device.webp', 'bbn-full-page.webp']) {
  const file = path.join(root, 'images/bbn', asset);
  assert(fs.existsSync(file), `Missing BBN screenshot ${asset}.`);
  assert(fs.statSync(file).size < 350_000, `${asset} should be optimized for web delivery.`);
  assert(project.includes(`../images/bbn/${asset}`), `The project page should include ${asset}.`);
}
assert(project.includes(url), 'The case study should link to the live BBN website.');
assert(projectCss.includes('@media(max-width:760px)'), 'The BBN case study gallery should be responsive.');
console.log('BBN case study, supplied screenshots, accurate content and live preview verified.');
