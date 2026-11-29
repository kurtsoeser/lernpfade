const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const errors = [];

function fail(message) {
  errors.push(message);
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(function (entry) {
    if (['.git', 'dist', 'node_modules'].includes(entry.name)) return [];
    var location = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(location) : location;
  });
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function checkLocalReferences(file, text) {
  for (var match of text.matchAll(/(?:src|href)="([^"]+)"/g)) {
    var raw = match[1];
    if (!raw || /^(?:https?:|mailto:|data:|#|javascript:)/i.test(raw)) continue;
    var target = raw.split('#')[0].split('?')[0];
    var resolved = path.resolve(path.dirname(file), decodeURIComponent(target));
    if (!fs.existsSync(resolved)) {
      fail(relative(file) + ': missing local target ' + raw);
    }
  }
}

function loadRegistry() {
  var sandbox = {
    window: {},
    document: {},
    console: console
  };
  vm.createContext(sandbox);
  vm.runInContext(
    fs.readFileSync(path.join(root, 'js', 'lernpfade-registry.js'), 'utf8'),
    sandbox
  );
  return sandbox.window.LernpfadeRegistry;
}

var registry = loadRegistry();
var allowedStatuses = new Set(['planned', 'in_progress', 'complete']);
var paths = [];

registry.chapters.forEach(function (chapter) {
  (chapter.subchapters || [chapter]).forEach(function (leaf) {
    (leaf.paths || []).forEach(function (entry) {
      paths.push({ chapter: leaf, entry: entry });
    });
  });
});

paths.forEach(function (item) {
  if (!allowedStatuses.has(item.entry.status)) {
    fail(item.entry.id + ': invalid or missing status');
  }
  var file = path.join(root, ...item.chapter.pathSegment.split('/'), item.entry.href);
  if (!fs.existsSync(file)) {
    fail(item.entry.id + ': missing registered file ' + relative(file));
    return;
  }
  var html = fs.readFileSync(file, 'utf8');
  checkLocalReferences(file, html);
  [
    'shared/css/lernpfade-layout.css',
    'shared/css/lernpfade-nav.css',
    'shared/js/lernpfade-navigation.js',
    'shared/js/lernpfade-history.js',
    'shared/js/lernpfade-number-parser.js',
    'shared/js/lernpfade-progress.js',
    'shared/js/lernpfade-tabs.js',
    'shared/js/lernpfade-quiz.js'
  ].forEach(function (sharedTarget) {
    if (!html.includes(path.relative(path.dirname(file), path.join(root, sharedTarget)).split(path.sep).join('/'))) {
      fail(item.entry.id + ': missing shared reference ' + sharedTarget);
    }
  });
});

walk(root)
  .filter(function (file) {
    return file.endsWith('.html');
  })
  .forEach(function (file) {
    checkLocalReferences(file, fs.readFileSync(file, 'utf8'));
  });

walk(path.join(root, 'shared', 'css'))
  .filter(function (file) {
    return file.endsWith('.css');
  })
  .forEach(function (file) {
    var css = fs.readFileSync(file, 'utf8');
    for (var match of css.matchAll(/@import\s+url\(['"]([^'"]+)['"]\)/g)) {
      var target = match[1];
      if (/^https?:/.test(target)) continue;
      if (!fs.existsSync(path.resolve(path.dirname(file), target))) {
        fail(relative(file) + ': missing CSS import ' + target);
      }
    }
  });

var dynamicInvestment = registry.pathById('fin-dyn-inv');
if (!dynamicInvestment || dynamicInvestment.path.status !== 'complete') {
  fail('fin-dyn-inv: dynamic investment calculation must be complete');
}
if (
  dynamicInvestment &&
  dynamicInvestment.path.description.toLowerCase().includes('inhalt wird ergänzt')
) {
  fail('fin-dyn-inv: stale placeholder text in registry description');
}

['s6-diff-grund', 's6-ableitungen', 's6-integral'].forEach(function (id) {
  var item = registry.pathById(id);
  if (!item || item.path.status !== 'in_progress') {
    fail(id + ': placeholder must be marked in_progress');
  }
});

[
  'Wahrscheinlichkeitsrechnung/css/normalverteilung-lernpfad.css',
  'Wahrscheinlichkeitsrechnung/css/lernpfade-nav.css',
  'Wahrscheinlichkeitsrechnung/js/lernpfade-nav.js'
].forEach(function (obsolete) {
  if (fs.existsSync(path.join(root, obsolete))) {
    fail(obsolete + ': obsolete probability-specific shared asset still exists');
  }
});

walk(root).forEach(function (file) {
  if (path.basename(file) === 'lernpfad-platzhalter-app.js') {
    fail(relative(file) + ': obsolete placeholder script still exists');
  }
});

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

var counts = paths.reduce(function (result, item) {
  result[item.entry.status] = (result[item.entry.status] || 0) + 1;
  return result;
}, {});
console.log(
  'OK: ' +
    paths.length +
    ' registered learning paths (' +
    counts.complete +
    ' complete, ' +
    counts.in_progress +
    ' in progress, ' +
    counts.planned +
    ' planned); local references valid.'
);
