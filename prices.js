// Live prices: shown from site-config defaults first, then replaced with the owner's current prices from the bot
// (License page -> Prices). Elements marked data-price="card|yearly|venmo" (data-fmt="cents" for $100.00) update.
(function () {
  var C = window.OWS_CONFIG || {};
  function fmt(v, f) {
    var n = Number(v);
    var s = n.toLocaleString("en-US", { minimumFractionDigits: f === "cents" ? 2 : (n % 1 ? 2 : 0), maximumFractionDigits: 2 });
    return "$" + s;
  }
  function apply(p) {
    window.OWS_PRICES = p;
    document.querySelectorAll("[data-price]").forEach(function (el) {
      var v = p[el.getAttribute("data-price")];
      if (v) el.textContent = fmt(v, el.getAttribute("data-fmt"));
    });
    document.querySelectorAll("[data-trial]").forEach(function (el) { el.textContent = String(p.trial_days || 30); });
    document.dispatchEvent(new CustomEvent("ows-prices", { detail: p }));
  }
  apply({ card: C.cardPrice || 100, yearly: C.yearlyPrice || 1000, venmo: C.venmoPrice || 80, trial_days: C.trialDays || 30 });
  if (C.ownerBotUrl && window.fetch) {
    fetch(C.ownerBotUrl + "/api/billing/v1/prices").then(function (r) { return r.ok ? r.json() : null; })
      .then(function (p) { if (p && p.card) apply(p); }).catch(function () {});
  }
})();
