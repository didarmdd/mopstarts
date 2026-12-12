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

  function render() {
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.service === state.service ? "true" : "false"); });
    bedsOut.textContent = state.beds;
    bathsOut.textContent = state.baths;
    priceOut.textContent = "$" + M.price(state.service, state.beds, state.baths);
    go.href = "/contact/?service=" + state.service + "&beds=" + state.beds + "&baths=" + state.baths;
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
