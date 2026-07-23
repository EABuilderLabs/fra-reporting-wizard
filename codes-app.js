/* Code lookup: instant search across all code sets + injury code builder. */
(function () {
  "use strict";

  const SETS = [].concat(
    typeof GENERATED_CODES !== "undefined" ? GENERATED_CODES : [],
    typeof MANUAL_CODES !== "undefined" ? MANUAL_CODES : []
  );
  // Present .55a coding sets first, then .54 cause codes, then lookups.
  const ORDER = ["natureInjury", "locationInjury", "illness", "jobCodes", "physicalAct",
    "locationCircumstance", "event", "tools", "probableReason", "causeCodes", "states", "railroads"];
  SETS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

  const $ = (s) => document.querySelector(s);
  const q = $("#q"), setFilter = $("#set-filter"), results = $("#results"), count = $("#count");

  SETS.forEach((s) => {
    const o = document.createElement("option");
    o.value = s.id;
    o.textContent = `Appendix ${s.appendix} — ${s.title}`;
    setFilter.appendChild(o);
  });

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render() {
    const term = q.value.trim().toLowerCase();
    const setId = setFilter.value;
    results.innerHTML = "";
    let shown = 0, total = 0;

    SETS.forEach((set) => {
      if (setId && set.id !== setId) return;
      const card = el("section", "card codeset");
      const head = el("h2", null, set.title);
      head.appendChild(el("span", "set-meta", ` Appendix ${set.appendix} · ${set.form}`));
      card.appendChild(head);
      if (set.note) card.appendChild(el("p", "note", set.note));

      let any = false;
      set.groups.forEach((g) => {
        const matches = g.codes.filter(([c, d]) => {
          total++;
          return !term || c.toLowerCase().includes(term) || d.toLowerCase().includes(term);
        });
        if (!matches.length) return;
        any = true;
        shown += matches.length;
        if (g.name && (set.groups.length > 1 || !term)) card.appendChild(el("h3", "group-name", g.name));
        const tbl = el("table", "codetable");
        matches.forEach(([c, d]) => {
          const tr = el("tr");
          tr.appendChild(el("td", "code-cell", c));
          tr.appendChild(el("td", null, d));
          tbl.appendChild(tr);
        });
        const wrap = el("div", "table-scroll");
        wrap.appendChild(tbl);
        card.appendChild(wrap);
      });

      // When browsing with no search term, collapse the huge sets behind <details>
      if (any) {
        if (!term && !setId && ["railroads", "causeCodes"].includes(set.id)) {
          const det = el("details");
          const sum = el("summary", null, `${set.title} — ${set.groups.reduce((n, g) => n + g.codes.length, 0)} codes (Appendix ${set.appendix}) — click to expand`);
          det.appendChild(sum);
          det.appendChild(card);
          results.appendChild(det);
        } else {
          results.appendChild(card);
        }
      }
    });

    count.textContent = term || setId
      ? `${shown} matching code${shown === 1 ? "" : "s"}`
      : "Browse below, or type to search all " + total + " codes.";
  }

  q.addEventListener("input", render);
  setFilter.addEventListener("change", render);

  /* ---- injury code builder ---- */
  const natureSet = SETS.find((s) => s.id === "natureInjury");
  const locSet = SETS.find((s) => s.id === "locationInjury");
  const bNature = $("#b-nature"), bPart = $("#b-part"), bCode = $("#b-code");

  if (natureSet && locSet && bNature) {
    bNature.appendChild(new Option("— select —", ""));
    natureSet.groups[0].codes.forEach(([c, d]) => bNature.appendChild(new Option(`${c} — ${d}`, c)));
    bPart.appendChild(new Option("— select —", ""));
    locSet.groups.forEach((g) => {
      const og = document.createElement("optgroup");
      og.label = g.name;
      g.codes.forEach(([c, d]) => og.appendChild(new Option(`${c} — ${d}`, c)));
      bPart.appendChild(og);
    });
    const update = () => {
      bCode.textContent = bNature.value && bPart.value ? bNature.value + bPart.value : "—";
    };
    bNature.addEventListener("change", update);
    bPart.addEventListener("change", update);
  }

  render();
})();
