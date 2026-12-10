// Search, sort and discrepancy-type filter for the differs-from-docs card list
// (_includes/differs-from-docs-list.html), used by /engagement/differs-from-docs/ and /next/differs-from-docs/.
(function () {
  "use strict";
  const sortSel = document.querySelector("#dfd-sort");
  const dtypeBox = document.querySelector("#dfd-dtype-filter");
  const searchInput = document.querySelector("#dfd-search");
  const countElement = document.querySelector("#dfd-count");
  const containers = {};
  let index;
  const containerNodes = document.querySelectorAll(".dfd-chapter");
  for (index = 0; index < containerNodes.length; index++) {
    containers[containerNodes[index].dataset.part] = containerNodes[index];
  }
  let cards = Array.prototype.slice.call(document.querySelectorAll(".dfd-card"));
  const TOTAL = cards.length;
  const checkboxes = dtypeBox
    ? Array.prototype.slice.call(dtypeBox.querySelectorAll('input[type="checkbox"]'))
    : [];

  const SEV_ORDER = { high: 0, medium: 1, low: 2 };
  const DTYPE_ORDER = { A1: 0, A2: 1, A3: 2, A4: 3, A5: 4, A6: 5, A7: 6 };

  function activeDtypes() {
    const set = new Set();
    for (const checkbox of checkboxes) {
      if (checkbox.checked) {
        set.add(checkbox.value);
      }
    }
    return set;
  }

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
    const dtypes = activeDtypes();
    const query = searchInput ? searchInput.value.toLowerCase() : "";
    let total = 0;
    let k, card, dtype, name, visible;

    for (k = 0; k < cards.length; k++) {
      card = cards[k];
      dtype = card.dataset.dtype;
      name = (card.dataset.name || "").toLowerCase();
      visible = true;
      if (!dtypes.has(dtype)) { visible = false; }
      if (visible && !fuzzyMatch(query, name)) { visible = false; }
      if (visible) {
        card.classList.remove("is-hidden");
        total += 1;
      } else {
        card.classList.add("is-hidden");
      }
    }

    if (countElement) {
      countElement.textContent = "Showing " + total + " of " + TOTAL + " entries";
    }
  }

  function sortKey(card, mode) {
    if (mode === "severity") {
      const s = SEV_ORDER[card.dataset.severity];
      return s === undefined ? 99 : s;
    }
    if (mode === "discrepancy") {
      const d = DTYPE_ORDER[card.dataset.dtype];
      return d === undefined ? 99 : d;
    }
    return 0; // object handled separately (grouped)
  }

  function cardName(card) {
    return (card.dataset.name || "").toLowerCase();
  }

  function byName(a, b) {
    const na = cardName(a), nb = cardName(b);
    return na < nb ? -1 : na > nb ? 1 : 0;
  }

  function sortCards() {
    const mode = sortSel ? sortSel.value : "severity";
    const container = containers.all;
    if (!container) { return; }
    const group = Array.prototype.slice.call(container.querySelectorAll(".dfd-card"));
    let ordered;
    if (mode === "object") {
      // Group by data-object (alphabetically), then sort by name within
      // each category bucket.
      const objectOrder = [];
      const buckets = new Map();
      for (const element of group) {
        const object = element.dataset.object || "";
        if (!buckets.has(object)) { buckets.set(object, []); objectOrder.push(object); }
        buckets.get(object).push(element);
      }
      objectOrder.sort(function (a, b) {
        const la = a.toLowerCase(), lb = b.toLowerCase();
        return la < lb ? -1 : la > lb ? 1 : 0;
      });
      ordered = [];
      for (const element of objectOrder) {
        const bucket = buckets.get(element).toSorted(byName);
        ordered.push(...bucket);
      }
    } else {
      // Primary numeric key (severity or discrepancy), secondary by name.
      const decorated = Array.from(group, element => ({ card: element, key: sortKey(element, mode) }));
      decorated.sort(function (a, b) {
        return a.key - b.key || byName(a.card, b.card);
      });
      ordered = [];
      for (const element of decorated) {
        ordered.push(element.card);
      }
    }
    for (const element of ordered) {
      container.append(element);
    }
    // Rebuild the master card list to reflect new DOM order.
    cards = Array.prototype.slice.call(document.querySelectorAll(".dfd-card"));
  }

  function refresh() {
    sortCards();
    apply();
  }

  if (sortSel) { sortSel.addEventListener("change", refresh); }
  if (searchInput) { searchInput.addEventListener("input", apply); }
  for (index = 0; index < checkboxes.length; index++) {
    checkboxes[index].addEventListener("change", apply);
  }

  function setAllDtypes(state) {
    for (const checkbox of checkboxes) {
      checkbox.checked = state;
    }
    apply();
  }
  const allButton = document.querySelector("#dfd-dtype-all");
  const noneButton = document.querySelector("#dfd-dtype-none");
  if (allButton) {
    allButton.addEventListener("click", function () { setAllDtypes(true); });
  }
  if (noneButton) {
    noneButton.addEventListener("click", function () { setAllDtypes(false); });
  }

  refresh();
})();
