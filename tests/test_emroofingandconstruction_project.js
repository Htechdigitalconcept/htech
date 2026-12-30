const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/emroofingandconstruction.html'), 'utf8');
const liveUrl = 'https://emroofingandconstruction.com/';
const cards = [...portfolio.matchAll(/<article\b([^>]*data-project-order="(\d+)"[^>]*)>([\s\S]*?)<\/article>/g)];
const emCards = cards.filter((card) => card[0].includes('projects/emroofingandconstruction.html'));

assert.equal(emCards.length, 1, 'E&M Roofing & Construction should have exactly one portfolio card.');
const card = emCards[0][0];
assert(card.includes('data-cat="design"'), 'E&M Roofing & Construction should sit with the website projects.');
assert(card.includes('data-project-order="32"'), 'E&M Roofing & Construction should be the newest ordered portfolio project.');
assert(card.includes('data-project-category-key="local-services"'), 'E&M Roofing & Construction should use local-services taxonomy.');
assert(card.includes('data-project-tags="website,framer,local-services,roofing,construction,united-kingdom,residential,commercial"'), 'E&M Roofing & Construction should include Framer and roofing related-project tags.');
assert(card.includes('Framer website developer project'), 'The card should identify the Framer website-developer work.');
assert(card.includes('Website developer project'), 'The card should state the website developer project role.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live website.');
assert(project.includes(`href="${liveUrl}"`), 'The case study should link to the live website.');
assert(project.includes('<span>Platform</span><span>Framer</span>'), 'The case study should identify Framer as the platform.');
assert(project.includes('<span>Role</span><span>Website developer</span>'), 'The case study should identify the website developer role.');
assert(project.includes('Framer 0b89d47'), 'The case study should record the retrieved Framer generator declaration.');
assert(project.includes('data-project-gallery'), 'The E&M Roofing & Construction case study should use the shared gallery.');
assert(project.includes('data-gallery-display="natural"'), 'The E&M Roofing & Construction gallery should preserve natural image proportions.');
assert(project.includes('../assets/css/project-gallery.css'), 'The case study should load shared gallery styles.');
assert(project.includes('../assets/js/project-gallery.js'), 'The case study should load shared gallery behavior.');
assert(project.includes('data-related-projects') && project.includes('related-projects.js'), 'The case study should include related work.');
assert(project.includes('Reference rendering') && project.includes('not live captures'), 'The case study should clearly label its reference renderings.');
assert(project.includes('not genuine screenshots or live captures'), 'Reference renderings must not be described as genuine screenshots.');
assert(project.includes('approximations'), 'The case study should disclose reconstructed layout and typography approximations.');
assert(project.toLowerCase().includes('site-attributed'), 'Public reviews should remain attributed to the website.');
assert(project.includes('not independently verified'), 'Public site claims should remain unverified.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
assert(!project.includes('Live desktop capture') && !project.includes('Live mobile capture'), 'The case study must not describe reference renderings as live captures.');
assert(!card.includes('Live desktop capture') && !card.includes('Live mobile capture'), 'Reference renderings must not be described as live captures.');

const views = ['home', 'about', 'projects', 'reviews', 'quote'];
const imageDirectory = path.join(root, 'images/emroofingandconstruction');
const imageFiles = fs.readdirSync(imageDirectory).filter((file) => file.endsWith('.webp'));
assert.equal(imageFiles.length, 10, 'The E&M Roofing & Construction project should contain exactly ten optimized images.');
for (const view of views) {
  for (const device of ['desktop', 'mobile']) {
    const image = `emroofingandconstruction-${device}-${view}.webp`;
    assert(project.includes(`../images/emroofingandconstruction/${image}`), `Reference rendering should be used in the case study: ${image}`);
    assert(card.includes(`images/emroofingandconstruction/${image}`), `Reference rendering should be used in the portfolio popup: ${image}`);
    const file = path.join(imageDirectory, image);
    assert(fs.existsSync(file), `Missing optimized reference rendering: ${image}`);
    assert(fs.statSync(file).size < 150_000, `Reference rendering should be optimized: ${image}`);
  }
}
const gallery = card.match(/data-project-gallery="([^"]+)"/);
const descriptions = card.match(/data-project-gallery-alt="([^"]+)"/);
assert(gallery && descriptions, 'The E&M Roofing & Construction card should provide popup gallery descriptions.');
assert.equal(gallery[1].split('|').length, 10, 'The E&M Roofing & Construction popup should include ten reference renderings.');
assert.equal(gallery[1].split('|').length, descriptions[1].split('|').length, 'Every gallery image should have matching alt text.');
assert(new Set(gallery[1].split('|')).size === 10, 'The E&M Roofing & Construction popup should contain ten unique images.');
assert.equal((project.match(/<figure class="project-template__shot--/g) || []).length, 10, 'The case study gallery should contain ten screen figures.');
assert(card.includes('data-project-image-fit="natural"'), 'The E&M Roofing & Construction popup should preserve natural image proportions.');
assert(card.includes('portfolio-card__media--emroofingandconstruction'), 'The card should use its natural-aspect display mode.');

const style = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
const templateCss = fs.readFileSync(path.join(root, 'assets/css/project-template.css'), 'utf8');
const galleryCss = fs.readFileSync(path.join(root, 'assets/css/project-gallery.css'), 'utf8');
assert(style.includes('.portfolio-card__media--emroofingandconstruction'), 'The portfolio styles should support the E&M Roofing & Construction natural card.');
assert(style.includes('@media(max-width:700px)') && style.includes('.portfolio-card__media--emroofingandconstruction .portfolio-card__img--second{display:block'), 'The card should use the mobile reference rendering on small screens.');
assert(templateCss.includes('.project-template__gallery--emroofingandconstruction:not(.project-gallery)') && templateCss.includes('object-fit:initial'), 'The no-JS gallery should preserve natural image proportions.');
assert(galleryCss.includes('.project-template__gallery--emroofingandconstruction.project-gallery--natural .project-gallery__stage') && galleryCss.includes('max-height:none'), 'The enhanced gallery should show full reference screens without an internal fixed-height frame.');
assert(!project.includes('/raw/') && !card.includes('/raw/'), 'The final portfolio should use optimized WebPs rather than raw captures.');

const orders = cards.map((item) => Number(item[2]));
assert.equal(new Set(orders).size, orders.length, 'Portfolio recency order values should be unique.');
assert.equal(Math.max(...orders), 32, 'E&M Roofing & Construction should have the highest recency rank.');

console.log('E&M Roofing & Construction Framer website-developer role, live link, ten labeled reference renderings, natural image fitting, responsive card and shared gallery verified.');
