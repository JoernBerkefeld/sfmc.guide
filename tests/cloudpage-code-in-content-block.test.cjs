/**
 * Structure checks for the page "CloudPages that are easy to deploy".
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const slug = 'cloudpage-code-in-content-block';

test('cloudpage code block page: permalink, navigation and hub', () => {
  const page = read(`engagement/${slug}/index.md`);
  assert.ok(page.startsWith('---\n'), 'front matter starts the file (no BOM, LF)');
  assert.ok(!page.includes('\r'), 'LF only');
  assert.match(page, new RegExp(`^permalink: /engagement/${slug}/$`, 'm'));
  assert.ok(read('_data/navigation.yml').includes(`url: /engagement/${slug}/`), 'in navigation');
  assert.ok(read('engagement/index.md').includes(`(/engagement/${slug}/)`), 'on the Engagement hub');
});

test('cloudpage code block page: internal links point at existing pages', () => {
  const page = read(`engagement/${slug}/index.md`);
  const links = [...page.matchAll(/\]\((\/[a-z0-9/-]+\/)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 0, 'has internal links');
  for (const link of links) {
    assert.ok(fs.existsSync(path.join(root, link, 'index.md')), `${link} exists`);
  }
});

test('cloudpage code block page: the journey tool pages link back to it', () => {
  const setup = read('_includes/journey-tools/setup.md');
  assert.ok(setup.includes(`(/engagement/${slug}/)`), 'setup include links to the pattern page');
});
