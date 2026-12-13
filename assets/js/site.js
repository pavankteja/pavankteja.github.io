"use strict";
// One small script for the whole page. It replaces jQuery, Bootstrap's JS,
// app.js, particle.js, project.js, education.js and dynamicTitle.js.

(function () {
  var root = document.documentElement;
  var nav = document.getElementById("navbar");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Light / dark theme (same localStorage key as before) ---------- */
  function getMode() {
    try { return localStorage.getItem("lightMode") === "dark" ? "dark" : "light"; } catch (e) { return "light"; }
  }
  function applyMode(mode) {
    root.setAttribute("light-mode", mode);
    nav.classList.toggle("dark-theme", mode === "dark");
    var icons = document.querySelectorAll(".socialicon");
    for (var i = 0; i < icons.length; i++) icons[i].classList.toggle("dsc", mode === "dark");
    var toggle = document.getElementById("toggle_mode_btn");
    if (toggle) toggle.checked = mode === "dark";
  }
  applyMode(getMode());
  document.getElementById("toggle_mode_btn").addEventListener("change", function () {
    var mode = this.checked ? "dark" : "light";
    try { localStorage.setItem("lightMode", mode); } catch (e) {}
    applyMode(mode);
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "lightMode") applyMode(getMode());
  });

  /* ---------- Mobile menu ---------- */
  var toggler = document.querySelector(".navbar-toggler");
  var menu = document.getElementById("navbarSupportedContent");
  var burger = document.getElementById("js-hamburger");
  function setMenu(open) {
    menu.classList.toggle("show", open);
    toggler.classList.toggle("open", open);
    burger.classList.toggle("is-active", open);
    toggler.setAttribute("aria-expanded", open ? "true" : "false");
  }
  toggler.addEventListener("click", function () {
    setMenu(!menu.classList.contains("show"));
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a.nav-link")) setMenu(false);
  });

  /* ---------- Highlight the nav link of the section in view ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('#navbar-content a.nav-link[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function markCurrent(id) {
    links.forEach(function (a) { a.classList.toggle("current-link", a.getAttribute("href") === "#" + id); });
  }
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) markCurrent(en.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* ---------- Back-to-top button ---------- */
  var upBtn = document.getElementById("btnScrollToTop");
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      upBtn.classList.toggle("show", window.scrollY > window.innerHeight);
      ticking = false;
    });
  }, { passive: true });
  upBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Typed words in the hero ---------- */
  var typed = document.querySelector(".animated-text");
  if (typed) {
    var words = typed.getAttribute("data-words").split(", ");
    if (reduceMotion) {
      typed.textContent = words.join(", ");
      typed.classList.add("static");
    } else {
      var w = 0;
      var typeWord = function () {
        var word = words[w % words.length];
        typed.innerHTML = word.split("").map(function (ch) {
          return "<span>" + (ch === " " ? "&nbsp;" : ch) + "</span>";
        }).join("");
        var spans = typed.children, i = 0;
        var show = setInterval(function () {
          spans[i++].classList.add("active");
          if (i === spans.length) {
            clearInterval(show);
            setTimeout(function () {
              var hide = setInterval(function () {
                spans[--i].classList.remove("active");
                if (i === 0) { clearInterval(hide); w++; typeWord(); }
              }, 40);
            }, 600);
          }
        }, 70);
      };
      typeWord();
    }
  }

  /* ---------- Particles: start after load, pause when off screen ---------- */
  function startParticles() {
    if (reduceMotion || typeof window.particlesJS !== "function") return;
    var small = window.innerWidth < 768;
    window.particlesJS("particles-js", {
      particles: {
        number: { value: small ? 40 : 80, density: { enable: true, value_area: 800 } },
        color: { value: ["#2B2A2A", "#F7CA33", "#D5381E"] },
        shape: { type: "circle", stroke: { width: 0, color: "#fff" } },
        opacity: { value: 1, random: false },
        size: { value: 9, random: true },
        line_linked: { enable: true, distance: 150, color: "#808080", opacity: 0.4, width: 1 },
        move: { enable: true, speed: 3, direction: "none", random: false, straight: false, out_mode: "out", bounce: false }
      },
      interactivity: {
        detect_on: "window",
        events: { onhover: { enable: true, mode: "repulse" }, onclick: { enable: true, mode: "push" }, resize: true },
        modes: { repulse: { distance: 70, duration: 0.4 }, push: { particles_nb: 4 } }
      },
      retina_detect: false
    });

    var pjs = window.pJSDom && window.pJSDom[0] && window.pJSDom[0].pJS;
    var home = document.getElementById("home");
    if (!pjs || !("IntersectionObserver" in window)) return;
    var running = true;
    function pause() {
      if (!running) return;
      running = false;
      window.cancelRequestAnimFrame(pjs.fn.drawAnimFrame);
    }
    function resume() {
      if (running || document.hidden) return;
      running = true;
      pjs.fn.vendors.draw();
    }
    var heroVisible = true;
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible) resume(); else pause();
    }).observe(home);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pause(); else if (heroVisible) resume();
    });
  }
  if (document.readyState === "complete") startParticles();
  else window.addEventListener("load", startParticles);
})();
