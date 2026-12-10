'use strict';

// Dark mode: every colour token has a light and a dark value, Sass never applies rgba() to a
// CSS-variable colour, and the footer offers the Auto / Light / Dark choice.

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function tokensIn(block) {
    return [...block.matchAll(/--([\w-]+):/g)].map((m) => m[1]);
}

test('every CSS-variable colour in _variables.scss has a light and a dark value', () => {
    const vars = [...read('_sass/_variables.scss').matchAll(/var\(--([\w-]+)\)/g)].map((m) => m[1]);
    assert.ok(vars.length > 20, 'colour variables should use var()');
    const theme = read('_sass/_theme.scss');
    const light = tokensIn(theme.match(/:root\s*\{([^}]*)\}/)[1]);
    const dark = tokensIn(theme.match(/\[data-theme='dark'\]\s*\{([^}]*)\}/)[1]);
    for (const name of vars) {
        assert.ok(light.includes(name), `--${name} missing in :root`);
        assert.ok(dark.includes(name), `--${name} missing in [data-theme='dark']`);
    }
});

test('no Sass rgba() on a colour variable (use fade() instead)', () => {
    const files = [];
    const walk = (d) => {
        for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
            const p = path.join(d, e.name);
            if (e.isDirectory()) walk(p);
            else if (p.endsWith('.scss')) files.push(p);
        }
    };
    walk('_sass');
    walk('assets/css');
    for (const f of files) {
        assert.doesNotMatch(read(f), /rgba\(\$/, `${f} uses rgba($var, …)`);
    }
});

test('site templates keep their styles in _sass, not in inline <style> blocks or style colours', () => {
    // Inline CSS bypasses the theme: it was how the differs-from-docs cards stayed light in dark mode.
    // Exempt: CloudPage code that the site shows and offers for download, not site styling.
    const shippedCode = new Set(['_includes/journey-tools/client.html', '_includes/journey-tools/failed-sends-bundle.html',
        '_includes/journey-tools/journey-lookup-bundle.html', '_includes/mobilepush/check-page.html']);
    const files = [];
    const walk = (d) => {
        for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
            const p = path.join(d, e.name).replaceAll('\\', '/');
            if (e.isDirectory()) walk(p);
            else if (p.endsWith('.html') && !shippedCode.has(p)) files.push(p);
        }
    };
    walk('_includes');
    walk('_layouts');
    for (const f of files) {
        const html = read(f);
        assert.doesNotMatch(html, /<style\b/, `${f} has an inline <style> block; move it to a _sass partial`);
        assert.doesNotMatch(html, /style="[^"]*(#[0-9a-fA-F]{3,6}\b|rgba?\()/, `${f} sets a colour in a style attribute`);
        // Scripts belong in assets/js (linted, cached). Exempt: head.html (theme must apply before
        // the stylesheet; search config) and google-analytics.html (consent/analytics bootstrap).
        if (!['_includes/head.html', '_includes/google-analytics.html'].includes(f)) {
            assert.doesNotMatch(html, /<script(\s+type="[^"]*")?\s*>/, `${f} has an inline <script>; move it to assets/js`);
        }
    }
});

test('footer has the theme dropdown and head sets the theme before the stylesheet', () => {
    const footer = read('_includes/footer.html');
    for (const v of ['auto', 'light', 'dark']) {
        assert.match(footer, new RegExp(`<option value="${v}">`));
    }
    assert.match(footer, /id="theme-select"/);
    const head = read('_includes/head.html');
    assert.ok(head.indexOf('sfmc-theme') < head.indexOf('main.css'), 'theme script must run before the stylesheet');
});
