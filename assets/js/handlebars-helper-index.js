// Search, filters and sorting for the Handlebars helper index (_includes/handlebars-helper-index.html).
// Values computed at build time come from data attributes on #hbi-count.
(function () {
  "use strict";
  const searchInput = document.querySelector("#hbi-search");
  const catSel = document.querySelector("#hbi-category");
  const originSel = document.querySelector("#hbi-origin");
  const mappingSel = document.querySelector("#hbi-mapping");
  const sortSel = document.querySelector("#hbi-sort");
  const countElement = document.querySelector("#hbi-count");
  const body = document.querySelector("#hbi-body");
  if (!body) { return; }
  const table = body.parentNode;

  // The AMPscript column is only rendered as an optional (hidden) column on the
  // helper page; reveal it whenever the mapping filter narrows the list.
  function syncMapCol() {
    if (!table) { return; }
    const on = mappingSel && mappingSel.value !== "";
    table.classList.toggle("cat-show-mapcol", !!on);
  }

  let rows = Array.prototype.slice.call(body.querySelectorAll(".cat-row"));
  const TOTAL = rows.length;
  const SUFFIX = countElement ? countElement.dataset.suffix : "";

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
    const origin = originSel ? originSel.value : "";
    const mapping = mappingSel ? mappingSel.value : "";
    let total = 0;
    let k, row, visible;

    for (k = 0; k < rows.length; k++) {
      row = rows[k];
      visible = true;
      if (cat && row.dataset.category !== cat) { visible = false; }
      if (visible && origin && row.dataset.origin !== origin) { visible = false; }
      if (visible && mapping && row.dataset.mapping !== mapping) { visible = false; }
      if (visible && !fuzzyMatch(query, row.dataset.name || "")) { visible = false; }
      if (visible) {
        row.classList.remove("is-hidden");
        total += 1;
      } else {
        row.classList.add("is-hidden");
      }
    }

    if (countElement) {
      countElement.textContent = "Showing " + total + " of " + TOTAL + " helpers" + SUFFIX;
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

    if (mode === "category") {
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
    } else if (mode === "version") {
      // Oldest API version first; rows without one last.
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
    } else {
      ordered = [...group];
      ordered.sort(byName);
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
  if (originSel) { originSel.addEventListener("change", apply); }
  if (mappingSel) { mappingSel.addEventListener("change", function () { syncMapCol(); apply(); }); }
  if (sortSel) { sortSel.addEventListener("change", refresh); }

  syncMapCol();
  refresh();
})();
