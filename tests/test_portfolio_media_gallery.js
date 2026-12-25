const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const css = read('assets/css/style.css');
const script = read('assets/js/main.js');
const mobileScreens = {
  'Atunya Performance — E-commerce Store': 'images/atunya/atunya-mobile.webp',
  'Porn Quebec — Multilingual Affiliate Store': 'images/pornquebec/affiliate-mobile-hero.webp',
  'DJ Nito': 'images/dj-nito/dj-nito-mobile.webp',
  'Perfect Moment — Wedding Photography &amp; Film': 'images/perfect-moment-mobile.webp',
  'The Lawyer Reset': 'images/legal/legal-mobile-hero.webp',
  'DAPHNE.LAB': 'images/daphne/daphne-mobile-new-arrivals.webp',
  'Jonathan Storr Psychotherapy': 'images/therapy/therapy-mobile-hero.webp',
  'NONEM — Mindful Stationery Store': 'images/nonem/nonem-mobile.webp',
  'BBN International — Global B2B Agency': 'images/bbn/bbn-mobile.webp',
  'Bambino — Babysitting Made Easy': 'images/bambino/bambino-mobile.webp',
};

for (const page of ['portfolio.html', 'index.html']) {
  const html = read(page);
  const dialog = (html.match(/<dialog class="project-dialog"[\s\S]*?<\/dialog>/) || [''])[0];
  assert(dialog, `${page} should include the project popup.`);
  for (const hook of ['data-project-gallery-previous', 'data-project-gallery-next', 'data-project-gallery-counter', 'data-project-share-linkedin', 'data-project-share-facebook', 'data-project-share-whatsapp', 'data-project-share-copy', 'data-project-share-native']) {
    assert(dialog.includes(hook), `${page} project popup should have ${hook}.`);
  }
  for (const title of Object.keys(mobileScreens)) {
    const cards = [...html.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
    const card = cards.find((block) => block.includes(`data-project-title="${title}"`));
    if (!card) continue;
    const mobile = mobileScreens[title];
    assert(card.includes(`data-project-image="${mobile}"`), `${title} popup should open on its mobile screen.`);
    assert(card.includes(`portfolio-card__img--second" src="${mobile}"`), `${title} hover/overlay should show its mobile screen.`);
    assert(card.includes('data-project-image-fit="contain"'), `${title} popup should fit the mobile screen without cropping.`);
    assert(fs.existsSync(path.join(root, mobile)), `Missing mobile project screen for ${title}.`);
  }
  const projectCards = [...html.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
  for (const card of projectCards) {
    const gallery = card.match(/data-project-gallery="([^"]+)"/);
    const descriptions = card.match(/data-project-gallery-alt="([^"]+)"/);
    if (!gallery) continue;
    const images = gallery[1].split('|');
    const alts = (descriptions ? descriptions[1] : '').split('|');
    assert.equal(images.length, alts.length, 'Each project gallery screenshot should have a matching accessible description.');
    for (const image of images) assert(fs.existsSync(path.join(root, image)), `Missing popup gallery image: ${image}`);
  }
}
assert(css.includes('.portfolio-card__img{position:absolute;inset:0;width:100%;height:100%;padding:8px;object-fit:contain;'), 'Every portfolio thumbnail and hover image must fit the frame instead of zoom-cropping.');
assert(css.includes('.project-dialog__media img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}'), 'Popup screenshots should default to fitting the full image without cropping.');
assert(css.includes('.project-dialog__media--contain img') && css.includes('object-fit:contain'), 'Popup screenshots should display fully within the image panel.');
assert.match(css, /\.project-dialog__media--contain img\{[^}]*width:auto;height:auto;max-width:100%;max-height:min\(56vh,520px\);min-height:0;[^}]*object-fit:contain/, 'Popup screenshots should fit naturally without a forced height.');
assert(script.includes("trigger.querySelectorAll('.portfolio-card__media img')") && script.includes('renderGallery(galleryIndex + 1)'), 'Popup gallery should slide through each project card image.');
assert(script.includes('galleryCounter.textContent') && script.includes('galleryTouchX'), 'Popup gallery should show slide position and support touch swiping.');
assert(script.includes('projectShareLinkedIn.href') && script.includes('projectShareFacebook.href') && script.includes('projectShareWhatsApp.href'), 'Project popup share icons should open correctly addressed social share links.');
assert(script.includes('navigator.share({ title: shareTitle, text: shareText, url: shareUrl })') && script.includes("projectShareStatus.textContent = 'Project link copied.'"), 'Project popup should support device sharing and copy-link fallback.');
console.log('Portfolio mobile previews, fit-to-frame imagery, popup galleries and project sharing verified.');
