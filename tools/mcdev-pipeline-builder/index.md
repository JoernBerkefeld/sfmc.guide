---
layout: page
title: "SFMC DevTools Pipeline Builder"
description: "Client-side wizard that turns your .mcdevrc.json into a git-based mcdev deployment pipeline plus a matching .mcdev-validations.js — all in your browser."
parent: Tools
parent_url: /tools/
permalink: /tools/mcdev-pipeline-builder/
logo: /assets/images/logos/pipeline-builder.svg
platforms:
  - engagement
---

<div class="mpb" id="mpb-app" aria-live="polite">

<!-- ══ Sticky builder sub-header (hidden on intake; hoisted into .layout-content in builder mode) ══
     The controller (`syncBuilderHeaderMount`) moves this node to be the first child of the tall
     `.layout-content` scroll container so `position:sticky` can pin it flush under the fixed
     site-header; on intake it is parked back here. Name + action slots are hydrated by
     `renderBuilderHeader`. The persistent Diagramforce fallback is a child of this node so the
     same hoist/park path keeps it on screen under the sticky bar on a long lineage board. -->
<div class="mpb-builder-header" id="mpb-builder-header">
  <div class="mpb-builder-header-identity">
    <svg class="mpb-builder-header-logo" viewBox="0 0 128 128" width="24" height="24"
         aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="124" height="124" rx="28" fill="#123A6B"/>
      <path transform="translate(18 11) scale(.92)" fill="#00A1E0" d="M8.3 27.13A19.45 19.45 0 0 1 41.62 7.61A17.54 17.54 0 0 1 69.68 11.23A21.74 21.74 0 1 1 74.17 52.54A15.78 15.78 0 0 1 53.54 58.99A17.92 17.92 0 0 1 20.19 58.24A16.89 16.89 0 0 1 8.3 27.13Z"/>
      <path d="M29 100H99" stroke="#6CC6F0" stroke-width="7"/>
      <rect x="15" y="86" width="28" height="28" rx="7.5" fill="#FFF"/>
      <rect x="50" y="86" width="28" height="28" rx="7.5" fill="#FFF"/>
      <rect x="85" y="86" width="28" height="28" rx="7.5" fill="#F08A00"/>
    </svg>
    <button type="button" id="mpb-builder-header-home" class="mpb-builder-header-title" aria-label="Start over (return to intake)" title="Start over (return to intake)">SFMC DevTools Pipeline Builder</button>
  </div>
  <span id="mpb-builder-header-name" class="mpb-builder-header-name"></span>
  <div id="mpb-builder-header-actions" class="mpb-builder-header-actions"></div>
  <!-- Persistent Diagramforce fallback: revealed when a pop-up is blocked. Header + lineage
       clicks show this host (the header Download panel closes on click). Output keeps its
       own in-section fallback. Nested here so it rides the header hoist. -->
  <div id="mpb-diagram-fallback-header" class="mpb-diagram-fallback" hidden>
    <p class="mpb-error" role="alert">Pop-up blocked. Allow pop-ups for this site, or copy the
      diagram JSON below and use <em>Load &amp; Import → Paste</em> in Diagramforce.</p>
    <textarea id="mpb-diagram-json-header" class="mpb-code-fallback" rows="8" readonly
              aria-label="Diagramforce diagram JSON"></textarea>
    <button type="button" id="mpb-copy-diagram-header" class="mpb-btn mpb-btn--secondary">Copy JSON</button>
  </div>
</div>

{% include video.html id="gUvLH2na0rU" poster="pipeline-builder-intro" title="Pipeline Builder: set up your mcdev deployments by drag and drop" length="0:39" more_id="7pT4YW3L-FA" more_length="1:33" %}

<div class="mpb-callout mpb-callout--scope" role="note">
  <strong>For SFMC DevTools (<code>mcdev</code>) pipelines only.</strong>
  This builder generates git-based deployment configuration
  (<code>createDeltaPkg</code> + <code>branchSourceTargetMapping</code>) for the
  <a href="/tools/mcdev/">mcdev</a> CLI. It does <em>not</em> apply to other SFMC
  deployment frameworks — their configuration models differ and the generated files
  will not work with them.
</div>

<div class="mpb-callout mpb-callout--version" role="note">
  <strong>Requires <code>mcdev</code> &ge; v8.3.0.</strong>
  The shared-DE parent pipeline relies on type-specific marketList
  <code>filter.include</code>/<code>filter.exclude</code> keys, first shipped in v8.3.0.
  Regex market variables require <code>mcdev</code> 10 or later; matching is global
  and case-sensitive. Use <code>aA</code> in a market-variable cell to draft regex
  settings and <code>.*</code> to confirm switching back to text.
  When reusing existing markets, their original values stay unchanged; builder edits
  are retained in <code>mpb_pipeline</code> only.
</div>

<div class="mpb-callout mpb-callout--security" role="note">
  <strong>Security first.</strong>
  Everything runs locally in your browser. Your config is never uploaded to a server.
  Saved sessions live in this browser's <code>localStorage</code> only.
  Accidental sharing of the wrong file (for example the credentials / auth file) is auto-rejected and not logged anywhere.
</div>

<!-- ── Persistent status banners (storage disabled / quota / tab-lock / external change) ── -->
<div id="mpb-banners" class="mpb-banners" aria-live="assertive"></div>

<!-- ════════════════════════ STEP: INTAKE ════════════════════════ -->
<section id="mpb-step-intake" class="mpb-step" data-step="intake" aria-labelledby="mpb-intake-h">
  <h2 id="mpb-intake-h">Load your <code>.mcdevrc.json</code></h2>

  <div class="mpb-intake-grid">
    <div id="mpb-dropzone" class="mpb-dropzone" role="button" tabindex="0"
         aria-describedby="mpb-dropzone-hint">
      <p>Drag &amp; drop your <code>.mcdevrc.json</code> here</p>
      <p id="mpb-dropzone-hint" class="text-sm text-muted">or use the button below</p>
      <label class="mpb-btn mpb-btn--secondary" for="mpb-file-input">
        Choose file…
      </label>
      <input type="file" id="mpb-file-input" accept=".json,application/json" hidden>
    </div>

    <div class="mpb-paste">
      <label for="mpb-paste-input">…or paste the JSON content</label>
      <textarea id="mpb-paste-input" rows="8" spellcheck="false"
                placeholder='{ "credentials": { … }, "options": { … } }'></textarea>
      <button type="button" id="mpb-paste-btn" class="mpb-btn mpb-btn--secondary">
        Use pasted JSON
      </button>
    </div>

  </div>

  <div id="mpb-intake-error" class="mpb-error" role="alert" hidden></div>

  <h3>Saved sessions in this browser</h3>
  <div id="mpb-saved-list" class="mpb-saved-list" aria-label="Saved sessions"></div>
  <div id="mpb-storage-gauge" class="mpb-storage-gauge" aria-hidden="true"></div>
</section>

<!-- ════════════════════════ WIZARD SHELL (dynamic steps) ════════════════════════ -->
<div id="mpb-wizard" class="mpb-wizard" hidden>
  <nav class="mpb-stepper" id="mpb-stepper" aria-label="Wizard progress"></nav>
  <div class="mpb-wizard-nav mpb-wizard-nav--top">
    <button type="button" id="mpb-back-top" class="mpb-btn mpb-btn--secondary">← Back</button>
    <button type="button" id="mpb-next-top" class="mpb-btn mpb-btn--primary">Next →</button>
  </div>
  <div id="mpb-step-host" class="mpb-step-host"></div>

  <!-- Download is the last wizard step. Markup stays static (not rebuilt in makeElement). -->
  <section id="mpb-step-output" class="mpb-step" data-step="output" hidden aria-labelledby="mpb-output-h">
    <h2 id="mpb-output-h">Download your files</h2>

    <div id="mpb-download-guard" class="mpb-error" role="alert" hidden></div>

    <div class="mpb-output-grid">
      <div class="mpb-output-card" id="mpb-output-config">
        <h3><code>.mcdevrc.json</code></h3>
        <div class="mpb-output-actions">
          <button type="button" id="mpb-dl-config" class="mpb-btn mpb-btn--primary">
            Download config
          </button>
          <button type="button" id="mpb-copy-config" class="mpb-btn mpb-btn--secondary">
            Copy
          </button>
        </div>
        <p class="mpb-dl-hint">Some browsers save this without the leading dot — rename it to <code>.mcdevrc.json</code> if needed.</p>
        <div class="mpb-output-options" id="mpb-config-options">
          <label>
            <input type="checkbox" id="mpb-opt-adopt-existing" disabled>
            Reuse existing markets &amp; market lists — override the ones this tool would create when they already cover everything (pro)
          </label>
          <details id="mpb-adopt-missing" hidden>
            <summary>Why is this disabled?</summary>
            <ul id="mpb-adopt-missing-list"></ul>
          </details>
          <label>
            <input type="checkbox" id="mpb-opt-strip-foreign">
            Remove non-mpb created markets and market lists (only keep "mpb_" prefixed entries)
          </label>
        </div>
        <textarea id="mpb-config-fallback" class="mpb-code-fallback" rows="10" readonly
                  aria-label="Generated .mcdevrc.json"></textarea>
      </div>

      <div class="mpb-output-card" id="mpb-output-validations">
        <h3><code>.mcdev-validations.js</code></h3>
        <div class="mpb-output-actions">
          <button type="button" id="mpb-dl-validations" class="mpb-btn mpb-btn--primary">
            Download validations
          </button>
          <button type="button" id="mpb-copy-validations" class="mpb-btn mpb-btn--secondary">
            Copy
          </button>
        </div>
        <p class="mpb-dl-hint">Some browsers save this without the leading dot — rename it to <code>.mcdev-validations.js</code> if needed.</p>
        <textarea id="mpb-validations-fallback" class="mpb-code-fallback" rows="10" readonly
                  aria-label="Generated .mcdev-validations.js"></textarea>
      </div>
    </div>

    <h2>Architecture diagrams</h2>
    <div class="mpb-output-grid">
      <div class="mpb-diagram-cta">
        <button type="button" id="mpb-open-diagramforce" class="mpb-btn mpb-btn--secondary">
          Open in Diagramforce ↗
        </button>
        <p class="text-sm text-muted">
          Opens the third-party <a href="https://diagramforce.com" rel="noopener">diagramforce.com</a>
          in a new tab and hands the pipeline shape over locally via <code>postMessage</code> —
          no server, no account. Your BU names are only used to draw the diagram in your own browser tab.
        </p>
        <div id="mpb-diagram-fallback" class="mpb-diagram-fallback" hidden>
          <p class="mpb-error" role="alert">Pop-up blocked. Allow pop-ups for this site, or copy the
            diagram JSON below and use <em>Load &amp; Import → Paste</em> in Diagramforce.</p>
          <textarea id="mpb-diagram-json" class="mpb-code-fallback" rows="8" readonly
                    aria-label="Diagramforce diagram JSON"></textarea>
          <button type="button" id="mpb-copy-diagram" class="mpb-btn mpb-btn--secondary">Copy JSON</button>
        </div>
      </div>

      <div class="mpb-diagram-cta">
        <button type="button" id="mpb-open-drawio" class="mpb-btn mpb-btn--secondary">
          Open in draw.io ↗
        </button>
        <p class="text-sm text-muted">
          Opens the third-party <a href="https://app.diagrams.net" rel="noopener">draw.io</a>
          in a new tab with the pipeline drawn as native mxGraph swimlanes — no server, no account.
          If the diagram is too large for the URL, a <code>pipeline.drawio</code> file downloads
          instead for you to open in draw.io.
        </p>
      </div>
    </div>

  </section>

  <div class="mpb-wizard-nav">
    <button type="button" id="mpb-back" class="mpb-btn mpb-btn--secondary">← Back</button>
    <button type="button" id="mpb-next" class="mpb-btn mpb-btn--primary">Next →</button>
  </div>
  <div id="mpb-step-error" class="mpb-error" role="alert" aria-live="assertive" hidden></div>
</div>

</div>

<!-- SortableJS (UMD, attaches window.Sortable) powers the drag-and-drop BU-assignment board.
     Pinned to 1.15.7 with a Subresource-Integrity hash verified against cdnjs's published SRI.
     External CDN URL — NOT run through cache_bust. Loaded (defer) before the controller so
     window.Sortable is present when the board renders; the controller degrades gracefully to a
     dropdown-only board if this fails to load. -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/Sortable/1.15.7/Sortable.min.js"
        integrity="sha512-ri8dokds012Oxz+iFzMs4KNJXVc+h7J1zq6unM1NTtzBLj4jD1R5BWiK6QycK0TdSdkt7zYcIcv6sUPhmYkbdQ=="
        crossorigin="anonymous" referrerpolicy="no-referrer" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-config-builder.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-validations-builder.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-drawio.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-diagramforce.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-core.js' | relative_url | cache_bust }}" defer></script>
 <script src="{{ '/assets/js/mcdev-pipeline-persistence.js' | relative_url | cache_bust }}" defer></script>
 <script src="{{ '/assets/js/mcdev-pipeline-builder-header.js' | relative_url | cache_bust }}" defer></script>
 <script src="{{ '/assets/js/mcdev-pipeline-step-environment-order.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-step-production-confirm.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-market-variable-editor.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-step-market-variables.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-step-suffixes.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-step-rules.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-step-bu-assign.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-step-lineage.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-intake.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-mode.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-output.js' | relative_url | cache_bust }}" defer></script>
<script src="{{ '/assets/js/mcdev-pipeline-builder.js' | relative_url | cache_bust }}" defer></script>
