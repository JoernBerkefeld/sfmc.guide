'use strict';

/**
 * Journey Tools pages (/engagement/journey-contacts/, /engagement/journey-failed-sends/)
 * and the code they embed from _includes/journey-tools/.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

const PAGES = [
  { slug: 'journey-contacts', toolKey: 'JourneyTools_JourneyLookup', toolFile: 'journey-lookup.html' },
  { slug: 'journey-failed-sends', toolKey: 'JourneyTools_FailedSends', toolFile: 'failed-sends.html' },
];
const CODE_FILES = ['lib.html', 'client.html', 'journey-lookup.html', 'failed-sends.html'];

test('journey tools: pages have their permalink and are linked from nav and hub', () => {
  const nav = read('_data/navigation.yml');
  const hub = read('engagement/index.md');
  for (const { slug, toolKey, toolFile } of PAGES) {
    const page = read(`engagement/${slug}/index.md`);
    assert.ok(page.startsWith('---\n'), `${slug}: front matter starts the file (no BOM, LF)`);
    assert.match(page, new RegExp(`^permalink: /engagement/${slug}/$`, 'm'));
    assert.ok(nav.includes(`url: /engagement/${slug}/`), `${slug}: in navigation`);
    assert.ok(hub.includes(`(/engagement/${slug}/)`), `${slug}: on the Engagement hub`);
    assert.ok(
      page.includes(`{% include journey-tools/setup.md tool_key="${toolKey}" tool_file="${toolFile}" %}`),
      `${slug}: embeds the shared setup chapter with its own tool block`
    );
  }
});

test('journey tools: embedded code is shielded from Liquid and holds no secrets', () => {
  for (const file of CODE_FILES) {
    const code = read(`_includes/journey-tools/${file}`);
    assert.ok(code.startsWith('{% raw %}'), `${file}: starts with raw`);
    assert.ok(code.trimEnd().endsWith('{% endraw %}'), `${file}: ends with endraw`);
    assert.equal(code.split('{% endraw %}').length, 2, `${file}: exactly one endraw`);
    assert.ok(!code.includes('\r'), `${file}: LF only`);
    assert.ok(!code.includes('```'), `${file}: no code fence that would close the block early`);
    assert.doesNotMatch(code, /[0-9a-f]{24,}/i, `${file}: no long hex string`);
    assert.doesNotMatch(code, /[A-Za-z0-9]{32,}/, `${file}: no long token-like string`);
  }
  const lib = read('_includes/journey-tools/lib.html');
  assert.match(lib, /webClientId: '__JT_WEB_CLIENT_ID__',\s+webClientSecret: '__JT_WEB_CLIENT_SECRET__',/);
  assert.match(lib, /s2sClientSecret: '__JT_S2S_CLIENT_SECRET__'/);
});

test('journey tools: tool blocks load the shared blocks by the documented keys', () => {
  for (const { toolFile } of PAGES) {
    const code = read(`_includes/journey-tools/${toolFile}`);
    // the formatter decides on spacing and quote style of the AMPscript
    assert.match(code, /%%=\s*ContentBlockByKey\(["']JourneyTools_Lib["']\)\s*=%%/);
    assert.match(code, /%%=\s*ContentBlockByKey\(["']JourneyTools_Client["']\)\s*=%%/);
    assert.ok(code.includes('jtRun();'));
  }
});
