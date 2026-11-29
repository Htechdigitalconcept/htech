const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
for (const page of ['index.html', 'portfolio.html']) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  const dialog = (html.match(/<dialog class="project-dialog"[\s\S]*?<\/dialog>/) || ['',''])[0];
  assert(dialog, `${page} should include its project overview dialog.`);
  for (const selector of ['data-dialog-live-preview', 'data-dialog-live', 'data-live-back', 'data-live-open', 'data-live-frame']) {
    assert(dialog.includes(selector), `${page} project dialog should include ${selector}.`);
  }
}
console.log('Homepage and portfolio project dialogs share all preview controls and hooks.');
