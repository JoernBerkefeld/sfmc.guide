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
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crc32 } from 'node:zlib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Source file in `code-samples/` and the include that guide pages load. */
export const SAMPLES = [
  ['journey-tools/library.html', 'journey-tools/lib.html'],
  ['journey-tools/client.html', 'journey-tools/client.html'],
  ['journey-tools/journey-lookup.html', 'journey-tools/journey-lookup.html'],
  ['journey-tools/failed-sends.html', 'journey-tools/failed-sends.html'],
  ['mobilepush/mobilepush-check-page.html', 'mobilepush/check-page.html'],
];

/**
 * Tools that are also offered as one piece of code: the tool's source with the two shared
 * blocks put in place of the lines that load them.
 */
export const BUNDLES = [
  ['journey-tools/journey-lookup.html', 'journey-tools/journey-lookup-bundle.html'],
  ['journey-tools/failed-sends.html', 'journey-tools/failed-sends-bundle.html'],
];

/** Key of a shared block and its source file in `code-samples/`. */
const SHARED_BLOCKS = {
  JourneyTools_Lib: 'journey-tools/library.html',
  JourneyTools_Client: 'journey-tools/client.html',
};

/** Folder in `code-samples/` with the mcdev definitions, one sub-folder per metadata type. */
const MCDEV_SOURCE = 'journey-tools/mcdev';

/** Folder of the downloads, and the name of the package in it. */
const DOWNLOADS = 'assets/downloads/journey-tools';
export const MCDEV_ZIP = 'journey-tools-mcdev.zip';

/** Key of each code snippet block in the package and its source file in `code-samples/`. */
const PACKAGE_BLOCKS = {
  ...SHARED_BLOCKS,
  JourneyTools_JourneyLookup: 'journey-tools/journey-lookup.html',
  JourneyTools_FailedSends: 'journey-tools/failed-sends.html',
};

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
 * Reads one code sample with LF line ends.
 *
 * @param {string} sourceFile path below `code-samples/`
 * @returns {string} the source
 */
function readSample(sourceFile) {
  return readFileSync(path.join(root, 'code-samples', sourceFile), 'utf8').replaceAll('\r\n', '\n');
}

/**
 * Puts the shared blocks into a tool's source, so the result needs no other block.
 *
 * @param {string} toolSource source of one tool, which loads the shared blocks by key
 * @param {Record<string, string>} shared source of each shared block, by block key
 * @returns {string} one self-contained source
 */
export function toBundle(toolSource, shared) {
  let bundled = toolSource;
  for (const [key, blockSource] of Object.entries(shared)) {
    const loader = new RegExp(
      String.raw`^([ \t]*)%%=\s*ContentBlockByKey\(["']${key}["']\)\s*=%%[ \t]*$`,
      'gm',
    );
    if ([...bundled.matchAll(loader)].length !== 1) {
      throw new Error(`expected exactly one line that loads ${key}`);
    }
    bundled = bundled.replace(loader, () => blockSource.trimEnd());
  }
  if (/ContentBlockByKey\(["']JourneyTools_/.test(bundled.replaceAll(/\/\*[\s\S]*?\*\//g, ''))) {
    throw new Error('a bundle must not load a Journey Tools block');
  }
  return bundled;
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
  const shared = Object.fromEntries(
    Object.entries(SHARED_BLOCKS).map(([key, file]) => [key, readSample(file)]),
  );
  const jobs = [
    ...SAMPLES.map(([sourceFile, includeFile]) => [readSample(sourceFile), includeFile]),
    ...BUNDLES.map(([sourceFile, includeFile]) => [
      toBundle(readSample(sourceFile), shared),
      includeFile,
    ]),
  ];
  for (const [source, includeFile] of jobs) {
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
  // the downloads: one zip with everything mcdev can deploy, and the data extensions as single files
  const files = packageFiles();
  const downloads = [[MCDEV_ZIP, toZip(files)]];
  for (const [name, content] of files) {
    if (name.startsWith('dataExtension/')) {
      downloads.push([name.slice('dataExtension/'.length), content]);
    }
  }
  for (const [name, wanted] of downloads) {
    const target = path.join(root, DOWNLOADS, name);
    let current = Buffer.alloc(0);
    try {
      current = readFileSync(target);
    } catch {
      // the download does not exist yet
    }
    if (!current.equals(wanted)) {
      stale.push(`${DOWNLOADS}/${name}`);
      if (!checkOnly) {
        mkdirSync(path.dirname(target), { recursive: true });
        writeFileSync(target, wanted);
      }
    }
  }
  return stale;
}

/**
 * Collects the files of the mcdev package: the definitions in `code-samples/journey-tools/mcdev/`
 * and the four code snippet blocks of the separate-blocks setup, in the form mcdev deploys.
 *
 * @returns {Array<[string, Buffer]>} path inside the package and content, sorted by path
 */
export function packageFiles() {
  const files = [];
  const base = path.join(root, 'code-samples', MCDEV_SOURCE);
  for (const type of readdirSync(base).toSorted()) {
    for (const name of readdirSync(path.join(base, type)).toSorted()) {
      const content = readFileSync(path.join(base, type, name), 'utf8').replaceAll('\r\n', '\n');
      files.push([`${type}/${name}`, Buffer.from(content)]);
    }
  }
  for (const [key, sourceFile] of Object.entries(PACKAGE_BLOCKS)) {
    const meta = {
      customerKey: key,
      assetType: { name: 'codesnippetblock', displayName: 'Code Snippet Block' },
      name: key,
      r__folder_Path: 'Content Builder/JourneyTools',
    };
    files.push(
      [
        `asset/other/${key}.asset-other-meta.html`,
        Buffer.from(toDeployForm(readSample(sourceFile))),
      ],
      [
        `asset/other/${key}.asset-other-meta.json`,
        Buffer.from(JSON.stringify(meta, null, 4) + '\n'),
      ],
    );
  }
  return files.toSorted((a, b) => (a[0] < b[0] ? -1 : 1));
}

/**
 * Writes a zip file without compression. Every entry gets the same fixed date, so the same
 * input always gives the same bytes and the check mode can compare them.
 *
 * @param {Array<[string, Buffer]>} files path inside the zip and content
 * @returns {Buffer} the zip file
 */
export function toZip(files) {
  // 1 January 2026, 00:00, in the DOS format a zip file uses
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1;
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [name, content] of files) {
    const nameBytes = Buffer.from(name);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04_03_4b_50, 0);
    header.writeUInt16LE(20, 4);
    // bit 11: the name is UTF-8
    header.writeUInt16LE(0x08_00, 6);
    header.writeUInt16LE(0, 8);
    header.writeUInt16LE(dosTime, 10);
    header.writeUInt16LE(dosDate, 12);
    header.writeUInt32LE(crc32(content), 14);
    header.writeUInt32LE(content.length, 18);
    header.writeUInt32LE(content.length, 22);
    header.writeUInt16LE(nameBytes.length, 26);
    header.writeUInt16LE(0, 28);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02_01_4b_50, 0);
    entry.writeUInt16LE(20, 4);
    header.copy(entry, 6, 4, 30);
    entry.writeUInt32LE(offset, 42);
    directory.push(entry, nameBytes);
    parts.push(header, nameBytes, content);
    offset += header.length + nameBytes.length + content.length;
  }
  const directoryBytes = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06_05_4b_50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directoryBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, directoryBytes, end]);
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
