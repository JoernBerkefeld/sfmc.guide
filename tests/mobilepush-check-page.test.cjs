'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const page = fs
    .readFileSync(path.join(__dirname, '..', 'engagement', 'mobilepush', 'index.md'), 'utf8')
    .replaceAll('\r\n', '\n');
const section = page.slice(
    page.indexOf('\n## Check page for app developers\n'),
    page.indexOf('\n## Finding the official documentation\n')
);
// The page loads the code from an include that scripts/build-code-samples.mjs writes from this source.
const source = fs
    .readFileSync(path.join(__dirname, '..', 'code-samples', 'mobilepush', 'mobilepush-check-page.html'), 'utf8')
    .replaceAll('\r\n', '\n')
    .trimEnd();

test('MobilePush check page shows the code from its include', () => {
    assert.match(section, /```html\n\{% include mobilepush\/check-page\.html %\}\n```/);
});

test('MobilePush check page section exists, is linked and carries the production warning', () => {
    assert.ok(section.length > 0, 'section between its heading and the documentation chapter');
    assert.match(page, /\]\(#check-page-for-app-developers\)/);
    assert.match(section, /\{% include callout\.html type="warning"[^%]*production data/);
});

test('MobilePush page links every section of its table of contents to a heading', () => {
    const slug = (heading) =>
        heading
            .toLowerCase()
            .replaceAll(/[^a-z0-9 -]/g, '')
            .replaceAll(' ', '-');
    const headings = new Set([...page.matchAll(/^#{2,3} (.+)$/gm)].map((m) => slug(m[1])));
    const anchors = [...page.matchAll(/\]\(#([a-z0-9-]+)\)/g)].map((m) => m[1]);
    assert.ok(anchors.length > 0, 'page has in-page links');
    for (const anchor of anchors) {
        assert.ok(headings.has(anchor), `in-page link #${anchor} has a heading`);
    }
});

test('MobilePush check page source ships without any setting filled in', () => {
    assert.ok(source.startsWith('<script runat="server">'), 'source block found');
    assert.ok(source.endsWith('</script>'));
    const settings = /var SETTINGS = \{([\s\S]*?)\n\s*\};/.exec(source);
    assert.ok(settings, 'SETTINGS block at the top of the source');
    const values = [...settings[1].matchAll(/^\s*(\w+): '([^']*)'/gm)];
    assert.deepEqual(
        values.map((m) => m[1]),
        ['password', 'clientId', 'clientSecret', 'authBaseUrl', 'mid']
    );
    for (const [, name, value] of values) {
        assert.equal(value, '', `${name} must be empty in the published source`);
    }
});

test('MobilePush check page source keeps the main flow above the helper functions', () => {
    // the formatter indents the script body, so leading spaces are allowed
    const firstFunction = source.search(/\n\s*function /);
    const output = source.search(/\n\s*Write\(renderPage\(body\)\);/);
    assert.ok(output > 0 && firstFunction > output, 'page output is written before the first function declaration');
    assert.doesNotMatch(source, /\{\{|\{%|%\}|\}\}/, 'no Liquid delimiters in the source');
});
