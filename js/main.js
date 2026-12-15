(function () {
  'use strict';

  var STORAGE_THEME_KEY = 'kb-theme';
  var GH_USER = 'IFO45';
  var GH_CACHE_KEY = 'kb-gh-cache-' + GH_USER;
  var GH_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
  var REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------------------------
     1. THEME TOGGLE
     ----------------------------------------------------------------------- */
  function getStoredTheme() {
    try {
      var val = localStorage.getItem(STORAGE_THEME_KEY);
      return val === 'light' || val === 'dark' ? val : null;
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch (e) {}
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#14262d' : '#fbfaf6');
    }
  }

  function initTheme() {
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current);

    // Enable smooth colour transitions only after initial paint
    window.requestAnimationFrame(function () {
      document.documentElement.classList.add('theme-ready');
    });

    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var active = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = active === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        saveTheme(next);
      });
    }

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (evt) {
        if (!getStoredTheme()) {
          applyTheme(evt.matches ? 'dark' : 'light');
        }
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onChange);
      }
    }
  }

  /* -----------------------------------------------------------------------
     2. MOBILE NAVIGATION
     ----------------------------------------------------------------------- */
  function initMobileNav() {
    var btn = document.getElementById('nav-toggle');
    var menu = document.getElementById('mobile-nav');
    if (!btn || !menu) return;

    function setOpen(isOpen) {
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      btn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      menu.hidden = !isOpen;
    }

    btn.addEventListener('click', function () {
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    menu.addEventListener('click', function (evt) {
      if (evt.target && evt.target.closest('a')) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        btn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  }

  /* -----------------------------------------------------------------------
     3. ACTIVE SECTION HIGHLIGHTING
     ----------------------------------------------------------------------- */
  function initActiveNav() {
    if (!('IntersectionObserver' in window)) return;

    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link, .mobile-nav-link'));
    var sectionIds = ['projects', 'opensource', 'github', 'about', 'contact'];
    var sections = sectionIds
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (!sections.length) return;

    function setActive(id) {
      navLinks.forEach(function (link) {
        var match = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', match);
        if (match) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* -----------------------------------------------------------------------
     4. EXPANDABLE CASE STUDIES
     ----------------------------------------------------------------------- */
  function initCaseStudies() {
    var buttons = document.querySelectorAll('[data-case-toggle]');
    buttons.forEach(function (btn) {
      var targetId = btn.getAttribute('aria-controls');
      var panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      // Collapse on load when JS is active (remains open without JS)
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');

      btn.addEventListener('click', function () {
        var isExpanded = btn.getAttribute('aria-expanded') === 'true';
        var next = !isExpanded;
        btn.setAttribute('aria-expanded', next ? 'true' : 'false');
        panel.hidden = !next;
        var label = btn.querySelector('.case-toggle-label');
        if (label) {
          label.textContent = next ? 'Hide case study' : 'Read the case study';
        }
      });
    });
  }

  /* -----------------------------------------------------------------------
     5. COPY EMAIL BUTTON
     ----------------------------------------------------------------------- */
  function initCopyEmail() {
    var btn = document.getElementById('copy-email-btn');
    var label = document.getElementById('copy-email-text');
    var status = document.getElementById('copy-status');
    if (!btn || !label) return;

    var resetTimer = null;

    function notifyCopied() {
      label.textContent = 'Copied';
      if (status) {
        status.textContent = 'Email address copied to clipboard.';
      }
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        label.textContent = 'Copy email';
        if (status) status.textContent = '';
      }, 2200);
    }

    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-email') || 'kartikbhole837@gmail.com';
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(email).then(notifyCopied).catch(function () {
          fallbackCopy(email, notifyCopied);
        });
      } else {
        fallbackCopy(email, notifyCopied);
      }
    });
  }

  function fallbackCopy(text, onDone) {
    try {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      onDone();
    } catch (e) {}
  }

  /* -----------------------------------------------------------------------
     6. GITHUB LIVE STATS (with 30-min sessionStorage cache & fallback)
     ----------------------------------------------------------------------- */
  function readGhCache() {
    try {
      var raw = sessionStorage.getItem(GH_CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.ts || Date.now() - parsed.ts > GH_CACHE_TTL_MS) {
        return null;
      }
      return parsed.data || null;
    } catch (e) {
      return null;
    }
  }

  function writeGhCache(data) {
    try {
      sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data }));
    } catch (e) {}
  }

  function renderGitHubStats(data) {
    var statsGrid = document.getElementById('gh-stats-grid');
    var langBar = document.getElementById('gh-lang-bar');
    var langLegend = document.getElementById('gh-lang-legend');
    var reposGrid = document.getElementById('gh-repos-grid');
    var fallback = document.getElementById('gh-fallback');
    var skeleton = document.getElementById('gh-skeleton');
    var live = document.getElementById('gh-live');

    if (!statsGrid || !langBar || !langLegend || !reposGrid || !live) return;

    var user = data.user;
    var nonForkRepos = (data.repos || []).filter(function (r) { return !r.fork; });

    var totalStars = nonForkRepos.reduce(function (sum, r) { return sum + (r.stargazers_count || 0); }, 0);
    var totalForks = nonForkRepos.reduce(function (sum, r) { return sum + (r.forks_count || 0); }, 0);

    // 1. Stat cards
    var stats = [
      { label: 'Public Repositories', value: user.public_repos },
      { label: 'Followers', value: user.followers },
      { label: 'Total Stars (non-fork)', value: totalStars },
      { label: 'Total Forks (non-fork)', value: totalForks }
    ];

    statsGrid.textContent = '';
    stats.forEach(function (item) {
      var card = document.createElement('div');
      card.className = 'card gh-stat-card';

      var valEl = document.createElement('p');
      valEl.className = 'gh-stat-value';
      valEl.textContent = Number(item.value || 0).toLocaleString();

      var labelEl = document.createElement('p');
      labelEl.className = 'gh-stat-label';
      labelEl.textContent = item.label;

      card.appendChild(valEl);
      card.appendChild(labelEl);
      statsGrid.appendChild(card);
    });

    // 2. Top languages across non-fork repos
    var langCounts = {};
    var langTotal = 0;
    nonForkRepos.forEach(function (repo) {
      if (repo.language) {
        langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
        langTotal += 1;
      }
    });

    var sortedLangs = Object.keys(langCounts)
      .map(function (name) { return { name: name, count: langCounts[name] }; })
      .sort(function (a, b) { return b.count - a.count; });

    var displayLangs = sortedLangs.slice(0, 4);
    if (sortedLangs.length === 5) {
      displayLangs.push(sortedLangs[4]);
    } else if (sortedLangs.length > 5) {
      var otherCount = sortedLangs.slice(4).reduce(function (s, l) { return s + l.count; }, 0);
      displayLangs.push({ name: 'Other', count: otherCount });
    }

    langBar.textContent = '';
    langLegend.textContent = '';

    var langColorMap = {};
    var ariaParts = [];

    if (langTotal > 0) {
      displayLangs.forEach(function (lang, idx) {
        var pct = Math.round((lang.count / langTotal) * 100);
        var colorClass = 'lang-color-' + ((idx % 5) + 1);
        langColorMap[lang.name] = colorClass;
        ariaParts.push(lang.name + ' ' + pct + '%');

        var seg = document.createElement('span');
        seg.className = 'lang-segment ' + colorClass;
        seg.style.width = ((lang.count / langTotal) * 100).toFixed(2) + '%';
        seg.title = lang.name + ': ' + pct + '%';
        langBar.appendChild(seg);

        var li = document.createElement('li');
        li.className = 'lang-item';

        var dot = document.createElement('span');
        dot.className = 'lang-dot ' + colorClass;
        dot.setAttribute('aria-hidden', 'true');

        var nameSpan = document.createElement('span');
        nameSpan.textContent = lang.name;

        var pctSpan = document.createElement('span');
        pctSpan.className = 'lang-pct';
        pctSpan.textContent = pct + '%';

        li.appendChild(dot);
        li.appendChild(nameSpan);
        li.appendChild(pctSpan);
        langLegend.appendChild(li);
      });
      langBar.setAttribute('aria-label', 'Top languages: ' + ariaParts.join(', '));
    } else {
      var emptyLi = document.createElement('li');
      emptyLi.className = 'lang-item';
      emptyLi.textContent = 'No language metadata available.';
      langLegend.appendChild(emptyLi);
    }

    // 3. Top 6 non-fork repos (prioritise stars, then most recently updated)
    var featuredRepos = nonForkRepos
      .slice()
      .sort(function (a, b) {
        var starDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0);
        if (starDiff !== 0) return starDiff;
        return new Date(b.pushed_at || b.updated_at || 0) - new Date(a.pushed_at || a.updated_at || 0);
      })
      .slice(0, 6);

    reposGrid.textContent = '';
    featuredRepos.forEach(function (repo) {
      var link = document.createElement('a');
      link.className = 'card repo-card';
      link.href = repo.html_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      var top = document.createElement('div');
      var title = document.createElement('h4');
      title.className = 'repo-name';
      title.textContent = repo.name;

      var desc = document.createElement('p');
      desc.className = 'repo-desc';
      desc.textContent = repo.description || 'Repository on GitHub.';

      top.appendChild(title);
      top.appendChild(desc);

      var meta = document.createElement('div');
      meta.className = 'repo-meta';

      if (repo.language) {
        var langWrap = document.createElement('span');
        langWrap.className = 'repo-lang';
        var dot = document.createElement('span');
        dot.className = 'lang-dot ' + (langColorMap[repo.language] || 'lang-color-1');
        dot.setAttribute('aria-hidden', 'true');
        var langTxt = document.createElement('span');
        langTxt.textContent = repo.language;
        langWrap.appendChild(dot);
        langWrap.appendChild(langTxt);
        meta.appendChild(langWrap);
      }

      var starsSpan = document.createElement('span');
      starsSpan.textContent = '★ ' + (repo.stargazers_count || 0);
      starsSpan.setAttribute('aria-label', (repo.stargazers_count || 0) + ' stars');
      meta.appendChild(starsSpan);

      link.appendChild(top);
      link.appendChild(meta);
      reposGrid.appendChild(link);
    });

    if (skeleton) skeleton.hidden = true;
    if (fallback) fallback.hidden = true;
    live.hidden = false;
  }

  function initGitHubStats() {
    var fallback = document.getElementById('gh-fallback');
    var skeleton = document.getElementById('gh-skeleton');
    var live = document.getElementById('gh-live');
    if (!fallback || !skeleton || !live) return;

    var cached = readGhCache();
    if (cached) {
      renderGitHubStats(cached);
      return;
    }

    fallback.hidden = true;
    skeleton.hidden = false;

    var userUrl = 'https://api.github.com/users/' + GH_USER;
    var reposUrl = 'https://api.github.com/users/' + GH_USER + '/repos?per_page=100&sort=updated';

    Promise.all([fetch(userUrl), fetch(reposUrl)])
      .then(function (responses) {
        if (!responses[0].ok || !responses[1].ok) {
          throw new Error('GitHub API request failed');
        }
        return Promise.all([responses[0].json(), responses[1].json()]);
      })
      .then(function (payload) {
        if (!payload[0] || !Array.isArray(payload[1])) {
          throw new Error('Unexpected GitHub payload');
        }
        var data = { user: payload[0], repos: payload[1] };
        writeGhCache(data);
        renderGitHubStats(data);
      })
      .catch(function () {
        skeleton.hidden = true;
        live.hidden = true;
        fallback.hidden = false;
      });
  }

  /* -----------------------------------------------------------------------
     7. SUBTLE SCROLL REVEAL (once per element, disabled on reduced motion)
     ----------------------------------------------------------------------- */
  function initReveal() {
    if (REDUCED_MOTION || !('IntersectionObserver' in window)) return;

    var elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-hidden');
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    elements.forEach(function (el) {
      el.classList.add('is-hidden');
      observer.observe(el);
    });
  }

  /* -----------------------------------------------------------------------
     BOOT
     ----------------------------------------------------------------------- */
  initTheme();
  initMobileNav();
  initActiveNav();
  initCaseStudies();
  initCopyEmail();
  initGitHubStats();
  initReveal();
})();