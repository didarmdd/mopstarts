// MopStars booking form. Prices and options live in prices.js.
(function () {
  var root = document.getElementById("booking");
  if (!root || !window.MOPSTARS) return;
  var M = window.MOPSTARS;
  document.addEventListener("touchstart", function () { document.documentElement.classList.add("touch"); }, { once: true, passive: true });
  var params = new URLSearchParams(location.search);
  var pre = params.get("service");
  var validPre = M.services.some(function (s) { return s.id === pre; });

  function num(v, d, lo, hi) { var n = parseInt(v, 10); return isNaN(n) ? d : Math.min(hi, Math.max(lo, n)); }
  function fresh(usePreset) {
    return {
      step: usePreset && validPre ? 2 : 1, done: false, sending: false, error: "",
      service: usePreset && validPre ? pre : null,
      beds: usePreset ? num(params.get("beds"), 3, 1, 6) : 3,
      baths: usePreset ? num(params.get("baths"), 2, 1, 4) : 2,
      freq: "oneoff", extras: {}, pets: false,
      size: "100 to 300 m²", comFreq: "Weekly", afterHours: true,
      dateIdx: null, slot: null, flex: false,
      name: "", email: "", phone: "", address: "", notes: "", ref: ""
    };
  }
  var S = fresh(true);

  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var days = [];
  for (var i = 1; i <= M.daysAhead; i++) {
    var d = new Date(); d.setDate(d.getDate() + i);
    days.push({
      wd: d.toLocaleDateString("en-NZ", { weekday: "short" }),
      day: d.getDate(),
      mon: d.toLocaleDateString("en-NZ", { month: "short" }),
      long: d.toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long" }),
      iso: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
    });
  }
  var svc = function () { return M.services.find(function (s) { return s.id === S.service; }); };
  var isCom = function () { return S.service === "commercial"; };

  function calc() {
    var s = svc();
    if (!s || isCom()) return { base: 0, disc: 0, extras: 0, total: 0 };
    var base = M.price(s.id, S.beds, S.baths);
    var f = M.frequencies.find(function (x) { return x.id === S.freq; });
    var disc = s.id === "regular" ? Math.round(base * f.off) : 0;
    var ex = M.extras.filter(function (x) { return S.extras[x.id]; }).reduce(function (a, x) { return a + x.price; }, 0);
    return { base: base, disc: disc, extras: ex, total: base - disc + ex };
  }
  function priceText() { return isCom() ? "Custom quote" : "$" + calc().total; }
  var svcWords = { regular: "a regular clean", deep: "a deep clean", move: "an end of tenancy clean", spring: "a spring clean" };
  function waLink() {
    var s = svc(), f = M.frequencies.find(function (x) { return x.id === S.freq; });
    var what = (svcWords[S.service] || "a clean") + (S.service === "regular" && f && f.id !== "oneoff" ? " (" + f.name.toLowerCase() + ")" : "");
    var ex = Object.keys(S.extras).filter(function (k) { return S.extras[k]; }).length;
    var msg = "Hi MopStars, I got an estimate of " + priceText() + " for " + what + ", " + S.beds + " bed " + S.baths + " bath" + (ex ? " with extras" : "") + ". Is there any flexibility on price?";
    return "https://wa.me/64225038526?text=" + encodeURIComponent(msg);
  }
  var waIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z"/></svg>';
  function rows() {
    var r = [], s = svc();
    if (!s) return r;
    r.push(["Service", s.name]);
    if (isCom()) {
      r.push(["Workplace", S.size]);
      r.push(["Frequency", S.comFreq + (S.afterHours ? ", after hours" : ", daytime")]);
    } else {
      r.push(["Home", S.beds + " bed · " + S.baths + " bath"]);
      if (s.id === "regular") r.push(["Frequency", M.frequencies.find(function (x) { return x.id === S.freq; }).name]);
      var ex = M.extras.filter(function (x) { return S.extras[x.id]; }).map(function (x) { return x.name; });
      if (ex.length) r.push(["Extras", ex.join(", ")]);
      if (S.pets) r.push(["Pets", "Yes"]);
    }
    if (S.flex) r.push([isCom() ? "Site visit" : "Preferred time", "Flexible, contact me to arrange"]);
    else if (S.dateIdx != null && S.slot) r.push([isCom() ? "Site visit" : "Preferred time", days[S.dateIdx].long + ", " + S.slot]);
    return r;
  }
  function canNext() {
    if (S.step === 1) return !!svc();
    if (S.step === 3) return S.flex || (S.dateIdx != null && !!S.slot);
    if (S.step === 4) return S.name.trim().length > 1 && /\S+@\S+\.\S+/.test(S.email) && S.phone.replace(/\D/g, "").length >= 8 && S.address.trim().length > 3;
    return true;
  }

  var stepNames = ["Service", "Details", "When", "Your info", "Confirm"];
  function stepper() {
    return '<ol class="steps" aria-label="Booking steps">' + stepNames.map(function (n, i) {
      var k = i + 1, cls = k < S.step ? "done" : k === S.step ? "current" : "";
      return '<li class="' + cls + '"' + (k === S.step ? ' aria-current="step"' : "") + '><span>' + n + "</span></li>";
    }).join("") + "</ol>";
  }
  function chip(label, on, action, value, sub) {
    return '<button type="button" class="chip" aria-pressed="' + on + '" data-a="' + action + '" data-v="' + esc(value) + '">' + esc(label) + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</button>";
  }

  function stepHtml() {
    var h = "";
    if (S.step === 1) {
      h += '<h1 class="step-title">What do you need cleaned?</h1><p class="step-sub">Pick a service. You\'ll see an estimated price as you go.</p><div class="opt-list">';
      M.services.forEach(function (s) {
        h += '<button type="button" class="opt" aria-pressed="' + (S.service === s.id) + '" data-a="service" data-v="' + s.id + '"><span class="dot"></span><span class="txt"><span class="name">' + esc(s.name) + (s.best ? '<span class="tag-best">Best value</span>' : "") + '</span><span class="desc">' + esc(s.desc) + '</span></span><span class="price">' + (s.from ? "from $" + s.from : "Free site visit") + "</span></button>";
      });
      h += "</div>";
    } else if (S.step === 2 && !isCom()) {
      h += '<h2 class="step-title">Tell us about your place</h2><p class="step-sub">This sets your price and how long we\'ll need.</p>';
      h += '<div class="steppers">' + ["beds", "baths"].map(function (k) {
        var label = k === "beds" ? "Bedrooms" : "Bathrooms", word = k === "beds" ? "bedrooms" : "bathrooms";
        return '<div class="stepper"><p>' + label + '</p><div class="stepper-row"><button type="button" aria-label="Fewer ' + word + '" data-a="step" data-v="' + k + ':-1">−</button><output aria-live="polite">' + S[k] + '</output><button type="button" aria-label="More ' + word + '" data-a="step" data-v="' + k + ':1">+</button></div></div>';
      }).join("") + "</div>";
      if (S.service === "regular") {
        h += '<p class="q">How often?</p><div class="grid-chips">' + M.frequencies.map(function (f) { return chip(f.name, S.freq === f.id, "freq", f.id, f.note); }).join("") + "</div>";
      }
      h += '<p class="q">Add extras <small>(optional)</small></p><p class="touch-hint">Tick an extra to see what\'s included.</p><div class="extras">';
      M.extras.forEach(function (x) {
        var on = !!S.extras[x.id];
        h += '<button type="button" class="extra" aria-pressed="' + on + '" aria-describedby="tip-' + x.id + '" data-a="extra" data-v="' + x.id + '"><span class="tip" role="tooltip" id="tip-' + x.id + '">' + esc(x.desc) + '</span><span class="box" aria-hidden="true">' + (on ? "✓" : "") + '</span><span><span class="n">' + esc(x.name) + '</span><span class="p">+$' + x.price + '</span><span class="d">' + esc(x.desc) + "</span></span></button>";
      });
      h += '</div><p class="q">Any pets at home?</p><div class="pair">' + chip("No", !S.pets, "pets", "no") + chip("Yes", S.pets, "pets", "yes") + "</div>";
      h += '<div class="est-box"><p class="est-label">Estimated price</p><p class="est-price">' + priceText() + (S.service === "regular" && S.freq !== "oneoff" ? ' <span>per clean</span>' : "") + '</p><p class="est-note">A guide based on your home. We confirm the final price with you before the clean.</p>' +
        '<a class="btn btn-wa btn-block" href="' + waLink() + '" target="_blank" rel="noopener">' + waIcon + 'Talk price on WhatsApp</a><p class="est-small">Smaller place, only some rooms, or a budget in mind? Just ask.</p></div>';
    } else if (S.step === 2) {
      h += '<h2 class="step-title">About your workplace</h2><p class="step-sub">We\'ll visit for free and send a tailored proposal.</p>';
      h += '<p class="q" style="margin-top:0">Roughly how big?</p><div class="grid-chips">' + ["Under 100 m²", "100 to 300 m²", "Over 300 m²"].map(function (z) { return chip(z, S.size === z, "size", z); }).join("") + "</div>";
      h += '<p class="q">How often?</p><div class="grid-chips">' + ["One-off", "Weekly", "Fortnightly", "Monthly"].map(function (z) { return chip(z, S.comFreq === z, "comFreq", z); }).join("") + "</div>";
      h += '<p class="q">Cleaning after hours?</p><div class="pair">' + chip("Yes, after hours", S.afterHours, "ah", "yes") + chip("During the day", !S.afterHours, "ah", "no") + "</div>";
    } else if (S.step === 3) {
      h += '<h2 class="step-title">' + (isCom() ? "Pick a time for your free site visit" : "When should we come?") + '</h2><p class="step-sub">Pick a time, or let us know you\'re flexible and we\'ll sort it out with you.</p>';
      h += '<button type="button" class="flex-opt" aria-pressed="' + S.flex + '" data-a="flex"><span class="box" aria-hidden="true">' + (S.flex ? "✓" : "") + '</span><span><strong>I\'m flexible, just contact me</strong><small>We\'ll text you to agree on a day and time that works.</small></span></button><p class="or-line"><span>or pick a time</span></p>';
      h += '<p class="q" style="margin-top:0">Day</p><div class="days">' + days.map(function (d, i) {
        return '<button type="button" class="day" aria-pressed="' + (S.dateIdx === i) + '" aria-label="' + esc(d.long) + '" data-a="day" data-v="' + i + '"><small>' + d.wd + "</small><b>" + d.day + "</b><small>" + d.mon + "</small></button>";
      }).join("") + "</div>";
      if (S.dateIdx != null) {
        h += '<p class="q">Arrival time</p><div class="slots">' + M.slots.map(function (sl) {
          return '<button type="button" class="slot" aria-pressed="' + (S.slot === sl.time) + '" data-a="slot" data-v="' + esc(sl.time) + '"><b>' + esc(sl.time) + "</b><small>" + esc(sl.part) + "</small></button>";
        }).join("") + "</div>";
      }
    } else if (S.step === 4) {
      h += '<h2 class="step-title">Your details</h2><p class="step-sub">So we know where to go and how to reach you.</p><div class="form-grid">';
      h += field("name", "Full name", "text", "name", "Jane Smith", "");
      h += field("email", "Email", "email", "email", "jane@email.com", "half");
      h += field("phone", "Mobile", "tel", "tel", "021 123 4567", "half");
      h += field("address", "Street address and suburb", "text", "street-address", "12 Example Road, Ponsonby", "");
      h += '<div class="field"><label for="b-notes">Access notes <small>(optional)</small></label><textarea id="b-notes" data-f="notes" rows="3" placeholder="Key in the lockbox, parking on the street">' + esc(S.notes) + "</textarea></div>";
      h += '</div><p class="step-sub" style="margin:14px 0 0">Fill in name, email, mobile and address to continue.</p>';
    } else if (S.step === 5) {
      h += '<h2 class="step-title">Check and confirm</h2><p class="step-sub">Make sure everything looks right.</p>';
      h += '<dl class="review-list">' + rows().concat([["Name", S.name], ["Email", S.email], ["Mobile", S.phone], ["Address", S.address]]).concat(S.notes.trim() ? [["Access", S.notes]] : []).map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>";
      if (!isCom()) h += '<p class="q">Payment</p><div class="pay-note"><span class="dot" style="width:20px;height:20px;border-radius:50%;border:6px solid var(--primary);flex-shrink:0;margin-top:2px"></span><span><strong style="display:block;font-size:15px">Bank transfer after the clean</strong><span style="font-size:13px;color:var(--muted)">We email you an invoice once the clean is done. No card needed.</span></span></div>';
      h += '<p class="step-sub" style="margin:16px 0 0;font-size:13px">Free to reschedule or cancel up to 24 hours before.</p>';
      if (S.error) h += '<p class="form-error" role="alert">' + S.error + "</p>";
    }
    var last = S.step === 5;
    h += '<div class="nav-row">' + (S.step > 1 ? '<button type="button" class="btn btn-ghost" data-a="back">Back</button>' : "") +
      '<div class="total"><small>' + (isCom() ? "Price" : "Estimated total") + "</small><strong>" + priceText() + "</strong></div>" +
      '<button type="button" class="btn btn-next" data-a="next"' + (canNext() && !S.sending ? "" : " disabled") + ">" + (S.sending ? "Sending…" : last ? (isCom() ? "Request proposal" : "Send booking request") : "Continue") + "</button></div>";
    return h;
  }
  function field(key, label, type, ac, ph, cls) {
    return '<div class="field ' + cls + '"><label for="b-' + key + '">' + label + '</label><input id="b-' + key + '" type="' + type + '" autocomplete="' + ac + '" data-f="' + key + '" value="' + esc(S[key]) + '" placeholder="' + ph + '"></div>';
  }
  function asideHtml() {
    var c = calc(), r = rows();
    var h = '<div class="summary"><h2>Your booking</h2>';
    if (!r.length) h += '<p style="font-size:14px;color:var(--muted)">Pick a service to get started.</p>';
    r.forEach(function (x) { h += '<div class="row"><span>' + esc(x[0]) + "</span><span>" + esc(x[1]) + "</span></div>"; });
    if (c.disc > 0) h += '<div class="row disc"><span>Repeat clean saving</span><span>−$' + c.disc + "</span></div>";
    h += '<div class="tot"><span style="font-weight:600">Estimated total</span><strong>' + priceText() + '</strong></div><p style="margin-top:10px;font-size:13px;color:var(--muted)">Nothing to pay today. We invoice after the clean.</p></div>';
    h += '<div class="help">Rather talk? Call <a href="tel:+64225038526"><strong>022 503 8526</strong></a>' + (svc() && !isCom() ? ', or <a href="' + waLink() + '" target="_blank" rel="noopener"><strong>talk price on WhatsApp</strong></a>' : "") + '.</div>';
    return h;
  }
  function doneHtml() {
    var first = esc(S.name.trim().split(" ")[0] || "");
    var r = rows().filter(function (x) { return x[0] === "Service" || x[0] === "Preferred time" || x[0] === "Site visit"; });
    r.push(["Address", S.address]);
    if (!isCom()) r.push(["Estimated total", priceText() + " (pay after)"]);
    return '<div class="done-card"><div class="tick"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1E7B4F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg></div>' +
      '<h1 tabindex="-1">' + (isCom() ? "Site visit requested" : "Booking request sent!") + "</h1><p>Thanks " + first + ". We'll text you within a few hours to confirm your " + (isCom() ? "site visit" : "time") + ". Booking ref <strong>" + S.ref + "</strong>.</p>" +
      '<dl class="review-list">' + [["Booking ref", S.ref]].concat(r).map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
      '<div class="done-actions"><a class="btn btn-lg" href="/">Back to home</a><button type="button" class="btn btn-ghost" data-a="reset">Book another clean</button></div></div>';
  }

  var lastStep = null;
  function render() {
    if (S.done) { root.innerHTML = doneHtml(); }
    else { root.innerHTML = stepper() + '<div class="booking-row"><section class="booking-main" aria-live="polite">' + stepHtml() + '</section><aside class="booking-aside">' + asideHtml() + "</aside></div>"; }
    var key = S.step + "|" + S.done;
    if (lastStep !== null && lastStep !== key) {
      root.scrollIntoView({ behavior: "auto", block: "start" });
      var t = root.querySelector("h1, h2.step-title"); if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    }
    lastStep = key;
  }

  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    var a = b.dataset.a, v = b.dataset.v;
    if (a === "service") { S.service = v; S.dateIdx = null; S.slot = null; }
    else if (a === "step") { var p = v.split(":"), max = p[0] === "beds" ? 6 : 4; S[p[0]] = Math.min(max, Math.max(1, S[p[0]] + Number(p[1]))); }
    else if (a === "freq") S.freq = v;
    else if (a === "extra") S.extras[v] = !S.extras[v];
    else if (a === "pets") S.pets = v === "yes";
    else if (a === "size") S.size = v;
    else if (a === "comFreq") S.comFreq = v;
    else if (a === "ah") S.afterHours = v === "yes";
    else if (a === "day") { S.dateIdx = Number(v); S.slot = null; S.flex = false; }
    else if (a === "flex") { S.flex = !S.flex; if (S.flex) { S.dateIdx = null; S.slot = null; } }
    else if (a === "slot") S.slot = v;
    else if (a === "back") { S.step = Math.max(1, S.step - 1); S.error = ""; }
    else if (a === "next") { if (!canNext()) return; if (S.step < 5) S.step++; else return submit(); }
    else if (a === "reset") { S = fresh(false); history.replaceState(null, "", location.pathname); }
    render();
  });
  root.addEventListener("input", function (e) {
    var f = e.target.dataset.f; if (!f) return;
    S[f] = e.target.value;
    var nb = root.querySelector('[data-a="next"]'); if (nb) nb.disabled = !canNext();
  });

  function submit() {
    if (!M.formEndpoint) {
      S.error = 'Online booking isn\'t switched on yet. Please call <a href="tel:+64225038526">022 503 8526</a> or email <a href="mailto:info@mopstars.co.nz">info@mopstars.co.nz</a> and we\'ll book you in.';
      return render();
    }
    S.sending = true; S.error = ""; render();
    S.ref = "MS-" + Date.now().toString().slice(-6);
    var data = { _subject: "New booking request " + S.ref + " - " + (svc() ? svc().name : ""), _replyto: S.email, ref: S.ref, estimated_total: priceText() };
    rows().forEach(function (r) { data[r[0]] = r[1]; });
    data.preferred_date = S.flex ? "Flexible" : S.dateIdx != null ? days[S.dateIdx].iso : "";
    data.name = S.name; data.email = S.email; data.phone = S.phone; data.address = S.address; data.access_notes = S.notes;
    fetch(M.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
      .then(function (res) { if (!res.ok) throw new Error(String(res.status)); return res.json().catch(function () { return {}; }); })
      .then(function (out) { if (out && (out.success === false || out.success === "false")) throw new Error("rejected"); S.sending = false; S.done = true; render();
        if (typeof window.gtag === "function") { window.gtag("event", "booking_request", { value: calc().total, currency: "NZD" }); window.gtag("event", "conversion", { send_to: "AW-17803229889/93ESCPyw7ModEMH1nqlC", value: calc().total || 0, currency: "NZD", transaction_id: S.ref }); } })
      .catch(function () { S.sending = false; S.error = 'Sorry, that didn\'t send. Please try again, or call <a href="tel:+64225038526">022 503 8526</a>.'; render(); });
  }

  render();
})();
