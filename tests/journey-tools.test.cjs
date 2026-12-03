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

/** The icon of sfmc.guide as the tool pages carry it: written into the page, not loaded. */
const SITE_ICON =
  'data:image/svg+xml;base64,' +
  fs.readFileSync(path.join(ROOT, 'assets/favicon.svg')).toString('base64');

const PAGES = [
  {
    slug: 'journey-contacts',
    toolKey: 'JourneyTools_JourneyLookup',
    toolFile: 'journey-lookup.html',
  },
  {
    slug: 'journey-failed-sends',
    toolKey: 'JourneyTools_FailedSends',
    toolFile: 'failed-sends.html',
  },
];
const CODE_FILES = [
  'lib.html',
  'client.html',
  'journey-lookup.html',
  'failed-sends.html',
  'journey-lookup-bundle.html',
  'failed-sends-bundle.html',
];
const DOWNLOADS = 'assets/downloads/journey-tools';

test('journey tools: pages have their permalink and are linked from nav and hub', () => {
  const nav = read('_data/navigation.yml');
  const hub = read('engagement/index.md');
  for (const { slug, toolKey, toolFile } of PAGES) {
    const page = read(`engagement/${slug}/index.md`);
    assert.ok(page.startsWith('---\n'), `${slug}: front matter starts the file (no BOM, LF)`);
    assert.match(page, new RegExp(`^permalink: /engagement/${slug}/$`, 'm'));
    assert.ok(nav.includes(`url: /engagement/${slug}/`), `${slug}: in navigation`);
    assert.ok(hub.includes(`(/engagement/${slug}/)`), `${slug}: on the Engagement hub`);
    const parts = ['get', 'more'].map((part) =>
      page.indexOf(
        `{% include journey-tools/setup.md part="${part}" tool_key="${toolKey}" tool_file="${toolFile}" %}`,
      ),
    );
    assert.ok(parts[0] > 0, `${slug}: embeds the "get the tool" chapter with its own tool block`);
    assert.ok(parts[1] > parts[0], `${slug}: the details come after "get the tool"`);
    assert.ok(
      page.indexOf('![') < parts[0] && page.lastIndexOf('![') < parts[0],
      `${slug}: the pictures come before the setup`,
    );
  }
});

test('journey tools: embedded code is shielded from Liquid and holds no secrets', () => {
  for (const file of CODE_FILES) {
    // the site icon is a long text by design; everything else is checked for secrets
    const code = read(`_includes/journey-tools/${file}`).replaceAll(SITE_ICON, '');
    assert.ok(code.startsWith('{% raw %}'), `${file}: starts with raw`);
    assert.ok(code.trimEnd().endsWith('{% endraw %}'), `${file}: ends with endraw`);
    assert.equal(code.split('{% endraw %}').length, 2, `${file}: exactly one endraw`);
    assert.ok(!code.includes('\r'), `${file}: LF only`);
    assert.ok(!code.includes('```'), `${file}: no code fence that would close the block early`);
    assert.doesNotMatch(code, /[0-9a-f]{24,}/i, `${file}: no long hex string`);
    assert.doesNotMatch(code, /[A-Za-z0-9]{32,}/, `${file}: no long token-like string`);
  }
  const lib = read('_includes/journey-tools/lib.html');
  assert.match(
    lib,
    /webClientId: '__JT_WEB_CLIENT_ID__',\s+webClientSecret: '__JT_WEB_CLIENT_SECRET__',/,
  );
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

test('journey tools: the one-piece version needs no other block', () => {
  for (const { toolFile } of PAGES) {
    const bundle = read(`_includes/journey-tools/${toolFile.replace('.html', '-bundle.html')}`);
    assert.doesNotMatch(
      bundle.replaceAll(/\/\*[\s\S]*?\*\//g, ''),
      /ContentBlockByKey\(["']JourneyTools_/,
      `${toolFile}: no shared block is loaded by key`,
    );
    assert.ok(bundle.includes('var jtConfig'), `${toolFile}: holds the server library`);
    assert.ok(
      bundle.includes('JT.call') || bundle.includes('JT ='),
      `${toolFile}: holds the browser helpers`,
    );
    assert.ok(bundle.includes('jtRun();'), `${toolFile}: holds the tool`);
    assert.equal(
      (bundle.match(/<script\b/g) || []).length,
      (bundle.match(/<script runat="server">/g) || []).length,
    );
  }
});

test('journey tools: setup offers the package and the one-piece code first, then the details', () => {
  const setup = read('_includes/journey-tools/setup.md');
  const order = [
    '### Get the tool',
    '#### Way A: the SFMC DevTools package',
    '#### Way B: one piece of code',
    'journey-tools/{{ bundle_file }}',
    '#### The login, for both ways',
    '### The mcdev package',
    '### The data extensions',
    '{% else %}',
    '### Using it',
    '### The code in three parts',
    'journey-tools/lib.html',
    '### How it works',
    '#### What was tested',
  ].map((needle) => {
    assert.equal(setup.split(needle).length, 2, `setup: "${needle}" exactly once`);
    return setup.indexOf(needle);
  });
  assert.deepEqual(
    [...order].sort((a, b) => a - b),
    order,
    'setup: chapters in this order',
  );
});

test('journey tools: the mcdev downloads match the field tables', () => {
  const setup = read('_includes/journey-tools/setup.md');
  for (const key of ['JourneyTools_Session', 'JourneyTools_Cache']) {
    const file = `${DOWNLOADS}/${key}.dataExtension-meta.json`;
    assert.ok(setup.includes(`(/${file})`), `${key}: download is linked`);
    const de = JSON.parse(read(file));
    assert.equal(de.CustomerKey, key);
    assert.equal(de.Name, key);
    assert.equal(de.IsSendable, false);
    assert.equal(de.DataRetentionPeriodLength, 1, `${key}: rows are kept for one day`);
    const table = setup.slice(setup.indexOf(`**\`${key}\`**`)).split('\n\n')[1];
    for (const field of de.Fields) {
      assert.equal(field.FieldType, 'Text');
      assert.match(
        table,
        new RegExp(
          String.raw`^\| \`${field.Name}\` \| ${field.MaxLength} \| ${field.IsPrimaryKey ? 'Primary key, required' : ''}`,
          'm',
        ),
        `${key}.${field.Name}: in the table with its length`,
      );
    }
    assert.equal(
      table.match(/^\| `/gm).length,
      de.Fields.length,
      `${key}: no extra field in the table`,
    );
  }
});

test('journey tools: the Not Sent import target is offered as an mcdev download', () => {
  const page = read('engagement/journey-failed-sends/index.md');
  const file = `${DOWNLOADS}/JourneyTools_NotSent.dataExtension-meta.json`;
  assert.ok(page.includes(`(/${file})`), 'download is linked on the failed sends page');
  const de = JSON.parse(read(file));
  assert.equal(de.CustomerKey, 'JourneyTools_NotSent');
  const names = de.Fields.map((field) => field.Name);
  // the columns the tool reads for the reason of a skipped send
  for (const column of ['SubscriberKey', 'SendID', 'EventDate', 'Reason']) {
    assert.ok(names.includes(column), `${column} is a field`);
    assert.ok(page.includes(`\`${column}\``), `${column} is named on the page`);
  }
  assert.ok(
    read('_includes/journey-tools/lib.html').includes("notSentDe: ''"),
    'the config ships without a Not Sent data extension',
  );
});

test('journey tools: the mcdev package holds everything but the CloudPage, and no secrets', async () => {
  const { packageFiles, toZip, MCDEV_ZIP } = await import(
    require('node:url').pathToFileURL(path.join(ROOT, 'scripts', 'build-code-samples.mjs')).href
  );
  const files = packageFiles();
  const names = files.map(([name]) => name);
  for (const expected of [
    'dataExtension/JourneyTools_Session.dataExtension-meta.json',
    'dataExtension/JourneyTools_Cache.dataExtension-meta.json',
    'dataExtension/JourneyTools_NotSent.dataExtension-meta.json',
    'dataExtract/JourneyTools_NotSent.dataExtract-meta.json',
    'fileTransfer/JourneyTools_NotSent_ftp.fileTransfer-meta.json',
    'fileTransfer/JourneyTools_NotSent_unzip.fileTransfer-meta.json',
    'importFile/JourneyTools_NotSent.importFile-meta.json',
    'automation/JourneyTools_NotSent.automation-meta.json',
    'asset/other/JourneyTools_Lib.asset-other-meta.html',
    'asset/other/JourneyTools_Lib.asset-other-meta.json',
    'asset/other/JourneyTools_FailedSends.asset-other-meta.html',
  ]) {
    assert.ok(names.includes(expected), `${expected} is in the package`);
  }
  assert.ok(
    fs.readFileSync(path.join(ROOT, DOWNLOADS, MCDEV_ZIP)).equals(toZip(files)),
    'the zip download is up to date',
  );
  for (const [name, content] of files) {
    const text = content.toString('utf8');
    assert.ok(!text.includes('\r'), `${name}: LF only`);
    assert.doesNotMatch(text, /[0-9a-f]{24,}/i, `${name}: no long hex string`);
    assert.doesNotMatch(
      text,
      /(created|modified|paused)(Name|By|Date)/,
      `${name}: no audit fields`,
    );
  }
  const text = (name) => files.find(([file]) => file === name)[1].toString('utf8');
  // only the Not Sent extract is switched on, and the automation is not started by a deploy
  const extract = JSON.parse(text('dataExtract/JourneyTools_NotSent.dataExtract-meta.json'));
  const on = extract.dataFields.filter((field) => field.type === 'bool' && field.value === 'True');
  assert.deepEqual(
    on.map((field) => field.name),
    ['ExtractNotSent'],
  );
  const automation = JSON.parse(text('automation/JourneyTools_NotSent.automation-meta.json'));
  assert.equal(automation.status, 'PausedSchedule');
  assert.deepEqual(
    automation.steps.map((step) => step.activities[0].r__type),
    ['dataExtract', 'fileTransfer', 'fileTransfer', 'importFile'],
  );
  const importFile = JSON.parse(text('importFile/JourneyTools_NotSent.importFile-meta.json'));
  assert.equal(importFile.destination.r__dataExtension_key, 'JourneyTools_NotSent');
  const setup = read('_includes/journey-tools/setup.md');
  assert.ok(setup.includes(`/${DOWNLOADS}/${MCDEV_ZIP}`), 'the package is linked in the setup');
  assert.ok(setup.includes('### The mcdev package'), 'the package has its own chapter');
});

test('tool pages: title names sfmc.guide and the site icon is written into the page', () => {
  const icon = SITE_ICON;
  const titles = {
    'code-samples/journey-tools/journey-lookup.html': 'SFMC Tools: Journey lookup | sfmc.guide',
    'code-samples/journey-tools/failed-sends.html': 'SFMC Tools: Failed journey sends | sfmc.guide',
    'code-samples/mobilepush/mobilepush-check-page.html':
      'SFMC Tools: MobilePush registration check | sfmc.guide',
  };
  for (const [file, title] of Object.entries(titles)) {
    assert.ok(read(file).includes(`<title>${title}</title>`), `${file}: title`);
  }
  // both journey tools take their head from the shared client block
  for (const file of [
    'code-samples/journey-tools/client.html',
    'code-samples/mobilepush/mobilepush-check-page.html',
  ]) {
    const code = read(file);
    assert.ok(code.includes(`href="${icon}"`), `${file}: icon matches assets/favicon.svg`);
    assert.doesNotMatch(
      code,
      /rel="icon"[^>]*href="https?:/,
      `${file}: icon is not loaded from a server`,
    );
  }
});
