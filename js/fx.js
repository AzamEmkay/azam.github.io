/* indieZAM — vanity animations: typing title, scroll fade-ins,
   rotating hello bubble and apple hit particles.
   Runs after site.js, which fires "site:ready" once the page is filled. */
(function () {
  "use strict";

  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HELLOS = ["HELLO!", "hi there!", "welcome in!", "nice to see you!",
    "psst... poke the apple", "made with pixels", "stay a while!", "howdy!"];

  /* ---------- typing title (once per browser tab) ---------- */
  function typeTitle() {
    var h1 = document.getElementById("hero-title");
    var root = document.documentElement;
    if (!h1 || !root.classList.contains("will-type")) return;

    var text = h1.textContent;
    var chars = [];
    h1.setAttribute("aria-label", text);
    h1.textContent = "";
    text.split(" ").forEach(function (word, w) {
      if (w) h1.appendChild(document.createTextNode(" "));
      var box = document.createElement("span");
      box.className = "word";
      box.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (c) {
        var s = document.createElement("span");
        s.className = "ch";
        s.textContent = c;
        box.appendChild(s);
        chars.push(s);
      });
      h1.appendChild(box);
    });
    var last = chars[chars.length - 1];
    if (last && last.textContent === ".") last.classList.add("dot");
    root.classList.remove("will-type");
    try { sessionStorage.setItem("iz_typed", "1"); } catch (e) {}

    var i = 0;
    (function next() {
      if (i) chars[i - 1].classList.remove("cursor");
      chars[i].classList.add("on", "cursor");
      if (++i < chars.length) return setTimeout(next, 95);
      setTimeout(function () { chars[i - 1].classList.remove("cursor"); }, 1400);
    })();
  }

  /* ---------- hello bubble ---------- */
  function hellos(site) {
    var bubble = document.getElementById("hero-bubble");
    if (!bubble) return;
    var list = (site.heroBubbles || []).filter(Boolean);
    if (!list.length) list = HELLOS;
    var i = Math.floor(Math.random() * list.length);
    bubble.textContent = list[i];
    if (list.length < 2) return;
    setInterval(function () {
      // random, but never the same message twice in a row
      i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
      bubble.style.opacity = 0;
      setTimeout(function () {
        bubble.textContent = list[i];
        bubble.style.opacity = 1;
      }, 250);
    }, 4500);
  }

  /* ---------- fade in on scroll ---------- */
  function reveals() {
    if (still || !("IntersectionObserver" in window)) return;
    var found = document.querySelectorAll(
      ".section .eyebrow, .section .section-title, .section .section-sub, .about-card, " +
      ".about-side, .work-card, .cat-card, .show-card, .contact, footer");
    var seen = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.style.animationDelay = Math.min(n++ * 0.1, 0.5) + "s";
        el.classList.add("in");
        seen.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    Array.prototype.forEach.call(found, function (el) {
      if (el.closest(".contact") && !el.classList.contains("contact")) return;
      el.classList.add("reveal");
      // drop the classes afterwards so hover effects work as before
      el.addEventListener("animationend", function done(e) {
        if (e.target !== el) return;
        el.classList.remove("reveal", "in");
        el.style.animationDelay = "";
        el.removeEventListener("animationend", done);
      });
      seen.observe(el);
    });
  }

  /* ---------- apple hit particles ---------- */
  function burst(x, y) {
    // attached to <html>, not <body>, so the screen shake doesn't move them
    function bit(cls, frames, ms) {
      var el = document.createElement("span");
      el.className = cls;
      el.style.left = x + "px";
      el.style.top = y + "px";
      document.documentElement.appendChild(el);
      el.animate(frames, { duration: ms, easing: "cubic-bezier(.15,.7,.4,1)", fill: "forwards" })
        .onfinish = function () { el.remove(); };
      return el;
    }
    var colours = ["#86c232", "#bbe475", "#5a8a1b", "#ffffff", "#ffd45c"];
    for (var i = 0; i < 26; i++) {
      var angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.4;
      var far = 70 + Math.random() * 130;
      var dx = Math.cos(angle) * far, dy = Math.sin(angle) * far;
      var size = 7 + Math.round(Math.random() * 9);
      var el = bit("hit-bit", [
        { transform: "translate(-50%,-50%) scale(1.3)", opacity: 1 },
        { transform: "translate(" + dx + "px," + dy + "px) rotate(180deg) scale(1)", opacity: 1, offset: 0.55 },
        { transform: "translate(" + dx * 1.15 + "px," + (dy + 90) + "px) rotate(300deg) scale(.2)", opacity: 0 }
      ], 650 + Math.random() * 350);
      el.style.width = el.style.height = size + "px";
      el.style.background = colours[i % colours.length];
    }
    bit("hit-ring", [
      { transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
      { transform: "translate(-50%,-50%) scale(2.6)", opacity: 0 }
    ], 420);
    bit("hit-word", [
      { transform: "translate(-50%,-50%) scale(.4) rotate(-12deg)", opacity: 1 },
      { transform: "translate(-50%,-190%) scale(1.2) rotate(6deg)", opacity: 1, offset: 0.6 },
      { transform: "translate(-50%,-240%) scale(1) rotate(6deg)", opacity: 0 }
    ], 750).textContent = "bonk!";
  }

  function wireApple() {
    var apple = document.querySelector(".hero-logo");
    if (!apple || still || !apple.animate) return;
    apple.addEventListener("click", function (e) {
      var r = apple.getBoundingClientRect();
      burst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
    });
  }

  document.addEventListener("site:ready", function (e) {
    typeTitle();
    hellos(e.detail.site || {});
    reveals();
    wireApple();
  });
})();
