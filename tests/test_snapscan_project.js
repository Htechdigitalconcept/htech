const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/snapscan-ai.html'), 'utf8');
const liveUrl = 'https://snapfiles.vercel.app/';
const githubUrl = 'https://github.com/Htechdigitalconcept/SnapScan';

assert(portfolio.includes('projects/snapscan-ai.html'), 'SnapFiles AI should be listed in the portfolio.');
assert(portfolio.includes('data-project-title="SnapFiles AI — Document Scanner & PDF Studio"'), 'The portfolio card should use the updated product title.');
assert(portfolio.includes(`data-live-preview="${liveUrl}"`), 'Portfolio card should link to the live app preview.');
assert(project.includes(liveUrl), 'The project page should link to the live app.');
assert(project.includes(githubUrl), 'The project page should link to the source repository.');
for (const feature of ['Gemini Vision', 'Tesseract.js', 'ML Kit', 'IndexedDB', 'PDF.js', 'Eight languages']) {
  if (feature === 'Eight languages') assert(project.includes('eight languages'), 'The project page should cover the translation workflow.');
  else assert(project.includes(feature), `The project page should describe the ${feature} stack.`);
}
assert(project.includes('AI document assistant') && project.includes('text-only PDF'), 'The project page should cover AI assistance and export formats.');
const screenshots = [
  ['images/snapscan/snapfiles-desktop.jpg', 200_000],
  ['images/snapscan/snapfiles-mobile.jpg', 200_000],
  ['images/snapscan/snapfiles-qr-scanner.jpg', 200_000],
  ['images/snapscan/snapscan-workspace.webp', 200_000]
];
for (const [image, maxSize] of screenshots) {
  assert(portfolio.includes(image) || project.includes('../' + image), `Project pages should reference ${image}.`);
  assert(fs.statSync(path.join(root, image)).size < maxSize, `Optimized screenshot should stay lightweight: ${image}`);
}
console.log('SnapFiles AI portfolio, project detail, live/source links, feature stack and screenshots verified.');
