const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const portfolio = read('portfolio.html');
const homepage = read('index.html');
const project = read('projects/pornquebec.html');
const script = read('assets/js/main.js');
const style = read('assets/css/style.css');
const liveUrl = 'https://pornquebec.ca/';

assert(portfolio.includes('projects/pornquebec.html') && portfolio.includes('images/pornquebec/affiliate-desktop-hero.webp'), 'Porn Quebec should have a screenshot-backed multilingual affiliate portfolio card and its own project page.');
for (const source of [portfolio, homepage]) {
  const card = source.match(/<a class="portfolio-card__link"[^>]*data-project-title="Porn Quebec[\s\S]*?<\/a>/);
  assert(card, 'Porn Quebec should have a project card on the homepage and portfolio.');
  assert(card[0].includes('data-project-image="images/pornquebec/affiliate-mobile-hero.webp"'), 'The quick preview should use the mobile homepage screenshot.');
  assert(card[0].includes('data-project-image-fit="contain"'), 'The tall mobile preview should be contained rather than cropped.');
  assert(card[0].includes('portfolio-card__img--second" src="images/pornquebec/affiliate-mobile-hero.webp"'), 'The hover/overlay image should use the mobile homepage screenshot.');
}
assert(script.includes("classList.add('project-dialog__media--contain')"), 'Project popup images should fit fully in the media panel.');
assert(portfolio.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live store.');
for (const detail of ['affiliate website', 'English and French', 'product discovery', 'category browsing', 'discreet', 'wellness articles']) {
  assert(project.toLowerCase().includes(detail.toLowerCase()), `The case study should accurately describe the supplied store evidence: ${detail}.`);
}
assert(project.includes(liveUrl), 'The project detail page should link to the live store.');
for (const asset of ['affiliate-home-fr.webp', 'affiliate-home-en.webp', 'affiliate-mobile-hero.webp', 'affiliate-mobile-products.webp', 'affiliate-desktop-hero.webp', 'affiliate-desktop-products.webp', 'affiliate-about-full.webp']) {
  const file = path.join(root, 'images/pornquebec', asset);
  assert(fs.existsSync(file), `Missing supplied project screenshot ${asset}.`);
  assert(fs.statSync(file).size < 450_000, `${asset} should be optimized for web delivery.`);
  assert(project.includes(`../images/pornquebec/${asset}`), `The project page should show ${asset}.`);
}
const galleryScript = read('assets/js/pornquebec-gallery.js');
assert(project.includes('data-pq-current role="button" tabindex="0"'), 'The active gallery image should be clickable and keyboard-accessible for fullscreen.');
assert(project.includes('data-pq-lightbox') && project.includes('data-pq-lightbox-close'), 'The case study should include a fullscreen image viewer.');
assert(galleryScript.includes('image.addEventListener(\'click\', openLightbox)') && galleryScript.includes('lightbox.showModal()'), 'Clicking the active screenshot should open its fullscreen viewer.');
assert(galleryScript.includes("event.key === 'Enter' || event.key === ' '") && galleryScript.includes("lightbox.addEventListener('close'"), 'The fullscreen viewer should support keyboard activation and return focus on close.');
const gallerySlides = Array.from(project.matchAll(/data-pq-slide data-src="([^"]+)"/g));
assert.equal(gallerySlides.length, 7, 'The Porn Quebec gallery should present a focused, seven-image carousel.');
for (const control of ['data-pq-previous', 'data-pq-next', 'data-pq-count', 'data-pq-caption']) assert(project.includes(control), `Missing carousel control ${control}.`);
assert(galleryScript.includes('touchstart') && galleryScript.includes('touchend') && galleryScript.includes('data-pq-slide'), 'The screenshot carousel should support touch gestures and thumbnail selection.');
assert(galleryScript.includes('ArrowRight') && galleryScript.includes('ArrowLeft'), 'The screenshot carousel should support keyboard navigation.');
assert(!project.includes('pq-fullpage') && !project.includes('rank-math-product-seo.webp'), 'The design gallery should avoid the previous stacked full-page and unrelated SEO screenshot collection.');

const cards = Array.from(portfolio.matchAll(/<article\b([^>]*data-project-order="(\d+)"[^>]*)>([\s\S]*?)<\/article>/g));
assert(cards.length >= 18, 'Every website and digital product should be represented in the ordered project feed.');
const orders = cards.map((card) => Number(card[2]));
assert.equal(new Set(orders).size, orders.length, 'Portfolio recency order values should be unique.');
assert.equal(Math.max(...orders), 32, 'The newest project should have the highest recency rank.');
assert(cards.some((card) => card[3].includes('projects/emroofingandconstruction.html') && Number(card[2]) === 32), 'E&M Roofing & Construction should be the newest portfolio update.');
assert(cards.some((card) => card[3].includes('projects/jasonlauerelectrical.html') && Number(card[2]) === 31), 'Jason Lauer Electrical should retain portfolio rank 31.');
assert(cards.some((card) => card[3].includes('projects/nelladelice.html') && Number(card[2]) === 30), 'Nella Délice should retain portfolio rank 30.');
assert(cards.some((card) => card[3].includes('projects/myprefabhomes.html') && Number(card[2]) === 29), 'MyPrefabHomes should retain portfolio rank 29.');
assert(cards.some((card) => card[3].includes('projects/nashionista.html') && Number(card[2]) === 28), 'Nashionista Property Management should retain portfolio rank 28.');
assert(cards.some((card) => card[3].includes('projects/foresglobal.html') && Number(card[2]) === 27), 'Fores Global Infrastructure should retain portfolio rank 27.');
assert(cards.some((card) => card[3].includes('projects/bryant.html') && Number(card[2]) === 26), 'The Bryant Apartments Charlotte should retain portfolio rank 26.');
assert(cards.some((card) => card[3].includes('projects/downandout.html') && Number(card[2]) === 25), 'Down & Out Pest Control should retain portfolio rank 25.');
assert(cards.some((card) => card[3].includes('projects/atunya-performance.html') && Number(card[2]) === 19), 'Atunya should retain the preceding portfolio rank.');
assert(homepage.includes('Latest projects') && homepage.includes('seven most recently added projects'), 'The homepage should identify its automatically updated latest-projects selection.');
assert(script.includes("fetch('portfolio.html'") && script.includes("data-project-order"), 'The homepage should hydrate project cards from the ordered portfolio source.');
assert(script.includes('cards.slice(0, 7)') && script.includes("latestprojects:updated"), 'The homepage should keep the latest seven projects and refresh carousel/dialog behavior after hydration.');
assert(style.includes('.hscroll__track .portfolio-card__summary'), 'Latest project summaries should fit the homepage carousel cards.');
console.log('Porn Quebec case study, supplied screenshots, live link, and latest-project homepage feed verified.');
