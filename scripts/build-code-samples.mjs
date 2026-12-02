/**
 * Turns the CloudPage code samples in `code-samples/` into the form that guide pages show and
 * that gets stored in Marketing Cloud.
 *
 * Why two forms: Content Builder removes a browser `<script>` element from a block when the
 * block is saved. The samples are therefore written with normal `<script>` tags, so ESLint
 * and Prettier understand them, and this script replaces each browser script tag with an
 * AMPscript expression that writes the tag when the page is rendered. Server-side scripts
 * (`<script runat="server">`) stay as they are.
 *
 * usage:
 *   node scripts/build-code-samples.mjs          writes the includes
 *   node scripts/build-code-samples.mjs --check  exits with 1 when an include is out of date
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Source file in `code-samples/` and the include that guide pages load. */
export const SAMPLES = [
  ['journey-tools/library.html', 'journey-tools/lib.html'],
  ['journey-tools/client.html', 'journey-tools/client.html'],
  ['journey-tools/journey-lookup.html', 'journey-tools/journey-lookup.html'],
  ['journey-tools/failed-sends.html', 'journey-tools/failed-sends.html'],
  ['mobilepush/mobilepush-check-page.html', 'mobilepush/check-page.html'],
];

const OPEN_TAG = '%%=Concat("<", "script>")=%%';
const CLOSE_TAG = '%%=Concat("<", "/script>")=%%';

/**
 * Replaces every browser script tag with an AMPscript expression that writes it at render time.
 *
 * @param {string} source code sample with normal script tags
 * @returns {string} the code as it is stored in a Content Builder block
 */
export function toDeployForm(source) {
  const open = [];
  return source.replaceAll(/<script\b([^>]*)>|<\/script>/gi, (tag, attributes) => {
    if (tag.startsWith('</')) {
      if (open.length === 0) {
        throw new Error('closing script tag without an opening one');
      }
      return open.pop() ? tag : CLOSE_TAG;
    }
    const isServer = /\brunat\s*=\s*["']?server/i.test(attributes);
    open.push(isServer);
    if (isServer) {
      return tag;
    }
    if (attributes.trim() !== '') {
      throw new Error(`browser script tags must not have attributes: ${tag}`);
    }
    return OPEN_TAG;
  });
}

/**
 * Wraps code in Liquid raw tags, so Jekyll prints it unchanged.
 *
 * @param {string} code the code of one sample
 * @returns {string} content of the include file
 */
function toInclude(code) {
  if (code.includes('endraw')) {
    throw new Error('a code sample must not contain the word "endraw"');
  }
  return `{% raw %}\n${code.trimEnd()}\n{% endraw %}\n`;
}

/**
 * Builds all includes.
 *
 * @param {boolean} checkOnly true to compare with the files on disk and write nothing
 * @returns {string[]} the includes that were out of date
 */
export function build(checkOnly) {
  const stale = [];
  for (const [sourceFile, includeFile] of SAMPLES) {
    const source = readFileSync(path.join(root, 'code-samples', sourceFile), 'utf8').replaceAll(
      '\r\n',
      '\n',
    );
    const wanted = toInclude(toDeployForm(source));
    const target = path.join(root, '_includes', includeFile);
    let current = '';
    try {
      current = readFileSync(target, 'utf8');
    } catch {
      // the include does not exist yet
    }
    if (current !== wanted) {
      stale.push(includeFile);
      if (!checkOnly) {
        writeFileSync(target, wanted);
      }
    }
  }
  return stale;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const checkOnly = process.argv.includes('--check');
  const stale = build(checkOnly);
  if (checkOnly && stale.length > 0) {
    console.error(`Out of date: ${stale.join(', ')}. Run "npm run generate:code-samples".`);
    process.exit(1);
  }
  console.log(
    checkOnly
      ? 'code samples: includes are up to date'
      : `code samples: ${stale.length} include(s) written`,
  );
}
