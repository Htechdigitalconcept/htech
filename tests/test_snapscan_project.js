const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/snapscan-ai.html'), 'utf8');
const liveUrl = 'https://snapscan-eight.vercel.app/';

assert(portfolio.includes('projects/snapscan-ai.html'), 'SnapScan AI should be listed in the portfolio.');
assert(portfolio.includes('data-project-title="SnapScan AI"'), 'SnapScan AI should use the portfolio quick overview.');
assert(portfolio.includes(`data-live-preview="${liveUrl}"`), 'Portfolio card should link to the live app preview.');
assert(project.includes(liveUrl), 'The project page should link to the live app.');
assert(project.includes('Document scanning') && project.includes('OCR'), 'The project page should explain scanning and OCR.');
for (const image of ['images/snapscan/snapscan-home.webp', 'images/snapscan/snapscan-workspace.webp', 'images/snapscan/snapscan-demo.webp']) {
  assert(portfolio.includes(image) || project.includes('../' + image), `Project pages should reference ${image}.`);
  const asset = fs.statSync(path.join(root, image));
  assert(asset.size < 200_000, `Optimized screenshot should stay lightweight: ${image}`);
}
console.log('SnapScan AI live link, portfolio card, case study and optimized screenshots verified.');
