import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import jsdoc from 'eslint-plugin-jsdoc';
import js from '@eslint/js';
import sfmc from 'eslint-plugin-sfmc';

/**
 * Flat ESLint config — deliberately SCOPED to the mcdev Pipeline Builder JS only.
 *
 * The legacy front-end JS (`assets/js/main.js`, `assets/js/search.js`, `sw.js`) and the SCSS
 * predate any linter here and are Prettier-ignored on purpose (see `.prettierignore`), so a
 * global glob would reintroduce the exact hundreds-of-lines reformat churn that ignore file
 * exists to prevent. Every config block below is pinned to the new builder scripts + their
 * Node test via `files:`, and a top-level `ignores` keeps ESLint away from everything else.
 *
 * Plugin stack mirrors `.cursor/rules/new-subproject-setup.mdc`: `@eslint/js` recommended,
 * `eslint-plugin-prettier/recommended`, `eslint-plugin-jsdoc` flat/recommended and
 * `eslint-plugin-unicorn` recommended.
 */

const BUILDER_FILES = [
  'assets/js/mcdev-pipeline-*.js',
  'assets/js/operation-tabs.js',
  'assets/js/differs-from-documentation.js',
  'assets/js/ampscript-function-index.js',
  'assets/js/handlebars-helper-index.js',
];
// Browser ES modules loaded via <script type="module">.
const MODULE_FILES = ['assets/js/sql-converter-ui.js'];
const TEST_FILES = [
  'tests/seo.test.cjs',
  'tests/sql-converter-ui.test.cjs',
  'tests/operation-tabs.test.cjs',
  'tests/mcdev-pipeline-builders.test.cjs',
  'tests/mcdev-pipeline-builder-css.test.cjs',
  'tests/site-index-discoverable.test.cjs',
  'tests/mcdev-pipeline-regex-demo.test.cjs',
  'tests/mcdev-pipeline-market-variable-editor.test.cjs',
];
const ALL_FILES = [...BUILDER_FILES, ...MODULE_FILES, ...TEST_FILES];

// CloudPage code that guide pages show to readers (AMPscript, SSJS and browser JavaScript in HTML
// files). These are real, deployed sources: they are linted with eslint-plugin-sfmc so that the
// code readers copy is checked against the Marketing Cloud runtime.
// scripts/build-code-samples.mjs turns them into the includes that the pages load.
const CODE_SAMPLES = 'code-samples/';
const CODE_SAMPLES_BROWSER = CODE_SAMPLES + '**/*.html/browser-*.mjs';

/**
 * Limits a preset of eslint-plugin-sfmc to the code samples folder. The presets match
 * every HTML file ('**\/*.html'); the Liquid templates of this site must stay untouched.
 *
 * @param {object[]} configs preset from eslint-plugin-sfmc
 * @returns {object[]} the same entries, matching files in the code samples folder only
 */
function forCodeSamples(configs) {
  return configs.map((config) =>
    config.files
      ? {
          ...config,
          files: config.files.map((pattern) =>
            typeof pattern === 'string' && pattern.startsWith('**/')
              ? CODE_SAMPLES + pattern
              : pattern,
          ),
        }
      : { ...config, files: [CODE_SAMPLES + '**'] },
  );
}

export default [
  {
    // Everything except the new builder files + their test is out of scope for ESLint.
    ignores: [
      '**/node_modules/**',
      '**/_site/**',
      '**/.jekyll-cache/**',
      '**/vendor/**',
      'assets/js/main.js',
      'assets/js/search.js',
      'sw.js',
      'scripts/**',
    ],
  },
  { files: ALL_FILES, ...js.configs.recommended },
  { files: ALL_FILES, ...eslintPluginPrettierRecommended },
  { files: ALL_FILES, ...jsdoc.configs['flat/recommended'] },
  { files: ALL_FILES, ...eslintPluginUnicorn.configs['recommended'] },
  {
    files: ALL_FILES,
    settings: {
      jsdoc: {
        mode: 'typescript',
      },
    },
    rules: {
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'unicorn/better-regex': 'off',
      'unicorn/catch-error-name': ['error', { name: 'ex' }],
      'unicorn/explicit-length-check': 'off',
      'unicorn/filename-case': 'off',
      'unicorn/no-array-callback-reference': 'off',
      'unicorn/no-array-reduce': 'off',
      'unicorn/no-null': 'off',
      'unicorn/no-nested-ternary': 'off',
      'unicorn/numeric-separators-style': 'off',
      'unicorn/prefer-add-event-listener': 'off',
      'unicorn/prefer-module': 'off',
      'unicorn/prevent-abbreviations': 'off',
      'arrow-body-style': ['error', 'as-needed'],
      curly: 'error',
      'no-console': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'prettier/prettier': 'warn',
      'jsdoc/require-jsdoc': 'off',
      'jsdoc/require-param-type': 'off',
      'jsdoc/tag-lines': ['warn', 'any', { startLines: 1 }],
      'jsdoc/no-undefined-types': 'off',
      'jsdoc/valid-types': 'off',
    },
  },
  {
    // Browser scripts loaded via <script> tags — NOT ES modules.
    files: BUILDER_FILES,
    languageOptions: {
      globals: {
        ...globals.browser,
        module: 'writable',
      },
      ecmaVersion: 2021,
      sourceType: 'script',
    },
  },
  {
    // The SQL Converter UI imports the vendored sfmc-sql-converter ES module.
    files: MODULE_FILES,
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      ecmaVersion: 2024,
      sourceType: 'module',
    },
  },
  // ---- CloudPage code samples: setup as described in the eslint-plugin-sfmc README
  {
    ...eslintPluginUnicorn.configs.recommended,
    files: [CODE_SAMPLES + '**/*.html/*.js'],
    languageOptions: { ...eslintPluginUnicorn.configs.recommended.languageOptions, globals: {} },
  },
  ...forCodeSamples(sfmc.configs.embedded),
  // REQUIRED after the unicorn preset: only the unicorn rules audited for SSJS stay on
  ...forCodeSamples(sfmc.unicornSsjs(eslintPluginUnicorn)),
  // Browser scripts in the samples (eslint-plugin-sfmc 5.7.0+ extracts them as browser-*.mjs):
  // normal JavaScript rules, no SFMC rules.
  { files: [CODE_SAMPLES_BROWSER], ...js.configs.recommended },
  { files: [CODE_SAMPLES_BROWSER], ...eslintPluginUnicorn.configs.recommended },
  { files: [CODE_SAMPLES_BROWSER], ...jsdoc.configs['flat/recommended'] },
  {
    files: [CODE_SAMPLES_BROWSER],
    languageOptions: {
      globals: { ...globals.browser },
    },
    rules: {
      // Standard starred JSDoc stays; this rule's autofix strips the asterisks.
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'jsdoc/require-jsdoc': ['error', { require: { FunctionDeclaration: true } }],
    },
  },
  {
    // The tool pages use the helper object JT that client.html defines.
    // '**' because ESLint repeats the full path of the file in the name of an extracted block
    files: [
      CODE_SAMPLES + '**/journey-tools/journey-lookup.html/browser-*.mjs',
      CODE_SAMPLES + '**/journey-tools/failed-sends.html/browser-*.mjs',
    ],
    languageOptions: { globals: { JT: 'readonly' } },
  },
  {
    // Readers do not know this code: every function in the server scripts needs a JSDoc block.
    files: [CODE_SAMPLES + '**/*.html/*.js'],
    ...jsdoc.configs['flat/recommended'],
  },
  {
    files: [CODE_SAMPLES + '**/*.html/*.js'],
    rules: {
      // Standard starred JSDoc stays; this rule's autofix strips the asterisks.
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'jsdoc/require-jsdoc': ['error', { require: { FunctionDeclaration: true } }],
    },
  },
  {
    // The Node test `require()`s the two pure builders through their UMD footer.
    files: TEST_FILES,
    languageOptions: {
      globals: {
        ...globals.node,
      },
      ecmaVersion: 2022,
      sourceType: 'commonjs',
    },
  },
];
