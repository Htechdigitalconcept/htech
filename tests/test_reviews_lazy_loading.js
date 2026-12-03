const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
for (const page of ['index.html', 'contact.html']) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  assert(!html.includes('assets/js/reviews-widget.js'), `${page} should not depend on the expired review widget provider.`);
  assert(!html.includes('cdn.trustindex.io/loader.js'), `${page} should not request the expired Trustindex script.`);
  assert(html.includes('Clement Ogunjimi') && html.includes('Aina Oyinkansola'), `${page} should show both supplied Google reviews.`);
  assert(html.includes('★★★★★'), `${page} should retain both five-star ratings.`);
  assert(html.includes('https://share.google/33sU2PdEsy0GGUZn7'), `${page} should link readers to Google reviews.`);
}
const styles = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
assert(styles.includes('.reviews__cards{display:grid'), 'Static review cards should use the site layout.');
console.log('Both supplied Google reviews render locally without the expired Trustindex subscription.');
