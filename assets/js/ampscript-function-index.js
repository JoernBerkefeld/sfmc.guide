// Search, filters and sorting for the AMPscript function index (_includes/ampscript-function-index.html).
// Values computed at build time come from data attributes on #afi-count.
(function () {
  "use strict";
  const searchInput = document.querySelector("#afi-search");
  const catSel = document.querySelector("#afi-category");
  const stateSel = document.querySelector("#afi-state");
  const mappingSel = document.querySelector("#afi-mapping");
  const ssjsMappingSel = document.querySelector("#afi-ssjs-mapping");
  const sortSel = document.querySelector("#afi-sort");
  const countElement = document.querySelector("#afi-count");
  const body = document.querySelector("#afi-body");
  if (!body) { return; }
  const table = body.parentNode;

  // The Handlebars and SSJS columns can each be rendered as an optional (hidden)
  // column; reveal one whenever its own mapping filter narrows the list, so the
  // equivalents you filter by become visible.
  function syncMapCols() {
    if (!table) { return; }
    table.classList.toggle("cat-show-hbcol", !!(mappingSel && mappingSel.value !== ""));
    table.classList.toggle("cat-show-ssjscol", !!(ssjsMappingSel && ssjsMappingSel.value !== ""));
  }

  let rows = Array.prototype.slice.call(body.querySelectorAll(".cat-row"));
  const TOTAL = rows.length;
  const VERIFIED = countElement ? countElement.dataset.verified : "";
  const NOUN = countElement ? countElement.dataset.noun : "";
  const STATE_ORDER = { verified: 0, unverified: 1 };

  // VS Code-style subsequence match: every query char must appear in order
  // within the haystack, but not necessarily contiguously. Both are lowercased.
  function fuzzyMatch(query, haystack) {
    if (!query) { return true; }
    let qi = 0;
    for (let hi = 0; hi < haystack.length && qi < query.length; hi++) {
      if (haystack.charAt(hi) === query.charAt(qi)) { qi += 1; }
    }
    return qi === query.length;
  }

  function apply() {
    const query = searchInput ? searchInput.value.toLowerCase() : "";
    const cat = catSel ? catSel.value : "";
    const state = stateSel ? stateSel.value : "";
    const mapping = mappingSel ? mappingSel.value : "";
    const ssjsMapping = ssjsMappingSel ? ssjsMappingSel.value : "";
    let total = 0;
    let k, row, visible;

    for (k = 0; k < rows.length; k++) {
      row = rows[k];
      visible = true;
      if (cat && row.dataset.category !== cat) { visible = false; }
      if (visible && state && row.dataset.state !== state) { visible = false; }
      if (visible && mapping && row.dataset.mapping !== mapping) { visible = false; }
      if (visible && ssjsMapping && row.dataset.ssjsMapping !== ssjsMapping) { visible = false; }
      if (visible && !fuzzyMatch(query, row.dataset.name || "")) { visible = false; }
      if (visible) {
        row.classList.remove("is-hidden");
        total += 1;
      } else {
        row.classList.add("is-hidden");
      }
    }

    if (countElement) {
      countElement.textContent =
        "Showing " + total + " of " + TOTAL + " " + NOUN + " — " + VERIFIED + " runtime verified";
    }
  }

  function rowName(row) {
    return row.dataset.name || "";
  }

  function byName(a, b) {
    const na = rowName(a), nb = rowName(b);
    return na < nb ? -1 : na > nb ? 1 : 0;
  }

  function sortRows() {
    const mode = sortSel ? sortSel.value : "name";
    const group = Array.prototype.slice.call(body.querySelectorAll(".cat-row"));
    let ordered;

    switch (mode) {
    case "category": {
      // Group by category (alphabetically), then by name within each bucket.
      const catOrder = [];
      const buckets = new Map();
      for (const element of group) {
        const c = element.dataset.category || "";
        if (!buckets.has(c)) { buckets.set(c, []); catOrder.push(c); }
        buckets.get(c).push(element);
      }
      catOrder.sort(function (a, b) {
        const la = a.toLowerCase(), lb = b.toLowerCase();
        return la < lb ? -1 : la > lb ? 1 : 0;
      });
      ordered = [];
      for (const element of catOrder) {
        ordered.push(...buckets.get(element).toSorted(byName));
      }
    
    break;
    }
    case "version": {
      // Oldest API version first; Engagement-only rows (no version) last.
      const versioned = [];
      for (const element of group) {
        const raw = element.dataset.version;
        const number_ = raw ? Math.trunc(Number(raw)) : NaN;
        versioned.push({ row: element, key: Number.isNaN(number_) ? Infinity : number_ });
      }
      versioned.sort(function (a, b) {
        return a.key - b.key || byName(a.row, b.row);
      });
      ordered = [];
      for (const element of versioned) {
        ordered.push(element.row);
      }
    
    break;
    }
    case "state": {
      // Verified first, then by name.
      const decorated = [];
      for (const element of group) {
        const s = STATE_ORDER[element.dataset.state];
        decorated.push({ row: element, key: s === undefined ? 99 : s });
      }
      decorated.sort(function (a, b) {
        return a.key - b.key || byName(a.row, b.row);
      });
      ordered = [];
      for (const element of decorated) {
        ordered.push(element.row);
      }
    
    break;
    }
    default: {
      ordered = [...group];
      ordered.sort(byName);
    }
    }

    for (const element of ordered) {
      body.append(element);
    }
    // Rebuild the master row list to reflect new DOM order.
    rows = Array.prototype.slice.call(body.querySelectorAll(".cat-row"));
  }

  function refresh() {
    sortRows();
    apply();
  }

  if (searchInput) { searchInput.addEventListener("input", apply); }
  if (catSel) { catSel.addEventListener("change", apply); }
  if (stateSel) { stateSel.addEventListener("change", apply); }
  if (mappingSel) { mappingSel.addEventListener("change", function () { syncMapCols(); apply(); }); }
  if (ssjsMappingSel) { ssjsMappingSel.addEventListener("change", function () { syncMapCols(); apply(); }); }
  if (sortSel) { sortSel.addEventListener("change", refresh); }

  syncMapCols();
  refresh();
})();
