const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/nelladelice.html'), 'utf8');
const liveUrl = 'https://nelladelice.fr/';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const card = cards.find((block) => block.includes('projects/nelladelice.html'));

assert(card, 'Nella Délice should be listed in the portfolio.');
assert(card.includes('data-cat="design"'), 'Nella Délice should sit with the website projects.');
assert(card.includes('data-project-order="30"'), 'Nella Délice should retain portfolio order 30 after the newer Jason Lauer Electrical entry.');
assert(card.includes('data-project-category-key="ecommerce"'), 'Nella Délice should use an e-commerce taxonomy.');
assert(card.includes('data-project-tags="website,framer,ecommerce,food-and-beverage,hazelnut,pistachio,professional,delivery"'), 'Nella Délice should include Framer and food-related related-project tags.');
assert(card.includes('Freelance Framer website'), 'The card should identify the freelance Framer website work.');
assert(card.includes('I developed a responsive Framer website'), 'The card should state the developer role and solution.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live website.');
assert(project.includes(`href="${liveUrl}"`), 'The case study should link to the live website.');
assert(project.includes('data-project-gallery'), 'The Nella Délice case study should use the shared gallery.');
assert(project.includes('data-gallery-display="natural"'), 'The Nella Délice gallery should preserve natural image proportions.');
assert(project.includes('../assets/css/project-gallery.css'), 'The Nella Délice case study should load shared gallery styles.');
assert(project.includes('../assets/js/project-gallery.js'), 'The Nella Délice case study should load shared gallery behavior.');
assert(project.includes('data-related-projects') && project.includes('related-projects.js'), 'The Nella Délice case study should include related work.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
for (const feature of ['nelladelice', 'framer', 'website developer', 'hazelnut', 'pistachio', 'palm oil', 'professional', 'france', 'european union', 'news', 'developer solution', 'developed']) {
  assert(project.toLowerCase().includes(feature), `The case study should describe: ${feature}.`);
}
assert(project.includes('<span>Platform</span><span>Framer</span>'), 'The case study should identify Framer as the platform.');
assert(project.includes('<span>Role</span><span>Freelance website developer</span>'), 'The case study should identify the freelance website developer role.');
assert(project.includes('<span>Developer solution</span>'), 'The case study should include a dedicated developer solution.');
assert(!project.toLowerCase().includes('wordpress'), 'The Nella Délice project should not be presented as WordPress work.');

const views = ['home', 'products', 'recipe', 'professional', 'news'];
for (const view of views) {
  for (const device of ['desktop', 'mobile']) {
    const image = `nelladelice-${device}-${view}.webp`;
    assert(project.includes(`../images/nelladelice/${image}`), `Screenshot should be used in the case study: ${image}`);
    assert(card.includes(`images/nelladelice/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
    const file = path.join(root, 'images/nelladelice', image);
    assert(fs.existsSync(file), `Missing optimized live capture: ${image}`);
    assert(fs.statSync(file).size < 150_000, `Screenshot should be optimized: ${image}`);
  }
}
const gallery = card.match(/data-project-gallery="([^"]+)"/);
const descriptions = card.match(/data-project-gallery-alt="([^"]+)"/);
assert(gallery && descriptions, 'The Nella Délice card should provide popup gallery descriptions.');
assert.equal(gallery[1].split('|').length, 10, 'The Nella Délice popup should include ten live-site screenshots.');
assert.equal(gallery[1].split('|').length, descriptions[1].split('|').length, 'Every Nella Délice gallery image should have matching alt text.');
assert(new Set(gallery[1].split('|')).size === 10, 'The Nella Délice popup should contain ten unique screenshots.');
assert(card.includes('data-project-image-fit="natural"'), 'The Nella Délice popup should preserve natural image proportions.');
assert(card.includes('portfolio-card__media--nelladelice'), 'The Nella Délice card should use its natural-aspect display mode.');
const style = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
const templateCss = fs.readFileSync(path.join(root, 'assets/css/project-template.css'), 'utf8');
const galleryCss = fs.readFileSync(path.join(root, 'assets/css/project-gallery.css'), 'utf8');
assert(style.includes('.portfolio-card__media--nelladelice'), 'The portfolio styles should support the Nella Délice natural card.');
assert(style.includes('@media(max-width:700px)') && style.includes('.portfolio-card__media--nelladelice .portfolio-card__img--second{display:block'), 'The Nella Délice card should use the mobile capture on small screens.');
assert(templateCss.includes('.project-template__gallery--nelladelice:not(.project-gallery)') && templateCss.includes('object-fit:initial'), 'The no-JS Nella Délice gallery should preserve natural image proportions.');
assert(galleryCss.includes('.project-template__gallery--nelladelice.project-gallery--natural .project-gallery__stage') && galleryCss.includes('max-height:none'), 'The Nella Délice gallery should show the full phone capture without an internal fixed-height frame.');
assert(!project.includes('/raw/') && !card.includes('/raw/'), 'The final portfolio should use optimized WebPs rather than raw captures.');

console.log('Nella Délice Framer website developer role, developer solution, ten natural-aspect live screenshots, responsive portfolio card, live link, case study and shared gallery verified.');
