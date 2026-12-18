(() => {
  const SUN_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun-medium" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 3v1"></path><path d="M12 20v1"></path><path d="M3 12h1"></path><path d="M20 12h1"></path><path d="m18.364 5.636-.707.707"></path><path d="m6.343 17.657-.707.707"></path><path d="m5.636 5.636.707.707"></path><path d="m17.657 17.657.707.707"></path></svg>';
  const MOON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon-star" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path></svg>';
  const MENU_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu" aria-hidden="true"><path d="M4 12h16"></path><path d="M4 18h16"></path><path d="M4 6h16"></path></svg>';
  const X_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
  const DOWNLOAD_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-download" aria-hidden="true"><path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path></svg>';
  const COPY_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>';
  const CHECK_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';

  // Theme toggle: sun-medium in dark mode, moon-star in light mode
  function getTheme() {
    return document.documentElement.dataset.theme === "light" ? "light" : "dark";
  }

  function renderThemeButton(btn) {
    const isLight = getTheme() === "light";
    btn.setAttribute("aria-pressed", String(isLight));
    btn.innerHTML = isLight ? MOON_SVG + "Dark" : SUN_SVG + "Light";
  }

  function syncThemeButtons() {
    document.querySelectorAll(".theme-toggle").forEach(renderThemeButton);
  }

  function toggleTheme() {
    const next = getTheme() === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try {
      localStorage.setItem("theme-mode", next);
    } catch {}
    syncThemeButtons();
  }

  document.querySelectorAll(".theme-toggle").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });
  syncThemeButtons();

  // Mobile navigation drawer
  document.querySelectorAll(".mobile-nav").forEach((container) => {
    const toggleBtn = container.querySelector(".mobile-nav-toggle");
    const desktopNav = document.querySelector(".nav-links");
    const resumeLink = document.querySelector(".home-v2-resume-link");
    if (!toggleBtn || !desktopNav) return;

    const panelId = toggleBtn.getAttribute("aria-controls") || "mobile-nav-panel";
    toggleBtn.setAttribute("aria-controls", panelId);
    let open = false;
    let backdrop = null;
    let panel = null;

    function close(restoreFocus) {
      if (!open) return;
      open = false;
      container.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-label", "Open navigation menu");
      toggleBtn.innerHTML = MENU_SVG;
      if (backdrop) backdrop.remove();
      if (panel) panel.remove();
      backdrop = null;
      panel = null;
      document.body.style.overflow = "";
      if (restoreFocus) toggleBtn.focus();
    }

    function openMenu() {
      if (open) return;
      open = true;
      container.classList.add("is-open");
      toggleBtn.setAttribute("aria-expanded", "true");
      toggleBtn.setAttribute("aria-label", "Close navigation menu");
      toggleBtn.innerHTML = X_SVG;

      backdrop = document.createElement("button");
      backdrop.type = "button";
      backdrop.className = "mobile-nav-backdrop";
      backdrop.setAttribute("aria-label", "Close navigation menu");
      backdrop.addEventListener("click", () => close(true));

      panel = document.createElement("div");
      panel.id = panelId;
      panel.className = "mobile-nav-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "Site navigation");
      panel.setAttribute("aria-modal", "true");

      const nav = document.createElement("nav");
      nav.className = "mobile-nav-links";
      nav.setAttribute("aria-label", "Mobile section navigation");
      desktopNav.querySelectorAll("a").forEach((src) => {
        const a = document.createElement("a");
        a.href = src.getAttribute("href") || "#";
        a.textContent = src.textContent;
        a.addEventListener("click", () => close(false));
        nav.appendChild(a);
      });

      const actions = document.createElement("div");
      actions.className = "mobile-nav-actions";

      if (resumeLink) {
        const res = document.createElement("a");
        res.className = "button button-secondary";
        res.href = resumeLink.getAttribute("href") || "resume.pdf";
        res.setAttribute("download", "");
        res.innerHTML = DOWNLOAD_SVG + "Resume";
        res.addEventListener("click", () => close(false));
        actions.appendChild(res);
      }

      const mobTheme = document.createElement("button");
      mobTheme.type = "button";
      mobTheme.className = "button button-secondary theme-toggle";
      mobTheme.setAttribute("aria-label", "Toggle color theme");
      mobTheme.addEventListener("click", toggleTheme);
      renderThemeButton(mobTheme);
      actions.appendChild(mobTheme);

      panel.append(nav, actions);
      container.append(backdrop, panel);
      document.body.style.overflow = "hidden";
      const firstLink = panel.querySelector("a");
      if (firstLink) firstLink.focus();
    }

    toggleBtn.addEventListener("click", () => (open ? close(true) : openMenu()));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && open) close(true);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1080 && open) close(false);
    });
  });

  // Active nav highlight on scroll (for hash links on homepage)
  const hashLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (hashLinks.length) {
    const updateActive = () => {
      const y = window.scrollY;
      let activeHref = null;
      for (const a of hashLinks) {
        const id = a.getAttribute("href").slice(1);
        const sec = document.getElementById(id);
        if (!sec) continue;
        const top = sec.offsetTop;
        if (y >= top - 160 && y < top + sec.offsetHeight - 160) {
          activeHref = "#" + id;
        }
      }
      hashLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === activeHref);
      });
    };
    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
  }

  // Copy email button with copy <-> check icon swap and aria-live announcement
  const copyBtn = document.getElementById("copy-email-btn");
  const copyStatus = document.getElementById("copy-email-status");
  if (copyBtn && copyStatus) {
    let timer;
    const setCopiedState = (copied) => {
      copyBtn.innerHTML = copied
        ? CHECK_SVG + '<span id="copy-email-label">Copied</span>'
        : COPY_SVG + '<span id="copy-email-label">Copy email</span>';
      copyStatus.textContent = copied ? "Email copied to clipboard" : "";
    };
    copyBtn.addEventListener("click", () => {
      const email = copyBtn.getAttribute("data-email") || "";
      const done = () => {
        setCopiedState(true);
        clearTimeout(timer);
        timer = setTimeout(() => setCopiedState(false), 2500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(() => {});
      } else {
        try {
          const ta = document.createElement("textarea");
          ta.value = email;
          ta.setAttribute("readonly", "");
          ta.style.position = "absolute";
          ta.style.left = "-9999px";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          done();
        } catch {}
      }
    });
  }
})();
