const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/campus-planner.html'), 'utf8');
const liveUrl = 'https://campuscgp.vercel.app/';
const githubUrl = 'https://github.com/Htechdigitalconcept/campus-planner';
const card = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]).find((block) => block.includes('projects/campus-planner.html'));

assert(card, 'Campus CGPA Planner should be listed in the portfolio.');
assert(card.includes('data-cat="development"'), 'Campus CGPA Planner should sit with the digital products.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live app.');
assert(portfolio.includes('<b>07 projects'), 'The digital products count should include Campus CGPA Planner.');
assert(project.includes(`href="${liveUrl}"`) && project.includes(`href="${githubUrl}"`), 'The case study should link to the live app and its source.');
for (const feature of ['CGPA calculator', 'grade predictor', 'timetable generator', '75% exam-eligibility', 'React 19', 'Supabase', 'Capacitor', 'row-level security']) {
  assert(project.includes(feature), `The case study should describe ${feature}.`);
}
assert(project.includes('demo data'), 'The case study should say that its screenshots use demo data.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
for (const image of fs.readdirSync(path.join(root, 'images/campus-planner'))) {
  assert(project.includes(`../images/campus-planner/${image}`), `Screenshot should be used in the case study: ${image}`);
  assert(card.includes(`images/campus-planner/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
  assert(fs.statSync(path.join(root, 'images/campus-planner', image)).size < 200_000, `Screenshot should be optimized: ${image}`);
}
console.log('Campus CGPA Planner portfolio card, case study, links and screenshots verified.');
