// Waitlist form -> Google Apps Script web app (tools/waitlist/). Set ENDPOINT
// to the web app's /exec URL. Apps Script answers without CORS headers, so the
// request is sent "no-cors" and a sent request counts as success.
(function () {
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbxfV5Xuf_bZNPLLuG6hEQXDbqu8xAXFgy_3mpDqe8y5wIvhcTPofC9XvHLBbNNViL4b/exec"; // tools/waitlist/ (Apps Script web app, "Website waitlist v1")
  var started = Date.now();
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  document.querySelectorAll("form.waitlist").forEach(function (form) {
    var msg = form.querySelector(".wl-msg");
    var btn = form.querySelector("button");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = form.email.value.trim();
      msg.className = "wl-msg";
      if (!EMAIL.test(email)) {
        msg.textContent = "Please check your email address.";
        msg.classList.add("err");
        form.email.focus();
        return;
      }
      // Bots fill the hidden field or submit instantly: pretend it worked.
      if (form.website.value || Date.now() - started < 2500) return done();
      if (!ENDPOINT) {
        msg.textContent = "The waitlist opens very soon. Please check back!";
        msg.classList.add("err");
        return;
      }
      btn.disabled = true;
      msg.textContent = "Adding you…";
      var body = new URLSearchParams({
        email: email,
        source: form.dataset.src || "",
        lang: navigator.language || "",
        ref: (new URLSearchParams(location.search).get("utm_source") || document.referrer || "").slice(0, 120)
      });
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: body })
        .then(done)
        .catch(function () {
          btn.disabled = false;
          msg.textContent = "Couldn't reach the waitlist. Please try again.";
          msg.classList.add("err");
        });
    });
    function done() {
      form.classList.add("done");
      msg.className = "wl-msg ok";
      msg.textContent = "You're on the list! We'll email you the day Snakoli is out.";
      try { localStorage.setItem("snakoli_waitlist", "1"); } catch (_) {}
    }
  });
})();
