'use strict';

// The deployments guide: page reachable, every diagram it includes exists as an accessible inline
// SVG with a draw.io twin, and both are what scripts/build-deployment-diagrams.mjs produces today.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SITE = path.resolve(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(SITE, ...p), 'utf8');
const page = read('engagement', 'deployments', 'index.md');
const included = [...page.matchAll(/include diagram\.html set="deployments" name="([\w-]+)"/g)].map((m) => m[1]);

test('deployments page: permalink, sidebar and Engagement hub link', () => {
  assert.match(page, /^permalink: \/engagement\/deployments\/$/m);
  assert.ok(read('_data', 'navigation.yml').includes('url: /engagement/deployments/'));
  assert.ok(read('engagement', 'index.md').includes('(/engagement/deployments/)'));
});

test('deployments page: Liquid never sees a raw template placeholder', () => {
  // A mcdev placeholder written with triple braces would be parsed by Liquid and vanish from the page.
  assert.doesNotMatch(page, /\{\{\{/);
});

test('deployments diagrams: generated files are current and every included diagram exists', async () => {
  const { renderAll } = await import(pathToFileURL(path.join(SITE, 'scripts', 'build-deployment-diagrams.mjs')).href);
  const rendered = renderAll();
  assert.ok(included.length > 0);
  assert.deepEqual([...included].sort(), rendered.map((d) => d.name).sort());
  for (const { name, svg, drawio } of rendered) {
    const svgFile = read('_includes', 'diagrams', 'deployments', `${name}.svg`).replaceAll('\r\n', '\n');
    const drawioFile = read('assets', 'diagrams', 'deployments', `${name}.drawio`).replaceAll('\r\n', '\n');
    assert.equal(svgFile, svg, `${name}.svg is stale: run npm run generate:deployment-diagrams`);
    assert.equal(drawioFile, drawio, `${name}.drawio is stale: run npm run generate:deployment-diagrams`);
    assert.match(svg, /role="img"/);
    assert.match(svg, /<title id="dg-[\w-]+-title">[^<]+<\/title>/);
    assert.doesNotMatch(svg, /[{}]|\n\s*\n/, `${name}.svg: raw braces or blank lines break Liquid/kramdown`);
    assert.match(drawio, /^<mxfile [^>]*><diagram /);
  }
});

test('diagram include: download link and "Open in draw.io" link for the same file', () => {
  const include = read('_includes', 'diagram.html');
  assert.match(include, /<a href="\{\{ drawio_path \}\}" download>Download as draw\.io file<\/a>/);
  assert.match(include, /href="https:\/\/app\.diagrams\.net\/\?splash=0#U\{\{ drawio_path \| absolute_url \| uri_escape \}\}"/);
  assert.match(include, /data-drawio-src="\{\{ drawio_path \}\}"[^>]*>Open in draw\.io ↗<\/a>/);
  // main.js turns the click into the #R raw-XML form, as the Pipeline Builder does.
  const main = read('assets', 'js', 'main.js');
  assert.match(main, /a\[data-drawio-src\]/);
  assert.match(main, /'#R' \+ encodeURIComponent\(xml\)/);
});
