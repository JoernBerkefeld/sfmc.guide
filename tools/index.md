---
layout: page
title: "Tools"
description: "Editor, CI, CLI, and ecosystem tooling for Marketing Cloud Engagement and Marketing Cloud Next."
permalink: /tools/
---

Architect-oriented catalog of tooling. Every entry shows whether it targets **Engagement**, **Next**, or both.

<div class="tools-legend">
  <span><span class="platform-badge platform-badge--engagement">Engagement</span> Marketing Cloud Engagement</span>
  <span><span class="platform-badge platform-badge--next">Next</span> Marketing Cloud Next</span>
</div>

{% include callout.html type="tip" title="Language reference" content="SSJS API docs stay on [ssjs.guide](https://ssjs.guide). This section is about the toolchain around the platforms." %}

## SFMC DevTools

<div class="tool-grid">
<a class="tool-card" href="/tools/vscode-sfmc-devtools/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/mcdev.png" alt="" width="28" height="28">SFMC DevTools for VS Code</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Graphical VS Code interface for mcdev — retrieve and deploy without living in the terminal.</div>
</a>
<a class="tool-card" href="/tools/mcdev-pipeline-builder/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/pipeline-builder.svg" alt="" width="28" height="28">SFMC DevTools Pipeline Builder</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Client-side wizard that turns your <code>.mcdevrc.json</code> into a git-based mcdev deployment pipeline plus a matching <code>.mcdev-validations.js</code>. For SFMC DevTools / mcdev only; requires mcdev &ge; v8.3.0.</div>
</a>
<a class="tool-card" href="/tools/mcdev/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/mcdev.png" alt="" width="28" height="28">SFMC DevTools (mcdev) <span class="platform-badge platform-badge--cli">CLI</span></div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">CLI to retrieve, deploy, and version Marketing Cloud Engagement metadata as code across business units.</div>
</a>
<a class="tool-card" href="/tools/eslint-plugin-mcdev/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/eslint-plugin-mcdev.svg" alt="" width="28" height="28">eslint-plugin-mcdev</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Runs your own mcdev validation rules as a pull request check in GitHub, GitLab or Bitbucket, and in the editor.</div>
</a>
<a class="tool-card" href="/tools/mcp-server-mcdev/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/mcp-server-mcdev.svg" alt="" width="28" height="28">MCP Server for mcdev</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Lets AI assistants run mcdev for you, check your mcdev config, and search the mcdev documentation.</div>
</a>
</div>

## Marketing Cloud Next

<div class="tool-grid">
<a class="tool-card" href="/tools/sf-plugin-data/">
  <div class="tool-card-title">sf-plugin-data <span class="platform-badge platform-badge--cli">CLI</span></div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Salesforce CLI plugin (<code>sf data360</code>) to retrieve, preview, deploy and delete Data 360 configuration per data space, publish segments and calculated insights, and export segment members.</div>
</a>
<a class="tool-card" href="/tools/sf-plugin-cms/">
  <div class="tool-card-title">sf-plugin-cms <span class="platform-badge platform-badge--cli">CLI</span></div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Salesforce CLI plugin (<code>sf cms</code>) to retrieve, preview, deploy, delete, publish and unpublish 24 CMS types (emails, templates, landing pages, forms, media, messages, brands and more) between a workspace and files in Git.</div>
</a>
<a class="tool-card" href="/tools/sf-plugin-mcnext/">
  <div class="tool-card-title">sf-plugin-mcnext <span class="platform-badge platform-badge--cli">CLI</span></div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Salesforce CLI plugin for Marketing Cloud Next (in development).</div>
  <div class="tool-card-meta">WIP</div>
</a>
</div>

## SFMC Data Loader

<div class="tool-grid">
<a class="tool-card" href="/tools/sfmc-dataloader/#vscode">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/data-loader.svg" alt="" width="28" height="28">SFMC Data Loader for VS Code</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Load and export Data Extension records from the VS Code editor.</div>
</a>
<a class="tool-card" href="/tools/sfmc-dataloader/#desktop-app">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/data-loader.svg" alt="" width="28" height="28">SFMC Data Loader App</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Cross-platform desktop app for bulk Data Extension imports and exports.</div>
</a>
<a class="tool-card" href="/tools/sfmc-dataloader/#cli">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/data-loader.svg" alt="" width="28" height="28">sfmc-dataloader <span class="platform-badge platform-badge--cli">CLI</span></div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">CLI for bulk import and export of Data Extension rows — built for automation.</div>
</a>
</div>

## Language Intelligence & AI

<div class="tool-grid">
<a class="tool-card" href="/tools/vscode-sfmc-language/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/language-service.svg" alt="" width="28" height="28">SFMC Language Service</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">VS Code / Cursor extension for AMPscript, SSJS, Handlebars, and SFMC HTML — completions, hover, diagnostics, formatting, snippets.</div>
</a>
<a class="tool-card" href="/tools/chrome-sfmc-ux-tools/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/sfmc-ux-tools.svg" alt="" width="28" height="28">SFMC UX Tools (Chrome)</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Chrome extension with quiet fixes inside Marketing Cloud's own screens — a calendar of all automations, several automations or users changed at once, dates in your own time zone, settings and business rules of all business units side by side, the Audit Trail on screen, search records on any field, delete in Mobile Studio, links to send to a coworker, and help with AMPscript, SSJS and Handlebars in its code editors.</div>
</a>
<a class="tool-card" href="/tools/mcp-server-sfmc/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/mcp-server-sfmc.svg" alt="" width="28" height="28">MCP Server for SFMC</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Model Context Protocol server that gives AI assistants accurate AMPscript, SSJS, and Handlebars knowledge.</div>
</a>
<a class="tool-card" href="/tools/sfmc-language-lsp/">
  <div class="tool-card-title">sfmc-language-lsp</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">The language server behind the SFMC Language Service, for developers who want the same AMPscript, SSJS and Handlebars support in another editor.</div>
</a>
<a class="tool-card" href="/tools/sql-converter/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/sql-converter.svg" alt="" width="28" height="28">SQL Converter</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Turns a SQL query into SSJS, AMPscript or Handlebars lookup code, and lookup code back into SQL, in your browser.</div>
</a>
<a class="tool-card" href="/tools/vscode-mso-conditionals/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/mso-conditionals.svg" alt="" width="28" height="28">MSO Conditionals (VS Code)</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Hover translations and snippets for Outlook MSO conditional comments in HTML email.</div>
</a>
</div>

## Linting & Formatting

<div class="tool-grid">
<a class="tool-card" href="/tools/eslint-plugin-sfmc/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/eslint-plugin-sfmc.svg" alt="" width="28" height="28">eslint-plugin-sfmc</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">ESLint rules for AMPscript, SSJS, and Handlebars — shared team policy for editor and CI, including Next configs.</div>
</a>
<a class="tool-card" href="/tools/eslint-plugin-mso-email/">
  <div class="tool-card-title">eslint-plugin-mso-email</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">ESLint rules for Outlook (MSO) conditional comments, VML and layout tables in HTML email.</div>
</a>
<a class="tool-card" href="/tools/prettier-plugin-sfmc/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/prettier-plugin-sfmc.svg" alt="" width="28" height="28">prettier-plugin-sfmc</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Prettier plugin for AMPscript, SSJS, Handlebars, and SQL with SFMC-friendly defaults.</div>
</a>
</div>

## VSCode Extension Packs

<div class="tool-grid">
<a class="tool-card" href="/tools/vscode-sfmc-extension-pack/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/sfmc-extension-pack.png" alt="" width="28" height="28">SFMC Extension Pack</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Essential SFMC VS Code extensions bundled for a ready-to-go setup.</div>

</a>
<a class="tool-card" href="/tools/vscode-sfmc-extension-pack-expanded/">
  <div class="tool-card-title"><img class="tool-logo" src="/assets/images/logos/sfmc-extension-pack-expanded.png" alt="" width="28" height="28">SFMC Extension Pack (Expanded)</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Full SFMC toolset plus complementary editor tooling for power users.</div>
</a>
</div>

## Community and ecosystem

Third-party tools that help Engagement teams. None of these are Marketing Cloud Next tools.

<div class="tool-grid">
<a class="tool-card" href="https://dataviews.io/" target="_blank" rel="noopener">
  <div class="tool-card-title">dataviews.io</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Community reference for Engagement Data Views — schemas and relationships.</div>
</a>
<a class="tool-card" href="https://diagramforce.com/" target="_blank" rel="noopener">
  <div class="tool-card-title">Diagramforce</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
    <span class="platform-badge platform-badge--next">Next</span>
  </div>
  <div class="tool-card-desc">Free browser-based diagram editor for architecture, data models, BPMN, Flows, and more.</div>
</a>
<a class="tool-card" href="https://marketplace.visualstudio.com/items?itemName=FiB.ssjs-vsc" target="_blank" rel="noopener">
  <div class="tool-card-title">SSJS Manager</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">VS Code extension for SSJS/AMPscript development with Cloud Page preview and linting (FiB).</div>
</a>
<a class="tool-card" href="https://marketplace.visualstudio.com/items?itemName=sergey-agadzhanov.AMPscript" target="_blank" rel="noopener">
  <div class="tool-card-title">MCFS [AMPScript]</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">VS Code virtual filesystem into Engagement Content Builder with AMPscript highlighting and snippets.</div>
</a>
<a class="tool-card" href="https://chromewebstore.google.com/detail/sfmc-companion/kllkonffdjfimimaellfmgnakhlbeicg" target="_blank" rel="noopener">
  <div class="tool-card-title">SFMC Companion</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">Chrome extension that maps relationships between Engagement objects (Automations, Queries, DEs, and more).</div>
</a>
<a class="tool-card" href="https://www.ampscript.io/" target="_blank" rel="noopener">
  <div class="tool-card-title">ampscript.io</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">AMPscript syntax validation and highlighting in the browser.</div>
</a>
<a class="tool-card" href="https://github.com/adessoSE/ssjs-webpack" target="_blank" rel="noopener">
  <div class="tool-card-title">SSJS Framework</div>
  <div class="platform-badges">
    <span class="platform-badge platform-badge--engagement">Engagement</span>
  </div>
  <div class="tool-card-desc">It creates sfmc compatible SSJS from modern Javascript.</div>
</a>
</div>

## Articles

- [Why the SFMC Language Service Is Great on Its Own, and Even Better With ESLint and Prettier](/tools/language-service-eslint-prettier/)
