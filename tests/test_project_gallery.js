const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const pages = [
  'atunya-performance.html', 'bambino.html', 'bbn-international.html', 'campus-planner.html', 'daphne-lab.html',
  'bryant.html', 'foresglobal.html', 'nashionista.html', 'myprefabhomes.html', 'nelladelice.html', 'dj-nito.html', 'downandout.html', 'esko-wheels.html', 'gymshark.html', 'lunaya.html', 'nonem.html', 'pornquebec.html',
  'prompttoinvoice.html', 'smartresume.html', 'snapscan-ai.html', 'therapy-legal.html', 'therapy-practice.html', 'wedding-photography.html'
];
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, 'projects', page), 'utf8');
  assert.match(html, /data-project-gallery/, `${page} uses the shared gallery`);
  assert.match(html, /\.\.\/assets\/css\/project-gallery\.css/, `${page} loads shared gallery styles`);
  assert.match(html, /\.\.\/assets\/js\/project-gallery\.js/, `${page} loads shared gallery behavior`);
}

const daphne = fs.readFileSync(path.join(root, 'projects/daphne-lab.html'), 'utf8');
assert.equal((daphne.match(/class="gallery-thumb(?:\s|\")/g) || []).length, 11, 'Daphne keeps all 11 source screenshots');
const porn = fs.readFileSync(path.join(root, 'projects/pornquebec.html'), 'utf8');
assert.equal((porn.match(/data-pq-slide/g) || []).length, 7, 'Porn Quebec keeps all 7 supplied gallery slides');
assert.doesNotMatch(porn, /pornquebec-gallery\.js/, 'Porn Quebec uses the shared rather than legacy gallery script');

for (const page of fs.readdirSync(path.join(root, 'projects')).filter((name) => name.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, 'projects', page), 'utf8');
  assert.doesNotMatch(html, /Back to all projects/i, `${page} has no standalone bottom return section`);
}

const js = fs.readFileSync(path.join(root, 'assets/js/project-gallery.js'), 'utf8');
const galleryCss = fs.readFileSync(path.join(root, 'assets/css/project-gallery.css'), 'utf8');
const templateCss = fs.readFileSync(path.join(root, 'assets/css/project-template.css'), 'utf8');
assert.match(galleryCss, /\.project-gallery__stage img\{[^}]*width:auto;height:auto;max-width:100%;max-height:100%;[^}]*object-fit:contain/, 'Gallery images should scale to fit without forced dimensions.');
assert.match(galleryCss, /\.project-gallery__stage img\.is-fullpage\{[^}]*height:auto;max-width:none;max-height:none/, 'Full-page captures should retain their natural height and remain scrollable.');
assert.match(templateCss, /\.project-template__gallery img\{[^}]*width:100%;height:auto;max-height:none;[^}]*object-fit:contain/, 'Fallback gallery images should preserve their natural aspect ratio.');
for (const behavior of ['showModal', 'ArrowLeft', 'ArrowRight', 'touchstart', 'touchend', 'aria-label', 'data-fullpage']) {
  assert.ok(js.includes(behavior), `shared gallery supports ${behavior}`);
}
const openViewerCode = js.slice(js.indexOf('const openViewer ='), js.indexOf('const step =', js.indexOf('const openViewer =')));
assert(openViewerCode.indexOf('dialog.showModal()') < openViewerCode.indexOf('show(current)'), 'The fullscreen viewer should open before populating the selected image.');
assert.match(js, /dialog\.addEventListener\('close'/, 'fullscreen close returns focus to the current image');
assert.doesNotMatch(js, /\.scrollIntoView\(/, 'gallery should not scroll the page past the case-study intro on load');
console.log('Shared project gallery regression checks passed.');
