'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

for (const page of [
  'eslint-plugin-mcdev',
  'eslint-plugin-sfmc',
  'mcp-server-mcdev',
  'mcp-server-sfmc',
  'prettier-plugin-sfmc',
  'vscode-mso-conditionals',
]) {
  test(`${page} shows its logo on its page and in the list of tools`, () => {
    const logo = /^logo: (\/assets\/images\/logos\/[\w-]+\.svg)$/m.exec(
      read(`tools/${page}/index.md`),
    )[1];
    assert.ok(fs.existsSync(path.join(root, logo)));
    const card = read('tools/index.md').split(`href="/tools/${page}/">`)[1].split('</a>')[0];
    assert.ok(card.includes(`src="${logo}"`));
  });
}
