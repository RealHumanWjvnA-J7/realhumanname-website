'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const siteRoot = path.join(root, 'site');

// The games live in their own repo (Sketchbook0.5); this repo is only the
// website/hub. Point SKETCHBOOK_REPO at that checkout, or keep it as a
// sibling directory next to this repo (../Sketchbook-master by default).
const sketchbookRoot = path.resolve(
  process.env.SKETCHBOOK_REPO || path.join(root, '..', 'Sketchbook-master')
);

if (process.argv.includes('--build')) {
  console.log('Building Sketchbook in ' + sketchbookRoot + ' …');
  execSync('npm run build', { cwd: sketchbookRoot, stdio: 'inherit' });
}

const required = [
  path.join(sketchbookRoot, 'index.html'),
  path.join(sketchbookRoot, 'favicon.ico'),
  path.join(sketchbookRoot, 'build', 'sketchbook.min.js'),
  path.join(sketchbookRoot, 'build', 'assets'),
  path.join(sketchbookRoot, 'external', 'fpc-web', 'index.html'),
];
const missing = required.filter((p) => !fs.existsSync(p));
if (missing.length > 0) {
  console.error('Missing Sketchbook build artifacts (run `npm run deploy:firebase` here, which builds first with --build):');
  missing.forEach((p) => console.error('  ' + p));
  process.exit(1);
}

// Sketchbook at /projects/Sketchbook0.5/
const projectRoot = path.join(siteRoot, 'projects', 'Sketchbook0.5');
fs.rmSync(projectRoot, { recursive: true, force: true });
fs.mkdirSync(path.join(projectRoot, 'build', 'assets'), { recursive: true });
fs.copyFileSync(path.join(sketchbookRoot, 'index.html'), path.join(projectRoot, 'index.html'));
fs.copyFileSync(path.join(sketchbookRoot, 'favicon.ico'), path.join(projectRoot, 'favicon.ico'));
fs.copyFileSync(
  path.join(sketchbookRoot, 'build', 'sketchbook.min.js'),
  path.join(projectRoot, 'build', 'sketchbook.min.js')
);
fs.cpSync(path.join(sketchbookRoot, 'build', 'assets'), path.join(projectRoot, 'build', 'assets'), {
  recursive: true,
});
console.log('Prepared Firebase site at ' + path.relative(root, projectRoot));

// FPC at /projects/fpc-web/ (vendored build output from the Sketchbook repo).
const fpcRoot = path.join(siteRoot, 'projects', 'fpc-web');
fs.rmSync(fpcRoot, { recursive: true, force: true });
fs.cpSync(path.join(sketchbookRoot, 'external', 'fpc-web'), fpcRoot, { recursive: true });
console.log('Prepared Firebase site at ' + path.relative(root, fpcRoot));

// Unofficial community mod page for Project C.A.R.L. at /projects/carl-community-mod/.
const carlSource = path.join(sketchbookRoot, 'external', 'carl-community-mod');
const carlRoot = path.join(siteRoot, 'projects', 'carl-community-mod');
if (fs.existsSync(path.join(carlSource, 'index.html'))) {
  fs.rmSync(carlRoot, { recursive: true, force: true });
  fs.cpSync(carlSource, carlRoot, { recursive: true });
  console.log('Prepared Firebase site at ' + path.relative(root, carlRoot));
} else {
  console.warn('Mod page missing at ' + carlSource + ' — skipping carl-community-mod.');
}
