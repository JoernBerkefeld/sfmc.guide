// Builds the diagrams of /engagement/deployments/ from one description each:
//   _includes/diagrams/deployments/<name>.svg  inline SVG, coloured by the site's theme variables
//   assets/diagrams/deployments/<name>.drawio  the same picture as an editable draw.io file
// Run: npm run generate:deployment-diagrams (tests/deployments.test.cjs checks the files are current).
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SVG_DIR = path.join(SITE, '_includes', 'diagrams', 'deployments');
const DRAWIO_DIR = path.join(SITE, 'assets', 'diagrams', 'deployments');

// Light-theme colours for the draw.io files; the SVGs use the CSS variables in _sass/_diagrams.scss.
const TONES = {
  neutral: '#64748b',
  parent: '#7c3aed',
  dev: '#0369a1',
  sit: '#15803d',
  uat: '#a16207',
  prod: '#b91c1c',
  release: '#c2410c',
  hotfix: '#be185d',
};

const xmlEscape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
// Braces become entities so Liquid never sees `{{{suffix}}}` when the SVG is included.
const svgText = (s) => xmlEscape(s).replaceAll('{', '&#123;').replaceAll('}', '&#125;');
const round = (n) => Math.round(n * 10) / 10;

class Diagram {
  constructor(name, width, height, title, desc) {
    Object.assign(this, { name, width, height, title, desc });
    this.items = [];
  }

  /** Rectangle with a label and optional extra lines: { x, y, w, h, label, lines, tone, dashed, group, mono } */
  box(o) {
    this.items.push({ kind: 'box', tone: 'neutral', lines: [], ...o });
    return this;
  }

  /** Free text: { x, y, label, size, tone, anchor, mono, bold } */
  text(o) {
    this.items.push({ kind: 'text', anchor: 'start', size: 12, ...o });
    return this;
  }

  /** Line or curve between two points: { from: [x, y], to: [x, y], curve, arrow, dashed, tone, width } */
  line(o) {
    this.items.push({ kind: 'line', tone: 'neutral', width: 1.5, ...o });
    return this;
  }

  /** Commit dot of a branch graph: { x, y, tone } */
  commit(o) {
    this.items.push({ kind: 'commit', ...o });
    return this;
  }

  /** Branch lane with its name on the left: { y, label, tone, x1, x2 } */
  lane(o) {
    this.items.push({ kind: 'lane', x1: 130, x2: this.width - 10, ...o });
    return this;
  }

  svg() {
    const id = `dg-${this.name}`;
    const out = [
      `<svg class="dg-svg" viewBox="0 0 ${this.width} ${this.height}" width="${this.width}" height="${this.height}" role="img" aria-labelledby="${id}-title ${id}-desc" xmlns="http://www.w3.org/2000/svg">`,
      `<title id="${id}-title">${svgText(this.title)}</title>`,
      `<desc id="${id}-desc">${svgText(this.desc)}</desc>`,
      `<defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="dg-head" d="M0 0L10 5L0 10z"/></marker></defs>`,
    ];
    for (const it of this.items) out.push(this.svgItem(it, id));
    out.push('</svg>');
    return out.join('\n') + '\n';
  }

  svgItem(it, id) {
    const tone = `dg-t-${it.tone ?? 'neutral'}`;
    switch (it.kind) {
      case 'box': {
        const cls = ['dg-box', tone, it.group ? 'dg-group' : '', it.dashed ? 'dg-dashed' : '']
          .filter(Boolean)
          .join(' ');
        const parts = [
          `<rect class="${cls}" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.group ? 12 : 8}"/>`,
        ];
        if (it.group) {
          parts.push(
            `<text class="dg-text dg-sub" x="${it.x + 14}" y="${it.y + 22}">${svgText(it.label)}</text>`,
          );
          return parts.join('');
        }
        const rows = [
          { text: it.label, main: true, mono: it.mono },
          ...it.lines.map((l) => (typeof l === 'string' ? { text: l } : l)),
        ];
        const lineH = 17;
        let y = it.y + it.h / 2 - ((rows.length - 1) * lineH) / 2 + 4;
        for (const r of rows) {
          const c = [
            'dg-text',
            r.main ? 'dg-strong' : 'dg-sub',
            r.mono ? 'dg-mono' : '',
            r.main && !it.dashed ? tone : '',
          ]
            .filter(Boolean)
            .join(' ');
          parts.push(
            `<text class="${c}" x="${it.x + it.w / 2}" y="${round(y)}" text-anchor="middle">${svgText(r.text)}</text>`,
          );
          y += lineH;
        }
        return parts.join('');
      }
      case 'text': {
        const c = [
          'dg-text',
          it.mono ? 'dg-mono' : '',
          it.bold ? 'dg-strong' : '',
          it.tone ? tone : '',
        ]
          .filter(Boolean)
          .join(' ');
        return `<text class="${c}" x="${it.x}" y="${it.y}" font-size="${it.size}" text-anchor="${it.anchor}">${svgText(it.label)}</text>`;
      }
      case 'line': {
        const [x1, y1] = it.from;
        const [x2, y2] = it.to;
        const mx = round((x1 + x2) / 2);
        const d = it.curve
          ? `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`
          : `M${x1} ${y1}L${x2} ${y2}`;
        const c = ['dg-line', tone, it.dashed ? 'dg-dashed' : ''].filter(Boolean).join(' ');
        const marker = it.arrow ? ` marker-end="url(#${id}-arrow)"` : '';
        return `<path class="${c}" d="${d}" stroke-width="${it.width}"${marker}/>`;
      }
      case 'commit':
        return `<circle class="dg-commit ${tone}" cx="${it.x}" cy="${it.y}" r="7"/>`;
      case 'lane':
        return (
          `<text class="dg-text dg-mono dg-strong ${tone}" x="10" y="${it.y + 4}" font-size="12">${svgText(it.label)}</text>` +
          `<path class="dg-lane ${tone}" d="M${it.x1} ${it.y}L${it.x2} ${it.y}"/>`
        );
      default:
        throw new Error(`unknown item ${it.kind}`);
    }
  }

  drawio() {
    let n = 2;
    const cells = [];
    const color = (t) => TONES[t ?? 'neutral'];
    const vertex = (value, style, x, y, w, h) =>
      cells.push(
        `<mxCell id="c${n++}" value="${xmlEscape(value)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" as="geometry"/></mxCell>`,
      );
    const edge = (style, [x1, y1], [x2, y2]) =>
      cells.push(
        `<mxCell id="c${n++}" style="${style}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${x1}" y="${y1}" as="sourcePoint"/><mxPoint x="${x2}" y="${y2}" as="targetPoint"/></mxGeometry></mxCell>`,
      );
    const textStyle = (it) =>
      `text;html=1;strokeColor=none;fillColor=none;whiteSpace=nowrap;verticalAlign=middle;fontSize=${it.size ?? 12};fontColor=${it.tone ? color(it.tone) : '#0f172a'};align=${{ start: 'left', middle: 'center', end: 'right' }[it.anchor ?? 'start']};${it.mono ? 'fontFamily=Courier New;' : ''}${it.bold ? 'fontStyle=1;' : ''}`;

    for (const it of this.items) {
      if (it.kind === 'box') {
        const c = color(it.tone);
        if (it.group) {
          vertex(
            it.label,
            `rounded=1;arcSize=6;html=1;fillColor=none;strokeColor=#cbd5e1;align=left;verticalAlign=top;spacingLeft=10;fontColor=#475569;`,
            it.x,
            it.y,
            it.w,
            it.h,
          );
          continue;
        }
        const label = [
          `<b${it.mono ? ' style="font-family:Courier New"' : ''}>${xmlEscape(it.label)}</b>`,
          ...it.lines
            .map((l) => (typeof l === 'string' ? { text: l } : l))
            .map((l) =>
              l.mono
                ? `<span style="font-family:Courier New">${xmlEscape(l.text)}</span>`
                : xmlEscape(l.text),
            ),
        ].join('<br>');
        vertex(
          label,
          `rounded=1;html=1;whiteSpace=wrap;fillColor=${it.dashed ? 'none' : c + '1f'};strokeColor=${c};fontColor=#0f172a;fontSize=12;${it.dashed ? 'dashed=1;' : ''}`,
          it.x,
          it.y,
          it.w,
          it.h,
        );
      } else if (it.kind === 'text') {
        const w = it.label.length * (it.size ?? 12) * 0.62 + 8;
        const x = it.anchor === 'middle' ? it.x - w / 2 : it.anchor === 'end' ? it.x - w : it.x;
        vertex(xmlEscape(it.label), textStyle(it), x, it.y - 13, w, 18);
      } else if (it.kind === 'line') {
        edge(
          `html=1;endArrow=${it.arrow ? 'block' : 'none'};endFill=1;strokeColor=${color(it.tone)};strokeWidth=${it.width};${it.dashed ? 'dashed=1;' : ''}${it.curve ? 'curved=1;' : ''}`,
          it.from,
          it.to,
        );
      } else if (it.kind === 'commit') {
        vertex(
          '',
          `ellipse;html=1;fillColor=#ffffff;strokeColor=${color(it.tone)};strokeWidth=3;`,
          it.x - 7,
          it.y - 7,
          14,
          14,
        );
      } else if (it.kind === 'lane') {
        vertex(
          xmlEscape(it.label),
          textStyle({ ...it, mono: true, bold: true, size: 12 }),
          8,
          it.y - 9,
          118,
          18,
        );
        edge(
          `html=1;endArrow=none;strokeColor=${color(it.tone)};strokeWidth=3;opacity=45;`,
          [it.x1, it.y],
          [it.x2, it.y],
        );
      }
    }
    return (
      `<mxfile host="sfmc.guide"><diagram id="${this.name}" name="${xmlEscape(this.title)}"><mxGraphModel dx="${this.width}" dy="${this.height}" grid="0" gridSize="10" page="0" adaptiveColors="auto"><root><mxCell id="0"/><mxCell id="1" parent="0"/>` +
      cells.join('') +
      `</root></mxGraphModel></diagram></mxfile>\n`
    );
  }
}

// ── 1. Environments and the folders that mirror them ─────────────────────────────
function environments() {
  const d = new Diagram(
    'environments',
    760,
    470,
    'One instance: the parent business unit above four child business units, one folder each',
    'In this example, the Marketing Cloud Engagement instance has the parent business unit and four child business units DEV, SIT, UAT and PROD. The parent business unit spans all of them: it holds one copy of each shared Data Extension per environment, such as Subscribers_DEV, Subscribers_SIT, Subscribers_UAT and Subscribers_PRD, and the contact deletion. Changes move from DEV to SIT to UAT to PROD. mcdev retrieve stores each business unit in its own folder under retrieve/MyCompany/ in the Git repository.',
  );
  const cols = [30, 180, 330, 480, 630];
  const children = [
    ['DEV', 'dev', 'build + change', '_DEV'],
    ['SIT', 'sit', 'dev team tests', '_SIT'],
    ['UAT', 'uat', 'business sign-off', '_UAT'],
    ['PROD', 'prod', 'live sends', '_PRD'],
  ];
  d.box({
    x: 10,
    y: 10,
    w: 740,
    h: 268,
    group: true,
    label: 'Marketing Cloud Engagement instance',
  });
  d.box({
    x: 20,
    y: 40,
    w: 720,
    h: 112,
    group: true,
    tone: 'parent',
    label: '_ParentBU_ — shared and synchronized Data Extensions, contact deletion',
  });
  d.box({ x: cols[0], y: 74, w: 120, h: 56, label: 'Contact deletion', tone: 'parent' });
  d.box({
    x: 10,
    y: 308,
    w: 740,
    h: 152,
    group: true,
    label: 'Git repository',
  });
  d.text({ x: 24, y: 352, label: 'retrieve/MyCompany/', mono: true, size: 12 });
  d.text({
    x: 740,
    y: 446,
    label: 'in this example: one folder per business unit, on every branch',
    anchor: 'end',
    size: 11,
  });
  d.box({ x: cols[0], y: 372, w: 110, h: 50, label: '_ParentBU_/', tone: 'parent', mono: true });
  d.line({ from: [165, 152], to: [165, 397], dashed: true, tone: 'parent' });
  d.line({ from: [165, 397], to: [142, 397], dashed: true, arrow: true, tone: 'parent' });
  children.forEach(([name, tone, sub, suffix], i) => {
    const x = cols[i + 1];
    d.box({
      x: x - 3,
      y: 74,
      w: 116,
      h: 56,
      label: `Subscribers${suffix}`,
      lines: ['shared DE'],
      tone,
      mono: true,
    });
    d.box({ x, y: 184, w: 110, h: 68, label: name, lines: [sub], tone });
    d.box({ x, y: 372, w: 110, h: 50, label: `${name}/`, tone, mono: true });
    d.line({ from: [x + 55, 252], to: [x + 55, 370], dashed: true, arrow: true, tone });
    if (i > 0) d.line({ from: [cols[i] + 110, 218], to: [x - 2, 218], arrow: true, width: 2 });
  });
  d.text({ x: 245, y: 296, label: 'mcdev retrieve', mono: true, size: 11 });
  d.text({
    x: 740,
    y: 172,
    label: 'changes move one environment at a time',
    anchor: 'end',
    size: 11,
  });
  return d;
}

// ── 2. Templating: one promotion step, built from the BU below ───────────────────
function templating() {
  const d = new Diagram(
    'templating',
    760,
    310,
    'Templating builds the version of the next business unit from the one below it',
    'One promotion step: the query DailySync_SIT in the SIT folder reads the shared data extension Subscribers_SIT. buildTemplate with market sit replaces the SIT suffix with a placeholder. buildDefinition with market uat fills it with the UAT suffix: DailySync_UAT reads Subscribers_UAT. createDeltaPkg runs both steps for every changed item. Every environment is built from the one below it: DEV to SIT, SIT to UAT, UAT to PROD, so a change reaches PROD in three steps, each with its own deployment.',
  );
  const item = (x, w, label, tone, suffix) =>
    d.box({
      x,
      y: 30,
      w,
      h: 100,
      tone,
      label,
      mono: tone !== 'neutral',
      lines: [
        { text: `query DailySync${suffix}`, mono: true },
        { text: `FROM Subscribers${suffix}`, mono: true },
      ],
    });
  item(10, 200, 'SIT/', 'sit', '_SIT');
  item(300, 200, 'template', 'neutral', '{{{suffix}}}');
  item(590, 160, 'UAT/', 'uat', '_UAT');
  d.line({ from: [210, 80], to: [298, 80], arrow: true, width: 2, tone: 'sit' });
  d.line({ from: [500, 80], to: [588, 80], arrow: true, width: 2, tone: 'uat' });
  d.text({ x: 255, y: 152, label: 'buildTemplate', anchor: 'middle', mono: true, size: 11 });
  d.text({ x: 255, y: 168, label: 'market sit', anchor: 'middle', size: 11 });
  d.text({ x: 545, y: 152, label: 'buildDefinition', anchor: 'middle', mono: true, size: 11 });
  d.text({ x: 545, y: 168, label: 'market uat', anchor: 'middle', size: 11 });
  d.text({
    x: 380,
    y: 196,
    label: 'createDeltaPkg runs both steps for every changed item',
    anchor: 'middle',
    size: 11,
  });
  const chain = [
    ['DEV', 'dev', '_DEV'],
    ['SIT', 'sit', '_SIT'],
    ['UAT', 'uat', '_UAT'],
    ['PROD', 'prod', '_PRD'],
  ];
  const xs = [10, 213, 417, 620];
  chain.forEach(([name, tone, suffix], i) => {
    d.box({ x: xs[i], y: 218, w: 120, h: 44, label: name, lines: [suffix], tone });
    if (i > 0) {
      d.line({
        from: [xs[i - 1] + 120, 240],
        to: [xs[i] - 2, 240],
        arrow: true,
        width: i === 2 ? 3 : 2,
        tone,
      });
      d.text({
        x: (xs[i - 1] + 120 + xs[i]) / 2,
        y: 232,
        label: `step ${i}`,
        anchor: 'middle',
        size: 11,
      });
    }
  });
  d.text({
    x: 380,
    y: 292,
    label: 'each step builds from the BU below it: three steps, three deployments',
    anchor: 'middle',
    size: 11,
  });
  return d;
}

// ── 2b. Branch out: one UAT BU feeds three PROD BUs ──────────────────────────────
function branchOut() {
  const d = new Diagram(
    'branch-out',
    760,
    300,
    'Branch out: one lower business unit is the source for several higher ones',
    'The query DailySync_UAT in the UAT folder is turned into a template with market uat. One build fills the template for each of three PROD business units, each with its own suffix of the same length: DailySync_PRA in PROD_A, DailySync_PRB in PROD_B and DailySync_PRC in PROD_C. The source list holds one business unit, the target list holds three.',
  );
  d.box({
    x: 10,
    y: 85,
    w: 200,
    h: 110,
    tone: 'uat',
    label: 'UAT/',
    mono: true,
    lines: [
      { text: 'query DailySync_UAT', mono: true },
      { text: 'FROM Subscribers_UAT', mono: true },
    ],
  });
  d.box({
    x: 300,
    y: 85,
    w: 200,
    h: 110,
    label: 'template',
    lines: [
      { text: 'query DailySync{{{suffix}}}', mono: true },
      { text: 'FROM Subscribers{{{suffix}}}', mono: true },
    ],
  });
  d.line({ from: [210, 140], to: [298, 140], arrow: true, width: 2, tone: 'uat' });
  for (const [label, suffix, y] of [
    ['PROD_A/', '_PRA', 20],
    ['PROD_B/', '_PRB', 105],
    ['PROD_C/', '_PRC', 190],
  ]) {
    d.box({
      x: 590,
      y,
      w: 160,
      h: 70,
      tone: 'prod',
      label,
      mono: true,
      lines: [
        { text: `query DailySync${suffix}`, mono: true },
        { text: `FROM Subscribers${suffix}`, mono: true },
      ],
    });
    d.line({ from: [500, 140], to: [588, y + 35], arrow: true, width: 2, tone: 'prod' });
  }
  d.text({ x: 255, y: 228, label: 'source list:', anchor: 'middle', size: 11 });
  d.text({ x: 255, y: 244, label: 'one BU', anchor: 'middle', size: 11 });
  d.text({ x: 545, y: 285, label: 'target list: three BUs', anchor: 'middle', size: 11 });
  d.text({ x: 250, y: 285, label: 'one build, three versions', anchor: 'middle', size: 11 });
  return d;
}

// ── 3. A release moving through the branches ─────────────────────────────────────
function releaseFlow() {
  const d = new Diagram(
    'release-flow',
    760,
    345,
    'A release moving through the environment branches',
    'A feature branch is merged into dev. The release branch release/2026-12 is cut from dev. For each environment, the developer builds the package with createDeltaPkg and deploys it, and the release branch gets a commit with what the deployment saved into retrieve. A pull request then merges it into sit, then uat, then prod, and each environment branch is merged back down into dev.',
  );
  const Y = { prod: 40, uat: 90, sit: 140, release: 190, dev: 240, feature: 290 };
  d.lane({ y: Y.prod, label: 'prod', tone: 'prod' });
  d.lane({ y: Y.uat, label: 'uat', tone: 'uat' });
  d.lane({ y: Y.sit, label: 'sit', tone: 'sit' });
  d.lane({ y: Y.release, label: 'release/2026-12', tone: 'release', x1: 300 });
  d.lane({ y: Y.dev, label: 'dev', tone: 'dev' });
  d.lane({ y: Y.feature, label: 'feature/*', tone: 'neutral', x1: 150, x2: 300 });
  const link = (from, to, tone, dashed = false) =>
    d.line({ from, to, curve: true, tone, dashed, width: 2 });
  link([150, Y.dev], [200, Y.feature], 'neutral');
  link([240, Y.feature], [300, Y.dev], 'neutral');
  link([300, Y.dev], [340, Y.release], 'release');
  link([340, Y.release], [390, Y.sit], 'release');
  link([390, Y.sit], [450, Y.dev], 'sit', true);
  link([480, Y.release], [530, Y.uat], 'release');
  link([530, Y.uat], [580, Y.dev], 'uat', true);
  link([620, Y.release], [660, Y.prod], 'release');
  link([660, Y.prod], [700, Y.dev], 'prod', true);
  for (const [x, y, tone] of [
    [150, Y.dev, 'dev'],
    [200, Y.feature, 'neutral'],
    [240, Y.feature, 'neutral'],
    [300, Y.dev, 'dev'],
    [340, Y.release, 'release'],
    [390, Y.sit, 'sit'],
    [450, Y.dev, 'dev'],
    [480, Y.release, 'release'],
    [530, Y.uat, 'uat'],
    [580, Y.dev, 'dev'],
    [620, Y.release, 'release'],
    [660, Y.prod, 'prod'],
    [700, Y.dev, 'dev'],
  ])
    d.commit({ x, y, tone });
  d.text({ x: 340, y: 212, label: 'deploy SIT', anchor: 'middle', size: 11 });
  d.text({ x: 480, y: 212, label: 'deploy UAT', anchor: 'middle', size: 11 });
  d.text({ x: 620, y: 212, label: 'deploy PROD', anchor: 'middle', size: 11 });
  d.text({ x: 400, y: 128, label: 'PR into sit', size: 11, tone: 'sit' });
  d.text({ x: 540, y: 78, label: 'PR into uat', size: 11, tone: 'uat' });
  d.text({ x: 650, y: 28, label: 'PR into prod', anchor: 'end', size: 11, tone: 'prod' });
  d.text({ x: 220, y: 312, label: 'one per ticket', anchor: 'middle', size: 11 });
  d.text({
    x: 10,
    y: 336,
    label:
      'release commits: deployed by the developer, then committed · solid: pull request merge · dashed: down-merge',
    size: 11,
  });
  return d;
}

// ── 4. Hotfix for a PROD issue ───────────────────────────────────────────────────
function hotfix() {
  const d = new Diagram(
    'hotfix',
    760,
    300,
    'A hotfix for a production issue',
    'Step 1: a hotfix branch is cut from prod. Step 2: the fix is made and tested on the UAT business unit, retrieved and committed. Step 3: mcdev build creates the PROD, SIT and DEV versions, the developer deploys them by hand and commits what the deployments saved into retrieve. Step 4: a pull request merges the hotfix into prod. Step 5: prod is merged down into uat, sit and dev.',
  );
  const Y = { prod: 40, uat: 90, sit: 140, dev: 190, hotfix: 250 };
  d.lane({ y: Y.prod, label: 'prod', tone: 'prod' });
  d.lane({ y: Y.uat, label: 'uat', tone: 'uat' });
  d.lane({ y: Y.sit, label: 'sit', tone: 'sit' });
  d.lane({ y: Y.dev, label: 'dev', tone: 'dev' });
  d.lane({ y: Y.hotfix, label: 'hotfix/*', tone: 'hotfix', x1: 210, x2: 350 });
  const link = (from, to, tone, dashed = false) =>
    d.line({ from, to, curve: true, tone, dashed, width: 2 });
  link([150, Y.prod], [210, Y.hotfix], 'hotfix');
  link([350, Y.hotfix], [430, Y.prod], 'hotfix');
  link([430, Y.prod], [500, Y.uat], 'prod', true);
  link([500, Y.uat], [560, Y.sit], 'uat', true);
  link([560, Y.sit], [620, Y.dev], 'sit', true);
  for (const [x, y, tone] of [
    [150, Y.prod, 'prod'],
    [210, Y.hotfix, 'hotfix'],
    [280, Y.hotfix, 'hotfix'],
    [350, Y.hotfix, 'hotfix'],
    [430, Y.prod, 'prod'],
    [500, Y.uat, 'uat'],
    [560, Y.sit, 'sit'],
    [620, Y.dev, 'dev'],
  ])
    d.commit({ x, y, tone });
  d.text({ x: 140, y: 24, label: '1 branch from prod', size: 11 });
  d.text({ x: 235, y: 280, label: '2 fix + test on UAT BU, retrieve', anchor: 'end', size: 11 });
  d.text({ x: 262, y: 280, label: '3 build PROD, SIT, DEV, deploy by hand, commit', size: 11 });
  d.text({ x: 440, y: 28, label: '4 PR → prod', size: 11 });
  d.text({ x: 500, y: 222, label: '5 down-merge prod → uat → sit → dev', size: 11 });
  return d;
}

// ── 5. One promotion, step by step ───────────────────────────────────────────────
function promotion() {
  const d = new Diagram(
    'promotion',
    760,
    250,
    'One promotion from DEV to SIT, step by step',
    'Step 1: pull the sit branch. Step 2: switch to the release branch. Step 3: run mcdev createDeltaPkg with range sit and purge, which writes the package into deploy only. Step 4: check the package and the warnings and errors of the build. Step 5: the developer runs mcdev deploy for the parent business unit, then for SIT. Step 6: commit what the deployment saved into retrieve. Step 7: open a pull request from the release branch into sit, review and merge it. Step 8: merge sit down into dev.',
  );
  const steps = [
    ['1 · Git', 'git pull', 'on branch sit', 'neutral'],
    ['2 · Git', 'git switch', 'release/2026-12', 'neutral'],
    ['3 · mcdev', 'createDeltaPkg', '--range sit --purge', 'dev'],
    ['4 · developer', 'check package', 'deploy/, warnings', 'neutral'],
    ['5 · developer', 'mcdev deploy', '_ParentBU_, then SIT', 'sit'],
    ['6 · Git', 'commit', 'retrieve/ after deploy', 'neutral'],
    ['7 · team', 'pull request', 'release/2026-12 → sit', 'neutral'],
    ['8 · Git', 'down-merge', 'sit → dev', 'neutral'],
  ];
  const xs = [10, 200, 390, 580];
  steps.forEach(([who, what, detail, tone], i) => {
    const row = i < 4 ? 0 : 1;
    const x = row === 0 ? xs[i] : xs[7 - i];
    const y = row === 0 ? 20 : 150;
    d.box({
      x,
      y,
      w: 170,
      h: 80,
      tone,
      label: what,
      mono: true,
      lines: [{ text: detail, mono: true }, who],
    });
  });
  for (let i = 0; i < 3; i++)
    d.line({ from: [xs[i] + 170, 60], to: [xs[i + 1] - 2, 60], arrow: true, width: 2 });
  d.line({ from: [665, 100], to: [665, 148], arrow: true, width: 2 });
  for (let i = 3; i > 0; i--)
    d.line({ from: [xs[i], 190], to: [xs[i - 1] + 172, 190], arrow: true, width: 2 });
  return d;
}

// ── 6. What each option keeps in Git ─────────────────────────────────────────────
function alternatives() {
  const d = new Diagram(
    'alternatives',
    760,
    330,
    'What each option keeps in Git',
    'Option A, used today, keeps the folders of the parent business unit and of DEV, SIT, UAT and PROD in Git. Option B keeps only the parent and DEV folders and builds SIT, UAT and PROD into an untracked deploy folder; it works today with a configuration change. Option C keeps only templates for the parent and the child business units and builds every business unit on demand; it needs new mcdev features.',
  );
  const cols = [
    [
      'A · every BU in Git',
      [
        ['_ParentBU_/', 'parent'],
        ['DEV/', 'dev'],
        ['SIT/', 'sit'],
        ['UAT/', 'uat'],
        ['PROD/', 'prod'],
      ],
      [],
      'works today',
      'sit',
    ],
    [
      'B · DEV + parent only',
      [
        ['_ParentBU_/', 'parent'],
        ['DEV/', 'dev'],
      ],
      ['SIT/', 'UAT/', 'PROD/'],
      'works today: config change',
      'uat',
    ],
    [
      'C · templates only',
      [
        ['template/ parent', 'parent'],
        ['template/ child', 'dev'],
      ],
      ['DEV/', 'SIT/', 'UAT/', 'PROD/'],
      'needs new mcdev features',
      'prod',
    ],
  ];
  cols.forEach(([head, kept, built, verdict, tone], c) => {
    const x = 10 + c * 250;
    d.box({ x, y: 10, w: 240, h: 40, label: head });
    let y = 64;
    for (const [label, t] of kept) {
      d.box({ x: x + 20, y, w: 200, h: 30, label, tone: t, mono: true });
      y += 38;
    }
    if (built.length) {
      d.box({
        x: x + 20,
        y,
        w: 200,
        h: 30 + 0,
        label: built.join(' '),
        lines: [],
        dashed: true,
        mono: true,
      });
      d.text({
        x: x + 120,
        y: y + 50,
        label: 'built per run, not in Git',
        anchor: 'middle',
        size: 11,
      });
    }
    d.text({ x: x + 120, y: 300, label: verdict, anchor: 'middle', size: 12, tone, bold: true });
  });
  return d;
}

export const DIAGRAMS = [
  environments,
  templating,
  branchOut,
  releaseFlow,
  hotfix,
  promotion,
  alternatives,
];

/** @returns {{ name: string, svg: string, drawio: string }[]} every diagram rendered */
export function renderAll() {
  return DIAGRAMS.map((make) => {
    const d = make();
    return { name: d.name, svg: d.svg(), drawio: d.drawio() };
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(SVG_DIR, { recursive: true });
  mkdirSync(DRAWIO_DIR, { recursive: true });
  for (const { name, svg, drawio } of renderAll()) {
    writeFileSync(path.join(SVG_DIR, `${name}.svg`), svg);
    writeFileSync(path.join(DRAWIO_DIR, `${name}.drawio`), drawio);
    console.log(`wrote ${name}.svg + ${name}.drawio`);
  }
}
