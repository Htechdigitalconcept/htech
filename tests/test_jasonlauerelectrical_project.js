const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/jasonlauerelectrical.html'), 'utf8');
const liveUrl = 'https://www.jasonlauerelectrical.com/index.html';
const cards = [...portfolio.matchAll(/<article\b([^>]*data-project-order="(\d+)"[^>]*)>([\s\S]*?)<\/article>/g)];
const jasonCards = cards.filter((card) => card[0].includes('projects/jasonlauerelectrical.html'));

assert.equal(jasonCards.length, 1, 'Jason Lauer Electrical should have exactly one portfolio card.');
const card = jasonCards[0][0];
assert(card.includes('data-cat="design"'), 'Jason Lauer Electrical should sit with the website projects.');
assert(card.includes('data-project-order="31"'), 'Jason Lauer Electrical should retain portfolio order 31 after the newer E&M Roofing & Construction entry.');
assert(card.includes('data-project-category-key="local-services"'), 'Jason Lauer Electrical should use local-services taxonomy.');
assert(card.includes('data-project-tags="website,framer,local-services,electrical,cabot,pennsylvania,residential,commercial"'), 'Jason Lauer Electrical should include Framer and electrical related-project tags.');
assert(card.includes('Framer website developer project'), 'The card should identify the Framer website-developer work.');
assert(card.includes('Website developer project'), 'The card should state the website developer project role.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live website.');
assert(project.includes(`href="${liveUrl}"`), 'The case study should link to the live website.');
assert(project.includes('<span>Platform</span><span>Framer</span>'), 'The case study should identify Framer as the platform.');
assert(project.includes('<span>Role</span><span>Website developer</span>'), 'The case study should identify the website developer role.');
assert(project.includes('data-project-gallery'), 'The Jason Lauer Electrical case study should use the shared gallery.');
assert(project.includes('data-gallery-display="natural"'), 'The Jason Lauer Electrical gallery should preserve natural image proportions.');
assert(project.includes('../assets/css/project-gallery.css'), 'The Jason Lauer Electrical case study should load shared gallery styles.');
assert(project.includes('../assets/js/project-gallery.js'), 'The Jason Lauer Electrical case study should load shared gallery behavior.');
assert(project.includes('data-related-projects') && project.includes('related-projects.js'), 'The Jason Lauer Electrical case study should include related work.');
assert(project.includes('Reference rendering') && project.includes('not live captures'), 'The case study should clearly label its reference renderings.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
assert(!card.includes('Live desktop capture') && !card.includes('Live mobile capture'), 'Reference renderings must not be described as live captures.');
assert(!project.includes('Live desktop capture') && !project.includes('Live mobile capture'), 'The case study must not describe reference renderings as live captures.');
assert(project.toLowerCase().includes('site-attributed'), 'Public reviews should remain attributed to the website.');
assert(project.includes('source implementation was not independently verified'), 'The Framer classification and source-implementation limitation should be explicit.');

const views = ['home', 'services', 'about', 'reviews', 'contact'];
for (const view of views) {
  for (const device of ['desktop', 'mobile']) {
    const image = `jasonlauerelectrical-${device}-${view}.webp`;
    assert(project.includes(`../images/jasonlauerelectrical/${image}`), `Reference rendering should be used in the case study: ${image}`);
    assert(card.includes(`images/jasonlauerelectrical/${image}`), `Reference rendering should be used in the portfolio popup: ${image}`);
    const file = path.join(root, 'images/jasonlauerelectrical', image);
    assert(fs.existsSync(file), `Missing optimized reference rendering: ${image}`);
    assert(fs.statSync(file).size < 150_000, `Reference rendering should be optimized: ${image}`);
  }
}
const gallery = card.match(/data-project-gallery="([^"]+)"/);
const descriptions = card.match(/data-project-gallery-alt="([^"]+)"/);
assert(gallery && descriptions, 'The Jason Lauer Electrical card should provide popup gallery descriptions.');
assert.equal(gallery[1].split('|').length, 10, 'The Jason Lauer Electrical popup should include ten reference renderings.');
assert.equal(gallery[1].split('|').length, descriptions[1].split('|').length, 'Every gallery image should have matching alt text.');
assert(new Set(gallery[1].split('|')).size === 10, 'The Jason Lauer Electrical popup should contain ten unique images.');
assert(card.includes('data-project-image-fit="natural"'), 'The Jason Lauer Electrical popup should preserve natural image proportions.');
assert(card.includes('portfolio-card__media--jasonlauerelectrical'), 'The card should use its natural-aspect display mode.');

const style = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
const templateCss = fs.readFileSync(path.join(root, 'assets/css/project-template.css'), 'utf8');
const galleryCss = fs.readFileSync(path.join(root, 'assets/css/project-gallery.css'), 'utf8');
assert(style.includes('.portfolio-card__media--jasonlauerelectrical'), 'The portfolio styles should support the Jason Lauer Electrical natural card.');
assert(style.includes('@media(max-width:700px)') && style.includes('.portfolio-card__media--jasonlauerelectrical .portfolio-card__img--second{display:block'), 'The card should use the mobile reference rendering on small screens.');
assert(templateCss.includes('.project-template__gallery--jasonlauerelectrical:not(.project-gallery)') && templateCss.includes('object-fit:initial'), 'The no-JS gallery should preserve natural image proportions.');
assert(galleryCss.includes('.project-template__gallery--jasonlauerelectrical.project-gallery--natural .project-gallery__stage') && galleryCss.includes('max-height:none'), 'The enhanced gallery should show full reference screens without an internal fixed-height frame.');
assert(!project.includes('/raw/') && !card.includes('/raw/'), 'The final portfolio should use optimized WebPs rather than raw captures.');

console.log('Jason Lauer Electrical Framer website-developer role, live link, ten labeled reference renderings, natural image fitting, responsive card and shared gallery verified.');
