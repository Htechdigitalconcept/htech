const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const portfolio = read('portfolio.html');
const homepage = read('index.html');
const project = read('projects/atunya-performance.html');
const css = read('assets/css/atunya-project.css');
const url = 'https://www.atunya.com/';

assert(portfolio.includes('projects/atunya-performance.html') && portfolio.includes('images/atunya/atunya-device.webp'), 'Atunya should have a screenshot-backed portfolio card and dedicated case study.');
assert(portfolio.includes(`data-live-preview="${url}"`), 'Atunya portfolio card should link to the live store.');
assert(homepage.includes('projects/atunya-performance.html') && homepage.includes(`data-live-preview="${url}"`), 'The newest Atunya project should appear in the homepage fallback and live preview.');
for (const detail of ['performance apparel', 'Swedish', 'SEK', 'IMPACT', 'KINETIC', 'Johnny Oduya', 'reviews', 'movement']) {
  assert(project.toLowerCase().includes(detail.toLowerCase()), `The Atunya case study should reflect screenshot content: ${detail}.`);
}
assert(project.includes(url), 'Atunya case study should link to the live website.');
for (const asset of ['atunya-home-full.webp', 'atunya-motion.webp', 'atunya-store-full.webp', 'atunya-founder.webp', 'atunya-mobile.webp', 'atunya-device.webp']) {
  const file = path.join(root, 'images/atunya', asset);
  assert(fs.existsSync(file), `Missing Atunya screenshot ${asset}.`);
  assert(fs.statSync(file).size < 450_000, `${asset} should be optimized for web delivery.`);
  assert(project.includes(`../images/atunya/${asset}`), `The case study should include ${asset}.`);
}
assert(css.includes('@media(max-width:760px)'), 'Atunya case study should adapt to mobile screens.');
console.log('Atunya Performance case study, six supplied screenshots, live link and latest homepage placement verified.');
