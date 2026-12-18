(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var selectors = [
    ".home-v2-hero .home-v2-availability",
    ".home-v2-hero .home-v2-eyebrow",
    ".home-v2-hero h1",
    ".home-v2-hero .home-v2-hero-lede",
    ".home-v2-hero .home-v2-button",
    ".home-v2-hero .social-link",
    ".home-v2-hero .home-v2-spotlight",
    ".home-v2-section h2",
    ".home-v2-project-card",
    ".github-radar-card",
    ".github-stats-panel",
    ".home-v2-contribution",
    ".home-v2-capability-card",
    ".home-v2-experience-column",
    ".home-v2-contact-grid > *",
    ".kb-contact-cards > *",
    ".home-v2-footer",
    ".case-study-hero-copy > *",
    ".case-study-facts",
    ".case-study-evidence-grid article",
    ".case-study-system",
    ".case-study-approach",
    ".cs-panel",
    ".case-study-delivery-grid",
    ".case-study-stack",
    ".case-study-next-inner"
  ];

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  var groups = new Map();

  function observeEl(el, indexOverride) {
    if (!el || el.dataset.revealObserved === "1") return;
    el.dataset.revealObserved = "1";
    var idx = indexOverride;
    if (typeof idx !== "number") {
      var p = el.parentElement;
      idx = groups.get(p) || 0;
      groups.set(p, idx + 1);
    }
    el.setAttribute("data-reveal", "");
    el.style.setProperty("--reveal-delay", (idx % 5) * 90 + "ms");
    io.observe(el);
  }

  // Expose helper for dynamically inserted elements (e.g. GitHub radar cards).
  window.observeReveal = function (elements) {
    if (!elements) return;
    var list = typeof elements.length === "number" ? Array.from(elements) : [elements];
    root.classList.add("js-reveal");
    list.forEach(function (el, i) {
      observeEl(el, i);
    });
    setTimeout(function () {
      list.forEach(function (el) {
        if (el && !el.classList.contains("is-visible")) {
          el.classList.add("is-visible");
        }
      });
    }, 4000);
  };

  var els = document.querySelectorAll(selectors.join(","));
  if (!els.length) return;

  root.classList.add("js-reveal");
  els.forEach(function (el) {
    observeEl(el);
  });

  // Safety net: never leave content hidden.
  setTimeout(function () {
    document
      .querySelectorAll("[data-reveal]:not(.is-visible)")
      .forEach(function (el) {
        el.classList.add("is-visible");
      });
  }, 4000);
})();
