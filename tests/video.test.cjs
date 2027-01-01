'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const pages = {
  'tools/vscode-sfmc-language/index.md': 1,
  'tools/vscode-sfmc-devtools/index.md': 1,
  'tools/mcdev-pipeline-builder/index.md': 1,
  'tools/mcp-server-sfmc/index.md': 1,
  'tools/sfmc-dataloader/index.md': 2,
};

for (const [page, count] of Object.entries(pages)) {
  test(`${page} shows its intro video with an existing preview picture`, () => {
    const includes = read(page).match(/{% include video\.html [^%]*%}/g) || [];
    assert.equal(includes.length, count);
    for (const include of includes) {
      for (const name of ['id', 'more_id']) {
        assert.match(include, new RegExp(` ${name}="[\\w-]{11}"`));
      }
      assert.match(include, / title="[^"]+"/);
      const poster = / poster="([^"]+)"/.exec(include)[1];
      assert.ok(fs.existsSync(path.join(root, 'assets/images/videos', `${poster}.jpg`)));
    }
  });
}

test('a page requests nothing from YouTube before the click', () => {
  assert.doesNotMatch(read('_includes/video.html'), /<iframe|<script|src="https?:/);
  assert.match(read('assets/js/main.js'), /youtube-nocookie\.com\/embed/);
});

test('the Pipeline Builder shows its video first and hides it once a config is loaded', () => {
  const page = read('tools/mcdev-pipeline-builder/index.md');
  assert.ok(page.indexOf('{% include video.html') < page.indexOf('mpb-callout--scope'));
  assert.match(read('_sass/mcdev-pipeline-builder/_builder-mode.scss'), /\n {2}\.video,\n/);
});
