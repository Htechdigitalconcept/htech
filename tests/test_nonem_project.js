const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/nonem.html'), 'utf8');
const projectCss = fs.readFileSync(path.join(root, 'assets/css/nonem-project.css'), 'utf8');

assert(portfolio.includes('projects/nonem.html') && portfolio.includes('images/nonem/nonem-home.webp'), 'NONEM should use the supplied hero screenshot and its own case-study page.');
assert(portfolio.includes('data-live-preview="https://nonem.fr/"'), 'NONEM should retain a live-site preview.');
for (const detail of ['French stationery brand', 'notebooks', 'bookmarks', 'custom notebook design', 'Mindful writing']) {
  assert(project.toLowerCase().includes(detail.toLowerCase()), `NONEM case study should cover ${detail}.`);
}
for (const asset of ['nonem-home.webp', 'nonem-mobile.webp', 'nonem-full-page.webp', 'nonem-device.webp']) {
  const file = path.join(root, 'images/nonem', asset);
  assert(fs.existsSync(file), `Missing NONEM screenshot ${asset}.`);
  assert(fs.statSync(file).size < 350_000, `${asset} should be optimized for web delivery.`);
}
assert(project.includes('https://nonem.fr/') && project.includes('../images/nonem/nonem-full-page.webp'), 'Case study should link to the live shop and provide the full-page screenshot.');
assert(projectCss.includes('@media(max-width:760px)'), 'The NONEM case study gallery should adapt to mobile.');
console.log('NONEM project summary, live preview, responsive screenshots and optimized assets verified.');
