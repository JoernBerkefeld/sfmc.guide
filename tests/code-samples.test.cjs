/**
 * The CloudPage code samples: sources in code-samples/, generated includes in _includes/.
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { pathToFileURL } = require('node:url');

const root = path.join(__dirname, '..');
const builder = import(pathToFileURL(path.join(root, 'scripts', 'build-code-samples.mjs')).href);
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('code samples: the includes match their sources', async () => {
  const { build } = await builder;
  assert.deepEqual(build(true), [], 'run "npm run generate:code-samples"');
});

test('code samples: a browser script tag becomes an AMPscript expression, a server script stays', async () => {
  const { toDeployForm } = await builder;
  const out = toDeployForm(
    '<script runat="server">var a = 1;</script>\n<script>\n  console.log(1);\n</script>\n',
  );
  assert.equal(
    out,
    '<script runat="server">var a = 1;</script>\n%%=Concat("<", "script>")=%%\n  console.log(1);\n%%=Concat("<", "/script>")=%%\n',
  );
  assert.throws(() => toDeployForm('<script src="a.js"></script>'), /must not have attributes/);
  assert.throws(() => toDeployForm('</script>'), /without an opening one/);
});

test('code samples: sources hold nothing that Jekyll or Content Builder would change', async () => {
  const { SAMPLES } = await builder;
  for (const [sourceFile, includeFile] of SAMPLES) {
    const source = read(`code-samples/${sourceFile}`);
    assert.ok(!source.includes('\r'), `${sourceFile}: LF only`);
    assert.doesNotMatch(source, /\{\{|\{%|%\}|\}\}/, `${sourceFile}: no Liquid delimiters`);
    assert.ok(!source.includes('```'), `${sourceFile}: no code fence`);
    const include = read(`_includes/${includeFile}`);
    // what is stored in a block must not contain a browser script element
    const tags = include.match(/<script\b[^>]*>/gi) || [];
    for (const tag of tags) {
      assert.match(tag, /runat="server"/, `${includeFile}: only server script tags, found ${tag}`);
    }
  }
});

test('code samples: the folder is linted, formatted and kept out of the site', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.scripts.lint.includes('code-samples/**/*.html'), 'npm run lint covers the samples');
  assert.ok(pkg['lint-staged']['code-samples/**/*.html'], 'lint-staged covers the samples');
  assert.match(read('_config.yml'), /^ {2}- code-samples$/m, 'excluded from the Jekyll build');
  const eslint = read('eslint.config.js');
  assert.ok(eslint.includes('sfmc.configs.embedded'), 'eslint-plugin-sfmc preset for HTML');
  assert.ok(
    eslint.includes('sfmc.unicornSsjs(eslintPluginUnicorn)'),
    'unicorn limited to rules safe for SSJS',
  );
  assert.ok(
    eslint.includes("'unicorn/no-asterisk-prefix-in-documentation-comments': 'off'"),
    'starred JSDoc is kept',
  );
});
