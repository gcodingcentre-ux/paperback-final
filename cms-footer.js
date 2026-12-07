/* PaperBack – syncs contact details and social links from the admin dashboard across all pages. */
(function () {
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const $ = (s, c = document) => c.querySelector(s);
  const esc = x => String(x == null ? "" : x).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const link = (u, fb) => { u = String(u || "").trim(); return /^(#|\/|https?:\/\/|mailto:|tel:)/i.test(u) ? u : (fb || "#"); };

  function applySettings(c) {
    if (!c || !Array.isArray(c.settings)) return;
    const m = {};
    c.settings.forEach(x => {
      if (x && x.label) m[String(x.label).trim().toLowerCase()] = String(x.value || "").trim();
    });

    if (m["phone"]) {
      const d = m["phone"].replace(/\D/g, "");
      const tel = "tel:" + (m["phone"].startsWith("+") ? "+" + d : d.length === 10 ? "+91" + d : "+" + d);
      $$('a[href^="tel:"]').forEach(a => {
        a.href = tel;
        if (!a.classList.contains("btn")) a.textContent = m["phone"];
      });
    }

    if (m["whatsapp number"]) {
      const d = m["whatsapp number"].replace(/\D/g, "");
      if (d) {
        $$('a[href*="wa.me/"]').forEach(a => {
          a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + d);
        });
      }
    }

    if (m["email"]) {
      $$('a[href^="mailto:"]').forEach(a => {
        a.href = "mailto:" + m["email"];
        a.textContent = m["email"];
      });
      const topEmail = $(".foot-top p");
      if (topEmail) topEmail.textContent = m["email"];
    }

    if (m["address"]) {
      const addrEl = $(".foot-ext > div:first-child p");
      if (addrEl) addrEl.innerHTML = "PaperBack Publishers<br>" + esc(m["address"]);
      const policyFoot = $(".policy + .site-footer .foot-bottom span:first-child");
      if (policyFoot) {
        const yEl = policyFoot.querySelector("#y");
        const yr = yEl ? yEl.textContent : new Date().getFullYear();
        policyFoot.innerHTML = '&copy; <span id="y">' + esc(yr) + '</span> PaperBack Publishers, ' + esc(m["address"]);
      }
    }

    if (m["facebook"]) {
      $$('a[href*="facebook.com"]').forEach(a => { a.href = link(m["facebook"]); });
    }

    if (m["instagram"]) {
      $$('a[href*="instagram.com"]').forEach(a => { a.href = link(m["instagram"]); });
    }
  }

  window.pbApplySettings = applySettings;

  fetch("/api/get-content", { cache: "no-store" })
    .then(r => r.ok ? r.json() : null)
    .then(d => { if (d && d.content) applySettings(d.content); })
    .catch(() => {});
})();
