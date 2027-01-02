'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

for (const page of [
  'chrome-sfmc-ux-tools',
  'eslint-plugin-mcdev',
  'eslint-plugin-sfmc',
  'mcdev',
  'mcdev-pipeline-builder',
  'mcp-server-mcdev',
  'mcp-server-sfmc',
  'prettier-plugin-sfmc',
  'sfmc-dataloader',
  'sql-converter',
  'vscode-mso-conditionals',
  'vscode-sfmc-devtools',
  'vscode-sfmc-extension-pack',
  'vscode-sfmc-extension-pack-expanded',
  'vscode-sfmc-language',
]) {
  test(`${page} shows its logo on its page and in the list of tools`, () => {
    const logo = /^logo: (\/assets\/images\/logos\/[\w-]+\.(?:svg|png))$/m.exec(
      read(`tools/${page}/index.md`),
    )[1];
    assert.ok(fs.existsSync(path.join(root, logo)));
    // a page can have several cards that link to its parts, such as /tools/sfmc-dataloader/#cli
    const cards = read('tools/index.md')
      .split('<a class="tool-card" ')
      .filter((card) => card.startsWith(`href="/tools/${page}/`));
    assert.ok(cards.length > 0);
    for (const card of cards) {
      assert.ok(card.split('</a>')[0].includes(`src="${logo}"`));
    }
  });
}
