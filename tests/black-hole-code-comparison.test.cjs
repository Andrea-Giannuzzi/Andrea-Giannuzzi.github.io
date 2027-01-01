const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// black-hole-simulator.js is a page module: a minimal document lets it load
// without running its DOMContentLoaded initialization.
const context = vm.createContext({ window: {}, document: { addEventListener() {} }, console });
for (const file of ['black-hole-physics.js', 'black-hole-simulation.js', 'content.js', 'black-hole-simulator.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js', file), 'utf8'), context);
}
const comparison = context.window.BlackHoleCodeComparison;
const page = fs.readFileSync(path.join(__dirname, '../black-hole-simulator.html'), 'utf8');

test('Every compared code has its source and its Italian and English cells', () => {
  assert.deepEqual(Array.from(comparison, ({ id }) => id), ['thisCode', 'einsteinpy', 'gyoto', 'geokerr', 'gray2', 'raptor']);
  for (const { id, name, url, source } of comparison) {
    assert.ok(source.label && source.url, `${id}: source`);
    if (id !== 'thisCode') assert.ok(name && /^https:\/\//.test(url) && /^https:\/\//.test(source.url), `${id}: name and links`);
  }
  for (const language of ['it', 'en']) {
    const { columns, rows, tableLabel } = context.window.PORTFOLIO_CONTENT[language].blackHoleSimulator.codeComparison;
    const cells = ['integration', 'coordinates', 'shadow', 'kerrNewman'];
    for (const key of ['code', ...cells]) assert.ok(columns[key], `${language}: columns.${key}`);
    assert.ok(tableLabel && rows.thisCode.name, language);
    assert.deepEqual(Object.keys(rows), Array.from(comparison, ({ id }) => id), `${language}: one row per code`);
    for (const [id, row] of Object.entries(rows)) {
      for (const key of ['meta', ...cells]) assert.ok(row[key], `${language}: rows.${id}.${key}`);
    }
  }
});

test('The page asks for error reports at the top, with an address that opens the mail program', () => {
  const hero = page.match(/<section class="simulator-hero[\s\S]*?<\/section>/)[0];
  // The address stays outside the translated span: applying a language replaces the span's text.
  assert.match(hero, /<span data-i18n="blackHoleSimulator\.reportErrors">[^<]+<\/span> <a href="mailto:([^"]+)">\1<\/a>/);
  for (const language of ['it', 'en']) {
    assert.ok(context.window.PORTFOLIO_CONTENT[language].blackHoleSimulator.reportErrors, language);
  }
});
