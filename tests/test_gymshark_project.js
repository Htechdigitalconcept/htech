const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/gymshark.html'), 'utf8');
const liveUrl = 'https://www.gymshark.com/';
assert(portfolio.includes('projects/gymshark.html'), 'Gymshark should have a portfolio case study.');
assert(portfolio.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live storefront.');
assert(project.includes(liveUrl), 'The case study should link to the live storefront.');
assert(portfolio.includes('src="images/gymshark/gymshark-laptop-cover.jpg"'), 'The portfolio card should use the supplied laptop mockup as its cover.');
assert(project.includes('src="../images/gymshark/gymshark-laptop-cover.jpg"'), 'The case study should feature the supplied laptop mockup as its hero image.');
assert(project.includes('Campaigns') && project.includes('product discovery'), 'The case study should describe its e-commerce focus.');
for (const image of ['gymshark-laptop-cover.jpg', 'gymshark-desktop.jpg', 'gymshark-full-page.jpg', 'gymshark-mobile-hero.jpg', 'gymshark-mobile-products.jpg']) {
  assert(fs.existsSync(path.join(root, 'images/gymshark', image)), `Missing Gymshark screenshot: ${image}`);
  assert(project.includes(image) || portfolio.includes(image), `Screenshot should be used in the portfolio or case study: ${image}`);
}
console.log('Gymshark e-commerce portfolio card, case study, live link and supplied screenshots verified.');
