// Google Ads: count taps on call, text and WhatsApp
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="sms:"], a[href^="https://wa.me/"]');
  if (!a || typeof window.gtag !== "function") return;
  var h = a.getAttribute("href"), kind = h.indexOf("tel:") === 0 ? "call" : h.indexOf("sms:") === 0 ? "text" : "whatsapp";
  window.gtag("event", "contact_tap", { method: kind });
  window.gtag("event", "conversion", { send_to: "AW-17803229889/zLkOCP-w7ModEMH1nqlC", value: 1.0, currency: "NZD" });
});
// Mobile contact bar: WhatsApp, text, call
(function () {
  if (document.querySelector(".cbar")) return;
  var msg = encodeURIComponent("Hi MopStars, I'd like a quote for a clean.");
  var bar = document.createElement("nav");
  bar.className = "cbar";
  bar.setAttribute("aria-label", "Contact MopStars");
  bar.innerHTML =
    '<a class="cbar-wa" href="https://wa.me/64225038526?text=' + msg + '" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z"/></svg>WhatsApp</a>' +
    '<a class="cbar-sms" href="sms:+64225038526"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Text</a>' +
    '<a class="cbar-call" href="tel:+64225038526"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Call</a>';
  document.body.appendChild(bar);
  document.body.classList.add("has-cbar");
})();
// Mobile menu and homepage price checker
(function () {
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });
  }

  var checker = document.getElementById("checker");
  if (!checker || !window.MOPSTARS) return;
  var M = window.MOPSTARS;
  var state = { service: "regular", beds: 3, baths: 2 };
  var chips = checker.querySelectorAll("[data-service]");
  var bedsOut = checker.querySelector("[data-out=beds]");
  var bathsOut = checker.querySelector("[data-out=baths]");
  var priceOut = checker.querySelector("[data-out=price]");
  var go = checker.querySelector("[data-go]");
  var wa = checker.querySelector("[data-wa]");
  var words = { regular: "a regular clean", deep: "a deep clean", move: "an end of tenancy clean", spring: "a spring clean" };

  function render() {
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.service === state.service ? "true" : "false"); });
    bedsOut.textContent = state.beds;
    bathsOut.textContent = state.baths;
    priceOut.textContent = "$" + M.price(state.service, state.beds, state.baths);
    go.href = "/contact/?service=" + state.service + "&beds=" + state.beds + "&baths=" + state.baths;
    if (wa) wa.href = "https://wa.me/64225038526?text=" + encodeURIComponent("Hi MopStars, I got an estimate of $" + M.price(state.service, state.beds, state.baths) + " for " + words[state.service] + ", " + state.beds + " bed " + state.baths + " bath. Is there any flexibility on price?");
  }
  chips.forEach(function (c) { c.addEventListener("click", function () { state.service = c.dataset.service; render(); }); });
  checker.querySelectorAll("[data-step]").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.dataset.step, d = Number(b.dataset.by);
      var max = k === "beds" ? 6 : 4;
      state[k] = Math.min(max, Math.max(1, state[k] + d));
      render();
    });
  });
  render();
})();
