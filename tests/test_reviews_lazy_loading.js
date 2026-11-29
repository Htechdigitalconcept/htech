const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const loader = fs.readFileSync(path.join(root, 'assets/js/reviews-widget.js'), 'utf8');
for (const page of ['index.html', 'contact.html']) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  assert(html.includes('assets/js/reviews-widget.js'), `${page} should use the deferred local review loader.`);
  assert(!html.includes('cdn.trustindex.io/loader.js'), `${page} should not immediately request the Trustindex script.`);
}
assert(loader.includes('IntersectionObserver'), 'Reviews should load when their section approaches the viewport.');
assert(loader.includes("{ rootMargin: '700px 0px' }"), 'Reviews should preload shortly before they scroll into view.');
assert(loader.includes('dataset.loaderRequested'), 'Review loader should only be added once.');
console.log('Review widget remains available and is deferred until near the viewport.');
