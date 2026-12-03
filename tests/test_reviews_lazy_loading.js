const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
for (const page of ['index.html', 'contact.html']) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  assert(!html.includes('assets/js/reviews-widget.js'), `${page} should not depend on the expired review widget provider.`);
  assert(!html.includes('cdn.trustindex.io/loader.js'), `${page} should not request the expired Trustindex script.`);
  for (const reviewer of ['Clement Ogunjimi', 'Aina Oyinkansola', 'Abdulazeez Toyese', 'Heather Yates', 'Abisola Shittu', 'Mohammed Idi', 'Samsudeen Afeez']) {
    assert(html.includes(reviewer), `${page} should show the supplied Google review from ${reviewer}.`);
  }
  assert(html.includes('★★★★★') && html.includes('★★★★☆'), `${page} should retain the supplied five-star and four-star ratings.`);
  assert((html.match(/class="review-card reveal/g) || []).length === 7, `${page} should render all seven supplied reviews.`);
  assert(html.includes('https://share.google/33sU2PdEsy0GGUZn7'), `${page} should link readers to Google reviews.`);
}
const styles = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
assert(styles.includes('.reviews__cards{display:flex'), 'Review cards should use the horizontal carousel track.');
assert(styles.includes('.reviews__slider{overflow:hidden'), 'The review carousel should clip cards outside the slide viewport.');
const script = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
assert(script.includes('Google reviews: responsive, infinitely looping carousel'), 'The homepage and Contact page should initialize the infinite review carousel.');
assert(script.includes('Show previous reviews') && script.includes('Show next reviews'), 'The carousel should include accessible navigation controls.');
assert(script.includes('}, 2800)'), 'The carousel should automatically advance every 2.8 seconds.');
assert(!script.includes("slider.addEventListener('mouseenter'"), 'The carousel should continue auto-scrolling while the pointer is over it.');
console.log('Both supplied Google reviews render locally without the expired Trustindex subscription.');
