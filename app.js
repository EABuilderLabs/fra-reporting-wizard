/* Wizard engine — walks RULES, keeps a breadcrumb trail, renders results. */
(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const stage = $("#stage");
  const trailEl = $("#trail");

  /* ---- editable monetary threshold, persisted locally ---- */
  const thresholdInput = $("#threshold");
  const savedThreshold = localStorage.getItem("fraThreshold");
  thresholdInput.value = savedThreshold || DEFAULT_THRESHOLD;
  thresholdInput.addEventListener("change", () => {
    const v = parseInt(thresholdInput.value, 10);
    if (!isNaN(v) && v > 0) localStorage.setItem("fraThreshold", String(v));
  });
  function threshold() {
    const v = parseInt(thresholdInput.value, 10);
    return isNaN(v) ? DEFAULT_THRESHOLD : v;
  }
  const money = (n) => "$" + Number(n).toLocaleString("en-US");

  /* ---- navigation state ---- */
  let trail = []; // [{nodeId, answer}]

  function go(nodeId) {
    render(nodeId);
  }

  function answer(nodeId, opt) {
    trail.push({ nodeId, answer: opt.label });
    render(opt.next);
  }

  function back() {
    const last = trail.pop();
    render(last ? last.nodeId : RULES.start);
  }

  function restart() {
    trail = [];
    render(RULES.start);
  }

  /* ---- rendering ---- */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function renderCites(node, parent) {
    if (!node.cite || !node.cite.length) return;
    const c = el("p", "cites");
    c.appendChild(el("span", "cites-label", "Guide citations: "));
    node.cite.forEach((ct, i) => {
      if (i) c.appendChild(document.createTextNode(" · "));
      c.appendChild(el("span", "cite", ct.ref));
    });
    parent.appendChild(c);
  }

  function renderTrail() {
    trailEl.innerHTML = "";
    if (!trail.length) { trailEl.hidden = true; return; }
    trailEl.hidden = false;
    trail.forEach((step) => {
      const node = RULES.nodes[step.nodeId];
      const li = el("li");
      li.appendChild(el("span", "trail-q", node.title));
      li.appendChild(el("span", "trail-a", step.answer));
      trailEl.appendChild(li);
    });
  }

  function multiline(text, parent, cls) {
    text.split("\n").forEach((line) => {
      if (line.trim()) parent.appendChild(el("p", cls, line));
    });
  }

  function render(nodeId) {
    const node = RULES.nodes[nodeId];
    if (!node) { console.error("Unknown node:", nodeId); return; }
    renderTrail();
    stage.innerHTML = "";

    const card = el("section", "card " + (node.type === "result" ? "result " + (node.severity || "") : "question"));

    if (node.type === "question") {
      card.appendChild(el("h2", "q-title", node.title));
      if (node.text) multiline(node.text, card, "q-text");
      if (node.threshold) {
        card.appendChild(el("p", "threshold-note",
          "Current threshold in use: " + money(threshold()) + " (editable in the header — verify the current calendar-year value on FRA's site)."));
      }
      const opts = el("div", "options");
      node.options.forEach((opt) => {
        const b = el("button", "option");
        b.appendChild(el("span", "option-label", opt.label));
        if (opt.hint) b.appendChild(el("span", "option-hint", opt.hint));
        b.addEventListener("click", () => answer(nodeId, opt));
        opts.appendChild(b);
      });
      card.appendChild(opts);
      renderCites(node, card);
    } else {
      const badge = { urgent: "CALL NOW", report: "REPORTABLE", record: "RECORD ONLY", ok: "NO REPORT" }[node.severity] || "RESULT";
      card.appendChild(el("div", "badge", badge));
      card.appendChild(el("h2", "r-title", node.title));

      if (node.forms && node.forms.length) {
        card.appendChild(el("h3", null, "Forms"));
        const ul = el("ul", "forms");
        node.forms.forEach((f) => {
          const li = el("li");
          li.appendChild(el("strong", null, f.form));
          li.appendChild(document.createTextNode(" — " + f.why));
          ul.appendChild(li);
        });
        card.appendChild(ul);
      }

      if (node.actions && node.actions.length) {
        card.appendChild(el("h3", null, node.severity === "urgent" ? "Do this now" : "What to do"));
        const ul = el("ul", "actions");
        node.actions.forEach((a) => ul.appendChild(el("li", null, a)));
        card.appendChild(ul);
      }

      if (node.notes && node.notes.length) {
        node.notes.forEach((n) => card.appendChild(el("p", "note", n)));
      }

      renderCites(node, card);

      if (node.nextSteps && node.nextSteps.length) {
        card.appendChild(el("h3", null, "Continue"));
        const steps = el("div", "options");
        node.nextSteps.forEach((s) => {
          const b = el("button", "option nextstep");
          b.appendChild(el("span", "option-label", s.label));
          b.addEventListener("click", () => answer(nodeId, { label: s.label, next: s.next }));
          steps.appendChild(b);
        });
        card.appendChild(steps);
      }

      const bar = el("div", "result-bar");
      const printBtn = el("button", "btn primary", "🖨 Print this determination");
      printBtn.addEventListener("click", () => window.print());
      bar.appendChild(printBtn);
      const againBtn = el("button", "btn", "Start over");
      againBtn.addEventListener("click", restart);
      bar.appendChild(againBtn);
      card.appendChild(bar);

      // print header: date + answer path is already shown via the trail
      const stamp = el("p", "print-stamp",
        "Determination generated " + new Date().toLocaleString() +
        " · Damage threshold in use: " + money(threshold()) +
        " · Decision aid based on the FRA Guide for Preparing Accident/Incident Reports (May 2011) — verify against 49 CFR Part 225.");
      card.appendChild(stamp);
    }

    stage.appendChild(card);

    // nav bar (screen only)
    const nav = el("div", "nav");
    if (trail.length || nodeId !== RULES.start) {
      const b = el("button", "btn", "← Back");
      b.addEventListener("click", back);
      nav.appendChild(b);
      const r = el("button", "btn subtle", "Restart");
      r.addEventListener("click", restart);
      nav.appendChild(r);
    }
    stage.appendChild(nav);
    window.scrollTo({ top: 0 });
  }

  restart();
})();
