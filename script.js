/* ==========================================================================
   Sakshi Raju Ankatwar — Forest Emerald Dynamic Portfolio Engine
   Zero dependencies. Accessible, reduced-motion safe.
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Theme Switcher */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var metaThemeColor = document.getElementById('metaThemeColor');

  function getTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'light' ? '#F3F8F5' : '#070E0D');
    }
    if (themeToggle) {
      var lbl = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      themeToggle.setAttribute('aria-label', lbl);
      themeToggle.setAttribute('title', lbl);
    }
  }

  applyTheme(getTheme());
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = getTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('sakshi-theme', next); } catch (e) {}
    });
  }

  /* 2. Kinetic Emerald Geospatial Canvas (nodes + traveling signal packets) */
  var canvas = document.getElementById('ambientCanvas');
  var pointer = { x: -9999, y: -9999, active: false };
  if (canvas && canvas.getContext && !prefersReducedMotion) {
    var ctx = canvas.getContext('2d');
    var nodes = [];
    var signals = [];
    var cw = 0, ch = 0, animId = null;

    function initCanvas() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = cw < 700 ? 22 : 44;
      nodes = [];
      signals = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * cw, y: Math.random() * ch,
          vx: (Math.random() - 0.5) * 0.36, vy: (Math.random() - 0.5) * 0.36,
          r: Math.random() * 1.8 + 1.0, phase: Math.random() * Math.PI * 2
        });
      }
      var sigCount = cw < 700 ? 4 : 9;
      for (var s = 0; s < sigCount; s++) {
        signals.push({ a: Math.floor(Math.random() * count), b: Math.floor(Math.random() * count), t: Math.random(), speed: 0.008 + Math.random() * 0.011 });
      }
    }

    function drawCanvas() {
      if (document.hidden) { animId = null; return; }
      ctx.clearRect(0, 0, cw, ch);
      var isLight = getTheme() === 'light';
      var lineRgb = isLight ? '8, 122, 72' : '37, 232, 138';
      var sigColor = isLight ? '#0369a1' : '#38bdf8';
      var maxDist = cw < 700 ? 110 : 160;
      var now = performance.now() * 0.002;

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < -10) n.x = cw + 10;
        if (n.x > cw + 10) n.x = -10;
        if (n.y < -10) n.y = ch + 10;
        if (n.y > ch + 10) n.y = -10;

        var pulse = 0.65 + 0.35 * Math.sin(now + n.phase);
        ctx.fillStyle = 'rgba(' + lineRgb + ',' + ((isLight ? 0.25 : 0.4) * pulse).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();

        if (pointer.active) {
          var pdx = n.x - pointer.x, pdy = n.y - pointer.y;
          var pd = Math.sqrt(pdx * pdx + pdy * pdy);
          if (pd < 185) {
            ctx.strokeStyle = 'rgba(' + lineRgb + ',' + ((1 - pd / 185) * (isLight ? 0.18 : 0.32)).toFixed(3) + ')';
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
          }
        }
        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var dx = n.x - m.x, dy = n.y - m.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxDist) {
            ctx.strokeStyle = 'rgba(' + lineRgb + ',' + ((1 - d / maxDist) * (isLight ? 0.08 : 0.14)).toFixed(3) + ')';
            ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
      }

      for (var k = 0; k < signals.length; k++) {
        var sg = signals[k], na = nodes[sg.a], nb = nodes[sg.b];
        if (!na || !nb) continue;
        var sdx = nb.x - na.x, sdy = nb.y - na.y, sd = Math.sqrt(sdx * sdx + sdy * sdy);
        if (sg.a === sg.b || sd > maxDist * 1.45) {
          sg.a = Math.floor(Math.random() * nodes.length);
          sg.b = Math.floor(Math.random() * nodes.length);
          sg.t = 0; continue;
        }
        sg.t += sg.speed;
        if (sg.t >= 1) { sg.a = sg.b; sg.b = Math.floor(Math.random() * nodes.length); sg.t = 0; }
        ctx.fillStyle = sigColor;
        ctx.globalAlpha = isLight ? 0.55 : 0.78;
        ctx.beginPath(); ctx.arc(na.x + sdx * sg.t, na.y + sdy * sg.t, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      animId = window.requestAnimationFrame(drawCanvas);
    }

    initCanvas(); drawCanvas();
    window.addEventListener('resize', initCanvas, { passive: true });
    window.addEventListener('pointermove', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
    document.addEventListener('pointerleave', function () { pointer.active = false; });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !animId) animId = window.requestAnimationFrame(drawCanvas); });
  }

  /* 3. Dynamic Rotating Pill Badge + Live IST Clock */
  var rotatingBadge = document.getElementById('rotatingBadge');
  if (rotatingBadge && !prefersReducedMotion) {
    var BADGES = [
      'DATA SCIENTIST \u00B7 NAGPUR',
      'PYTHON \u00B7 SQL \u00B7 ML \u00B7 FASTAPI',
      'ORACLE AGENTIC AI CERTIFIED',
      'CREATOR OF RAAH \u00B7 LIVE APP'
    ];
    var bIdx = 0;
    setInterval(function () {
      bIdx = (bIdx + 1) % BADGES.length;
      rotatingBadge.style.opacity = '0.25';
      setTimeout(function () {
        rotatingBadge.textContent = BADGES[bIdx];
        rotatingBadge.style.opacity = '1';
      }, 220);
    }, 3400);
    rotatingBadge.style.transition = 'opacity 0.24s ease';
  }

  var contactClock = document.getElementById('contactClock');
  var istFmt;
  try { istFmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }); }
  catch (e) { istFmt = null; }
  function updateClock() {
    if (istFmt && contactClock) contactClock.textContent = istFmt.format(new Date()) + ' IST (UTC+5:30)';
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* 4. Card Spotlight + Magnetic Primary Buttons + Stagger */
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches && !prefersReducedMotion) {
    document.querySelectorAll('.spotlight-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
    document.querySelectorAll('.btn-primary').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var b = btn.getBoundingClientRect();
        var mx = (e.clientX - (b.left + b.width / 2)) * 0.14;
        var my = (e.clientY - (b.top + b.height / 2)) * 0.18;
        btn.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  document.querySelectorAll('.stats-row, .projects-grid, .skills-grid, .edu-list, .cert-list').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) {
      if (c.classList && c.classList.contains('reveal')) c.style.transitionDelay = (i * 75) + 'ms';
    });
  });

  /* 5. Mobile Drawer */
  var mobileMenuBtn = document.getElementById('mobileMenuBtn');
  var mobileDrawer = document.getElementById('mobileDrawer');
  function setDrawerOpen(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !open;
  }
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', function () { setDrawerOpen(mobileMenuBtn.getAttribute('aria-expanded') !== 'true'); });
    mobileDrawer.querySelectorAll('a').forEach(function (l) { l.addEventListener('click', function () { setDrawerOpen(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) setDrawerOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mobileDrawer.hidden) { setDrawerOpen(false); mobileMenuBtn.focus(); } });
  }

  /* 5b. Upper-Right Hero Slide Switcher (Home/Profile · About · Skills · Projects) */
  var SLIDE_ORDER = ['profile', 'about', 'skills', 'projects'];
  var activeSlide = 'profile';
  var slidePanels = Array.prototype.slice.call(document.querySelectorAll('[data-slide-panel]'));
  var slideTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
  var slidePrevBtn = document.getElementById('slidePrevBtn');
  var slideNextBtn = document.getElementById('slideNextBtn');

  function setHeroSlide(key, scrollTop) {
    if (SLIDE_ORDER.indexOf(key) === -1) return;
    activeSlide = key;
    slidePanels.forEach(function (panel) {
      var show = panel.getAttribute('data-slide-panel') === key;
      panel.hidden = !show;
      panel.classList.toggle('is-active', show);
    });
    slideTriggers.forEach(function (btn) {
      var active = btn.getAttribute('data-hero-slide') === key;
      btn.classList.toggle('is-active', active);
      if (btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (btn.hasAttribute('aria-selected')) btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (scrollTop && (window.scrollY || 0) > 220) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }

  slideTriggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-hero-slide');
      var isNav = btn.classList.contains('slide-nav-btn') || btn.classList.contains('mobile-slide-btn');
      setHeroSlide(target, isNav);
      if (btn.classList.contains('mobile-slide-btn')) setDrawerOpen(false);
    });
  });
  if (slidePrevBtn) slidePrevBtn.addEventListener('click', function () {
    setHeroSlide(SLIDE_ORDER[(SLIDE_ORDER.indexOf(activeSlide) - 1 + SLIDE_ORDER.length) % SLIDE_ORDER.length], false);
  });
  if (slideNextBtn) slideNextBtn.addEventListener('click', function () {
    setHeroSlide(SLIDE_ORDER[(SLIDE_ORDER.indexOf(activeSlide) + 1) % SLIDE_ORDER.length], false);
  });

  var heroDeck = document.getElementById('heroDeck');
  if (heroDeck) {
    heroDeck.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setHeroSlide(SLIDE_ORDER[(SLIDE_ORDER.indexOf(activeSlide) + 1) % SLIDE_ORDER.length], false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setHeroSlide(SLIDE_ORDER[(SLIDE_ORDER.indexOf(activeSlide) - 1 + SLIDE_ORDER.length) % SLIDE_ORDER.length], false);
      }
    });
  }

  /* 6. Scroll UI & Scroll-Spy */
  var siteHeader = document.getElementById('siteHeader');
  var scrollProgressBar = document.getElementById('scrollProgressBar');
  var ticking = false;
  function updateScrollUI() {
    var y = window.scrollY || window.pageYOffset;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', y > 16);
    if (scrollProgressBar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressBar.style.width = (h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0).toFixed(2) + '%';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { window.requestAnimationFrame(updateScrollUI); ticking = true; } }, { passive: true });
  updateScrollUI();

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a.nav-link'));
  var sections = navLinks.map(function (l) {
    var href = l.getAttribute('href');
    return href && href.startsWith('#') ? document.querySelector(href) : null;
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = '#' + entry.target.id;
          navLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === id); });
        }
      });
    }, { rootMargin: '-32% 0px -56% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* 7. Reveals, Animated Counters, Gauge & Bars */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function revealInView() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(function (el) {
      if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < vh + 40) el.classList.add('is-visible');
    });
  }
  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.02, rootMargin: '0px 0px -10px 0px' });
    revealEls.forEach(function (el) { revObs.observe(el); });
    window.addEventListener('scroll', revealInView, { passive: true });
    window.addEventListener('hashchange', function () { setTimeout(revealInView, 80); });
    window.addEventListener('load', revealInView);
    revealInView();
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count-target'));
    if (isNaN(target)) return;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (prefersReducedMotion) { el.textContent = prefix + target.toFixed(decimals) + suffix; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 850);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
      else el.textContent = prefix + target.toFixed(decimals) + suffix;
    }
    window.requestAnimationFrame(step);
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count-target]'));
  if ('IntersectionObserver' in window && counters.length) {
    var cObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) { if (e.isIntersecting) { animateCounter(e.target); obs.unobserve(e.target); } });
    }, { threshold: 0.35 });
    counters.forEach(function (c) { cObs.observe(c); });
  }

  var drawables = Array.prototype.slice.call(document.querySelectorAll('.impact-panel, .credentials-grid'));
  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    drawables.forEach(function (el) { el.classList.add('is-drawn'); });
  } else {
    var dObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-drawn'); obs.unobserve(e.target); } });
    }, { threshold: 0.2 });
    drawables.forEach(function (el) { dObs.observe(el); });
  }

  /* 8. Project Filters & Raah Tabs */
  var filterPills = Array.prototype.slice.call(document.querySelectorAll('[data-project-filter]'));
  var projectItems = Array.prototype.slice.call(document.querySelectorAll('[data-categories]'));
  var projectsEmptyMsg = document.getElementById('projectsEmptyMsg');
  filterPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      var filter = pill.getAttribute('data-project-filter');
      filterPills.forEach(function (p) { p.classList.toggle('is-active', p === pill); });
      var visible = 0;
      projectItems.forEach(function (item) {
        var match = filter === 'all' || (item.getAttribute('data-categories') || '').split(/\s+/).indexOf(filter) !== -1;
        item.hidden = !match;
        if (match) { item.classList.add('is-visible'); visible += 1; }
      });
      if (projectsEmptyMsg) projectsEmptyMsg.hidden = visible > 0;
    });
  });

  var raahTabs = Array.prototype.slice.call(document.querySelectorAll('[data-raah-tab]'));
  var raahPanels = {
    deploy: document.getElementById('raahPanelDeploy'),
    cost: document.getElementById('raahPanelCost'),
    pipeline: document.getElementById('raahPanelPipeline')
  };
  function activateRaahTab(key) {
    raahTabs.forEach(function (tab) {
      var a = tab.getAttribute('data-raah-tab') === key;
      tab.classList.toggle('is-active', a);
      tab.setAttribute('aria-selected', a ? 'true' : 'false');
    });
    Object.keys(raahPanels).forEach(function (k) {
      if (!raahPanels[k]) return;
      raahPanels[k].hidden = k !== key;
      raahPanels[k].classList.toggle('is-active', k === key);
    });
  }
  raahTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () { activateRaahTab(tab.getAttribute('data-raah-tab')); });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + raahTabs.length) % raahTabs.length;
        raahTabs[next].focus(); activateRaahTab(raahTabs[next].getAttribute('data-raah-tab'));
      }
    });
  });

  /* 9. Raah Interactive Route Map + Fuel Estimator + Moving Marker Dot */
  var estDist = document.getElementById('estDist');
  var estDistVal = document.getElementById('estDistVal');
  var estMileage = document.getElementById('estMileage');
  var estFuelPrice = document.getElementById('estFuelPrice');
  var estPeople = document.getElementById('estPeople');
  var estTolls = document.getElementById('estTolls');
  var estSplitVal = document.getElementById('estSplitVal');
  var estDeltaVal = document.getElementById('estDeltaVal');
  var estLitersVal = document.getElementById('estLitersVal');
  var estFuelCostVal = document.getElementById('estFuelCostVal');
  var estTotalVal = document.getElementById('estTotalVal');
  var mapPathPrimary = document.getElementById('mapPathPrimary');
  var mapPathAlt = document.getElementById('mapPathAlt');
  var mapOriginLabel = document.getElementById('mapOriginLabel');
  var mapDestLabel = document.getElementById('mapDestLabel');
  var mapTelemetry = document.getElementById('mapTelemetry');
  var mapTravelDot = document.getElementById('mapTravelDot');
  var mapTravelHalo = document.getElementById('mapTravelHalo');
  var presetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-preset]'));
  var routeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-route-mode]'));

  var PRESETS = {
    'nagpur-pune': { dist: 710, tolls: 1200, origin: 'NAGPUR', dest: 'PUNE', primaryD: 'M 54 68 C 130 22, 245 20, 326 56', altD: 'M 54 68 C 120 112, 240 108, 326 56' },
    'mumbai-goa': { dist: 590, tolls: 850, origin: 'MUMBAI', dest: 'GOA', primaryD: 'M 54 68 C 140 50, 235 42, 326 56', altD: 'M 54 68 C 105 110, 225 114, 326 56' },
    'delhi-jaipur': { dist: 280, tolls: 600, origin: 'DELHI', dest: 'JAIPUR', primaryD: 'M 54 68 C 135 34, 245 36, 326 56', altD: 'M 54 68 C 145 96, 235 98, 326 56' }
  };
  var routeMode = 'primary';
  var inrFmt;
  try { inrFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }); }
  catch (e) { inrFmt = { format: function (n) { return String(Math.round(n)); } }; }

  function clamp(input, min, max, fb) {
    var v = parseFloat(input && input.value);
    return isNaN(v) ? fb : Math.min(max, Math.max(min, v));
  }

  function updateEstimator() {
    if (!estDist || !estSplitVal) return;
    var baseDist = clamp(estDist, 50, 1500, 710);
    var mileage = clamp(estMileage, 5, 60, 18);
    var fuelPrice = clamp(estFuelPrice, 60, 150, 104);
    var people = Math.round(clamp(estPeople, 1, 12, 4));
    var baseTolls = clamp(estTolls, 0, 15000, 1200);
    var primaryTotal = (baseDist / mileage) * fuelPrice + baseTolls;
    var effDist = routeMode === 'alt' ? Math.round(baseDist * 1.06) : baseDist;
    var effTolls = routeMode === 'alt' ? Math.round(baseTolls * 0.55) : baseTolls;
    var liters = effDist / mileage;
    var fuelCost = liters * fuelPrice;
    var total = fuelCost + effTolls;

    estDistVal.textContent = baseDist + ' km';
    estLitersVal.textContent = liters.toFixed(1) + ' L';
    estFuelCostVal.textContent = '\u20B9' + inrFmt.format(fuelCost);
    estTotalVal.textContent = '\u20B9' + inrFmt.format(total);
    estSplitVal.textContent = '\u20B9' + inrFmt.format(total / people);
    if (!prefersReducedMotion) {
      estSplitVal.classList.remove('is-updated'); void estSplitVal.offsetWidth; estSplitVal.classList.add('is-updated');
      setTimeout(function () { estSplitVal.classList.remove('is-updated'); }, 240);
    }

    if (routeMode === 'primary') {
      estDeltaVal.textContent = 'Expressway baseline \u00B7 ' + effDist + ' km \u00B7 Tolls \u20B9' + inrFmt.format(effTolls);
      if (mapTelemetry) mapTelemetry.textContent = 'EXPRESSWAY \u00B7 ' + effDist + ' KM';
    } else {
      var diff = Math.round(total - primaryTotal);
      estDeltaVal.textContent = 'Alternate path \u00B7 ' + effDist + ' km (' + (diff < 0 ? 'saves \u20B9' + inrFmt.format(Math.abs(diff)) : '+\u20B9' + inrFmt.format(diff)) + ' total vs expressway)';
      if (mapTelemetry) mapTelemetry.textContent = 'SCENIC ALT \u00B7 ' + effDist + ' KM';
    }

    if (mapPathPrimary && mapPathAlt) {
      var pA = routeMode === 'primary';
      mapPathPrimary.setAttribute('opacity', pA ? '1' : '0.28');
      mapPathPrimary.setAttribute('stroke-width', pA ? '2.6' : '1.6');
      mapPathPrimary.classList.toggle('map-route-active', pA);
      mapPathAlt.setAttribute('opacity', pA ? '0.32' : '1');
      mapPathAlt.setAttribute('stroke-width', pA ? '1.8' : '2.6');
      mapPathAlt.classList.toggle('map-route-active', !pA);
    }
  }

  [estDist, estMileage, estFuelPrice, estPeople, estTolls].forEach(function (el) { if (el) el.addEventListener('input', updateEstimator); });
  if (estDist) estDist.addEventListener('input', function () {
    presetBtns.forEach(function (b) { b.classList.remove('is-active'); });
    if (mapOriginLabel) mapOriginLabel.textContent = 'ORIGIN';
    if (mapDestLabel) mapDestLabel.textContent = 'DEST';
  });
  presetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = PRESETS[btn.getAttribute('data-preset')];
      if (!p) return;
      presetBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      if (estDist) estDist.value = String(p.dist);
      if (estTolls) estTolls.value = String(p.tolls);
      if (mapOriginLabel) mapOriginLabel.textContent = p.origin;
      if (mapDestLabel) mapDestLabel.textContent = p.dest;
      if (mapPathPrimary) mapPathPrimary.setAttribute('d', p.primaryD);
      if (mapPathAlt) mapPathAlt.setAttribute('d', p.altD);
      updateEstimator();
    });
  });
  routeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      routeMode = btn.getAttribute('data-route-mode') || 'primary';
      routeBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      updateEstimator();
    });
  });
  updateEstimator();

  if (mapTravelDot && mapPathPrimary && mapPathAlt && !prefersReducedMotion && typeof mapPathPrimary.getTotalLength === 'function') {
    var rt = 0;
    function stepRouteDot() {
      if (!document.hidden) {
        var path = routeMode === 'primary' ? mapPathPrimary : mapPathAlt;
        var len = path.getTotalLength();
        if (len > 0) {
          rt = (rt + 0.0045) % 1;
          var pt = path.getPointAtLength(rt * len);
          mapTravelDot.setAttribute('cx', pt.x.toFixed(1));
          mapTravelDot.setAttribute('cy', pt.y.toFixed(1));
          if (mapTravelHalo) { mapTravelHalo.setAttribute('cx', pt.x.toFixed(1)); mapTravelHalo.setAttribute('cy', pt.y.toFixed(1)); }
        }
      }
      window.requestAnimationFrame(stepRouteDot);
    }
    window.requestAnimationFrame(stepRouteDot);
  }

  /* 10. Donut Ring + Skills Filters + Click-to-Trace Provenance */
  var RING_META = {
    lang: { count: '13', label: 'Languages & DBs' },
    ml: { count: '11', label: 'ML & Statistics' },
    bi: { count: '9', label: 'Analytics & BI' },
    api: { count: '12', label: 'APIs & GenAI' }
  };
  var SKILL_TRACE = {
    'Python': { note: 'Core language across Skillected ETL automation, Raah backend/POI pipelines, and RFID event processing.', action: 'raah', label: 'Open Raah Case Study' },
    'Pandas': { note: 'Used in Skillected internship for transformation, EDA, and predictive modeling.', jump: '#experience', label: 'View Experience' },
    'NumPy': { note: 'Used in Skillected internship for numerical computing and modeling pipelines.', jump: '#experience', label: 'View Experience' },
    'SQL': { note: 'Applied across Skillected ETL workflows, Raah POI pipelines, Bank Management System, and RFID analytics.', action: 'bank', label: 'Open Bank Case Study' },
    'PostgreSQL': { note: 'Primary relational database in the 3NF Bank Management System project.', action: 'bank', label: 'Open Bank Case Study' },
    'scikit-learn': { note: 'Used at Skillected for cross-validated predictive and statistical modeling.', jump: '#experience', label: 'View Experience' },
    'Cross-Validation': { note: 'Applied at Skillected to tune models and validate forecasting reliability.', jump: '#experience', label: 'View Experience' },
    'Hyperparameter Tuning': { note: 'Applied at Skillected alongside cross-validation to improve forecasting.', jump: '#experience', label: 'View Experience' },
    'A/B & Hypothesis Testing': { note: 'Executed during the Skillected internship for reproducible insights.', jump: '#experience', label: 'View Experience' },
    'Automated ETL Pipelines': { note: 'ETL Workflow Automation — Streamlined data preparation using Python & SQL during the Skillected internship.', jump: '#experience', label: 'View Experience' },
    'EDA': { note: 'Exploratory analysis executed during the Skillected Data Science internship.', jump: '#experience', label: 'View Experience' },
    'Geospatial Analytics': { note: 'Core capability inside Raah powering route comparison and POI pipelines.', action: 'raah', label: 'Open Raah Case Study' },
    'Power BI': { note: 'Interactive KPI, anomaly detection, and trend dashboards deployed at Skillected.', jump: '#experience', label: 'View Experience' },
    'Tableau': { note: 'Interactive stakeholder dashboards designed and deployed at Skillected.', jump: '#experience', label: 'View Experience' },
    'FastAPI': { note: 'Production API framework highlighted in summary and used in Raah.', action: 'raah', label: 'Open Raah Case Study' },
    'Flask': { note: 'Part of the Raah live web application tech stack.', action: 'raah', label: 'Open Raah Case Study' },
    'Render': { note: 'Cloud hosting platform running Raah (raah-uu0q.onrender.com).', action: 'raah', label: 'Open Raah Case Study' },
    'Google Maps API': { note: 'Integrates interactive mapping and dual-route comparison inside Raah.', action: 'raah', label: 'Open Raah Case Study' },
    'C': { note: 'Covered in DISHA Programming Certification (95.83%, May 2023).', jump: '#results', label: 'View Credentials' },
    'C++': { note: 'Covered in DISHA Programming Certification (95.83%, May 2023).', jump: '#results', label: 'View Credentials' },
    'Core Java': { note: 'Covered in DISHA Programming Certification (95.83%, May 2023).', jump: '#results', label: 'View Credentials' },
    'Advanced Java': { note: 'Covered in DISHA Programming Certification (95.83%, May 2023).', jump: '#results', label: 'View Credentials' },
    'HTML/CSS': { note: 'Covered in DISHA Programming Certification (95.83%, May 2023).', jump: '#results', label: 'View Credentials' }
  };

  var ringCenterVal = document.getElementById('ringCenterVal');
  var ringCenterLabel = document.getElementById('ringCenterLabel');
  var skillCatBtns = Array.prototype.slice.call(document.querySelectorAll('[data-skill-cat-filter]'));
  var skillGroups = Array.prototype.slice.call(document.querySelectorAll('[data-skill-group]'));
  var skillSearch = document.getElementById('skillSearch');
  var skillMatchCount = document.getElementById('skillMatchCount');
  var skillsEmptyMsg = document.getElementById('skillsEmptyMsg');
  var activeSkillCat = 'all';

  function applySkillFilters() {
    var q = skillSearch ? skillSearch.value.trim().toLowerCase() : '';
    var total = 0;
    skillGroups.forEach(function (group) {
      var catOk = activeSkillCat === 'all' || group.getAttribute('data-skill-group') === activeSkillCat;
      var gm = 0;
      Array.prototype.slice.call(group.querySelectorAll('.skill-chip')).forEach(function (chip) {
        if (!q) { chip.classList.remove('is-dim', 'is-match'); if (catOk) gm += 1; }
        else {
          var hit = chip.textContent.toLowerCase().indexOf(q) !== -1;
          chip.classList.toggle('is-match', hit && catOk);
          chip.classList.toggle('is-dim', !(hit && catOk));
          if (hit && catOk) gm += 1;
        }
      });
      group.hidden = !catOk || (q.length > 0 && gm === 0);
      total += gm;
    });
    if (skillMatchCount) skillMatchCount.textContent = q ? total + (total === 1 ? ' match' : ' matches') : '';
    if (skillsEmptyMsg) skillsEmptyMsg.hidden = total > 0;
  }
  function setSkillCategory(cat) {
    activeSkillCat = cat;
    skillCatBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-skill-cat-filter') === cat); });
    applySkillFilters();
  }
  skillCatBtns.forEach(function (b) { b.addEventListener('click', function () { setSkillCategory(b.getAttribute('data-skill-cat-filter')); }); });
  if (skillSearch) skillSearch.addEventListener('input', applySkillFilters);

  document.querySelectorAll('[data-ring-cat]').forEach(function (el) {
    var cat = el.getAttribute('data-ring-cat');
    function pv() { if (RING_META[cat] && ringCenterVal && ringCenterLabel) { ringCenterVal.textContent = RING_META[cat].count; ringCenterLabel.textContent = RING_META[cat].label; } }
    function rs() { if (ringCenterVal && ringCenterLabel) { ringCenterVal.textContent = '45'; ringCenterLabel.textContent = 'Listed Skills'; } }
    function go() { setSkillCategory(cat); if (skillSearch) skillSearch.value = ''; applySkillFilters(); }
    el.addEventListener('mouseenter', pv); el.addEventListener('focus', pv);
    el.addEventListener('mouseleave', rs); el.addEventListener('blur', rs);
    el.addEventListener('click', go);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  var skillDetailBar = document.getElementById('skillDetailBar');
  var skillDetailName = document.getElementById('skillDetailName');
  var skillDetailText = document.getElementById('skillDetailText');
  var skillDetailAction = document.getElementById('skillDetailAction');
  var skillDetailClose = document.getElementById('skillDetailClose');
  var detailHandler = null;

  document.querySelectorAll('.skill-chip').forEach(function (chip) {
    chip.setAttribute('role', 'button'); chip.setAttribute('tabindex', '0');
    function pick() {
      var name = chip.textContent.trim();
      var info = SKILL_TRACE[name];
      var grp = chip.closest('[data-skill-group]');
      var grpTitle = grp ? grp.querySelector('h3').textContent : 'Technical Stack';
      document.querySelectorAll('.skill-chip.is-selected').forEach(function (c) { c.classList.remove('is-selected'); });
      chip.classList.add('is-selected');
      if (!skillDetailBar) return;
      skillDetailName.textContent = name;
      skillDetailText.textContent = info ? info.note : 'Listed under ' + grpTitle + ' on Sakshi\u2019s resume.';
      if (skillDetailAction) {
        if (detailHandler) { skillDetailAction.removeEventListener('click', detailHandler); detailHandler = null; }
        if (info && (info.action || info.jump)) {
          skillDetailAction.textContent = info.label; skillDetailAction.hidden = false;
          detailHandler = function () {
            if (info.action) openModal(info.action, chip);
            else { var t = document.querySelector(info.jump); if (t) t.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }); }
          };
          skillDetailAction.addEventListener('click', detailHandler);
        } else skillDetailAction.hidden = true;
      }
      skillDetailBar.hidden = false;
    }
    chip.addEventListener('click', pick);
    chip.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  if (skillDetailClose) skillDetailClose.addEventListener('click', function () {
    if (skillDetailBar) skillDetailBar.hidden = true;
    document.querySelectorAll('.skill-chip.is-selected').forEach(function (c) { c.classList.remove('is-selected'); });
  });

  /* 11. Accessible Case Study Modal */
  var CASE_STUDIES = {
    raah: {
      kicker: 'LIVE PROJECT \u00B7 FLAGSHIP DEPLOYMENT',
      title: 'Raah \u2014 Intelligent Route-Planning & Travel Analytics Web App',
      overview: 'A live India-focused road-trip planning platform architected, developed, and deployed on Render. It combines interactive geospatial mapping, dual road-path comparison, voice navigation cues, cost modeling, and structured POI pipelines.',
      highlights: [
        { label: 'End-to-End Deployment', text: 'Architected, developed, and deployed a live India-focused road-trip planning platform on Render featuring dual road-path comparison, voice navigation cues, and interactive Google Maps integration.' },
        { label: 'Algorithmic & Cost Modeling', text: 'Implemented automated mileage estimation, fuel-cost modeling, and dynamic group budget-splitting algorithms to optimize travel expenses across multi-stop itineraries.' },
        { label: 'Data Pipeline & ML Roadmap', text: 'Built structured POI (sightseeing & stay) extraction pipelines using Python and SQL to power upcoming geospatial machine learning features for travel-time prediction and smart route recommendations.' }
      ],
      stack: ['Python', 'FastAPI', 'Flask', 'Google Maps API', 'SQL', 'Geospatial Analytics', 'Render'],
      liveUrl: 'https://raah-uu0q.onrender.com', liveLabel: 'Launch Live App'
    },
    bank: {
      kicker: 'PROJECT EXPERIENCE \u00B7 RELATIONAL DATABASE',
      title: 'Bank Management System',
      overview: 'A normalized PostgreSQL and SQL relational database system engineered for customer records, bank accounts, and transaction auditing with strong referential integrity and fast query performance.',
      highlights: [
        { label: '3NF Schema Design', text: 'Designed normalized relational database schemas (3NF) for customer, account, and transaction records to enforce referential integrity and eliminate data redundancy.' },
        { label: 'Optimized SQL & Indexing', text: 'Developed optimized SQL queries using multi-table joins, indexing, and CRUD operations for account management, transaction auditing, and real-time balance retrieval.' }
      ],
      stack: ['PostgreSQL', 'SQL', '3NF Normalization', 'Multi-Table Joins', 'Indexing', 'CRUD Operations'], liveUrl: null
    },
    rfid: {
      kicker: 'ACADEMIC PROJECT \u00B7 IOT DATA ANALYTICS',
      title: 'RFID-Based Worker Performance Analysis',
      overview: 'An IoT-enabled worker-monitoring data pipeline pairing RFID identification with Wi-Fi event logging to automate attendance tracking and enable shift-level productivity analytics.',
      highlights: [
        { label: 'Automated Event Capture', text: 'Contributed to an IoT-enabled worker-monitoring pipeline combining RFID identification and Wi-Fi event logging for automated attendance and activity capture.' },
        { label: 'Structured Shift Analytics', text: 'Structured raw event-log workflows for operational reporting, productivity analytics, and performance tracking across shifts.' }
      ],
      stack: ['IoT Data', 'Python', 'SQL', 'RFID Identification', 'Wi-Fi Event Logs', 'Operational Reporting'], liveUrl: null
    }
  };
  var MODAL_ORDER = ['raah', 'bank', 'rfid'];
  var activeModalKey = null, lastFocusedEl = null;
  var modalBackdrop = document.getElementById('caseStudyModal');
  var modalKicker = document.getElementById('modalKicker');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  var modalExternalSlot = document.getElementById('modalExternalSlot');
  var modalCloseBtn = document.getElementById('modalCloseBtn');
  var modalPrevBtn = document.getElementById('modalPrevBtn');
  var modalNextBtn = document.getElementById('modalNextBtn');

  function clearChildren(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function renderModal(key) {
    var d = CASE_STUDIES[key];
    if (!d || !modalBody) return;
    activeModalKey = key;
    modalKicker.textContent = d.kicker; modalTitle.textContent = d.title;
    clearChildren(modalBody);
    var ovL = document.createElement('p'); ovL.className = 'modal-section-label'; ovL.textContent = 'Overview';
    var ovP = document.createElement('p'); ovP.textContent = d.overview;
    var hlW = document.createElement('div');
    var hlL = document.createElement('p'); hlL.className = 'modal-section-label'; hlL.textContent = 'Key Engineering Highlights';
    var ul = document.createElement('ul'); ul.className = 'modal-list';
    d.highlights.forEach(function (it) {
      var li = document.createElement('li'); var st = document.createElement('strong'); st.textContent = it.label + ': ';
      li.appendChild(st); li.appendChild(document.createTextNode(it.text)); ul.appendChild(li);
    });
    hlW.appendChild(hlL); hlW.appendChild(ul);
    var stW = document.createElement('div');
    var stL = document.createElement('p'); stL.className = 'modal-section-label'; stL.textContent = 'Tech Stack';
    var tg = document.createElement('div'); tg.className = 'modal-tags';
    d.stack.forEach(function (s) { var sp = document.createElement('span'); sp.textContent = s; tg.appendChild(sp); });
    stW.appendChild(stL); stW.appendChild(tg);
    modalBody.appendChild(ovL); modalBody.appendChild(ovP); modalBody.appendChild(hlW); modalBody.appendChild(stW);
    clearChildren(modalExternalSlot);
    if (d.liveUrl) {
      var ext = document.createElement('a'); ext.href = d.liveUrl; ext.target = '_blank'; ext.rel = 'noopener noreferrer';
      ext.className = 'btn btn-sm btn-primary'; ext.textContent = d.liveLabel + ' \u2197'; modalExternalSlot.appendChild(ext);
    }
  }
  function openModal(key, trigger) {
    if (!modalBackdrop || !CASE_STUDIES[key]) return;
    lastFocusedEl = trigger || document.activeElement; renderModal(key);
    modalBackdrop.hidden = false; document.body.style.overflow = 'hidden';
    if (modalCloseBtn) modalCloseBtn.focus();
  }
  function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true; document.body.style.overflow = ''; activeModalKey = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
  }
  document.querySelectorAll('[data-open-modal]').forEach(function (b) { b.addEventListener('click', function () { openModal(b.getAttribute('data-open-modal'), b); }); });
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalPrevBtn) modalPrevBtn.addEventListener('click', function () { if (activeModalKey) renderModal(MODAL_ORDER[(MODAL_ORDER.indexOf(activeModalKey) - 1 + MODAL_ORDER.length) % MODAL_ORDER.length]); });
  if (modalNextBtn) modalNextBtn.addEventListener('click', function () { if (activeModalKey) renderModal(MODAL_ORDER[(MODAL_ORDER.indexOf(activeModalKey) + 1) % MODAL_ORDER.length]); });
  if (modalBackdrop) modalBackdrop.addEventListener('click', function (e) { if (e.target === modalBackdrop) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
    else if (e.key === 'ArrowRight' && activeModalKey) renderModal(MODAL_ORDER[(MODAL_ORDER.indexOf(activeModalKey) + 1) % MODAL_ORDER.length]);
    else if (e.key === 'ArrowLeft' && activeModalKey) renderModal(MODAL_ORDER[(MODAL_ORDER.indexOf(activeModalKey) - 1 + MODAL_ORDER.length) % MODAL_ORDER.length]);
  });

  /* 12. Command Palette (Ctrl+K) */
  var cmdPalette = document.getElementById('cmdPalette');
  var cmdOpenBtn = document.getElementById('cmdOpenBtn');
  var cmdInput = document.getElementById('cmdInput');
  var cmdList = document.getElementById('cmdList');
  var cmdActiveIdx = 0, cmdLastFocus = null;
  var COMMANDS = [
    { label: 'Go to Home', group: 'Navigate', run: function () { document.getElementById('top').scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Go to Experience (Skillected)', group: 'Navigate', run: function () { document.getElementById('experience').scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Go to Projects & Raah Demo', group: 'Navigate', run: function () { document.getElementById('projects').scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Go to Technical Skills (45)', group: 'Navigate', run: function () { document.getElementById('skills').scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Go to Results & Certifications', group: 'Navigate', run: function () { document.getElementById('results').scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Go to Contact / Hire Me', group: 'Navigate', run: function () { document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); } },
    { label: 'Open Case Study: Raah (Live App)', group: 'Case Study', run: function () { openModal('raah'); } },
    { label: 'Open Case Study: Bank Management System', group: 'Case Study', run: function () { openModal('bank'); } },
    { label: 'Open Case Study: RFID Worker Performance', group: 'Case Study', run: function () { openModal('rfid'); } },
    { label: 'Toggle Light / Dark Theme', group: 'Action', run: function () { if (themeToggle) themeToggle.click(); } },
    { label: 'Open Printable Resume', group: 'Link', run: function () { window.location.href = 'resume.html'; } },
    { label: 'Launch Live Raah App', group: 'External', run: function () { window.open('https://raah-uu0q.onrender.com', '_blank', 'noopener'); } },
    { label: 'Copy Email (sakshiankatwar131@gmail.com)', group: 'Copy', run: function () { copyText('sakshiankatwar131@gmail.com', 'Email address'); } },
    { label: 'Copy Phone (+91-7498767783)', group: 'Copy', run: function () { copyText('+91-7498767783', 'Phone number'); } }
  ];
  var visCmds = COMMANDS.slice();
  function renderCmds() {
    if (!cmdList) return;
    clearChildren(cmdList);
    if (!visCmds.length) { var em = document.createElement('div'); em.className = 'cmd-empty'; em.textContent = 'No matching commands.'; cmdList.appendChild(em); return; }
    if (cmdActiveIdx >= visCmds.length) cmdActiveIdx = 0;
    visCmds.forEach(function (cmd, idx) {
      var btn = document.createElement('button'); btn.type = 'button';
      btn.className = 'cmd-item' + (idx === cmdActiveIdx ? ' is-active' : '');
      var sp = document.createElement('span'); sp.textContent = cmd.label;
      var gr = document.createElement('span'); gr.className = 'cmd-item-group'; gr.textContent = cmd.group;
      btn.appendChild(sp); btn.appendChild(gr);
      btn.addEventListener('click', function () { closeCmd(); cmd.run(); });
      cmdList.appendChild(btn);
    });
  }
  function openCmd() {
    if (!cmdPalette) return;
    cmdLastFocus = document.activeElement; visCmds = COMMANDS.slice(); cmdActiveIdx = 0;
    if (cmdInput) cmdInput.value = '';
    renderCmds(); cmdPalette.hidden = false; document.body.style.overflow = 'hidden';
    if (cmdInput) cmdInput.focus();
  }
  function closeCmd() {
    if (!cmdPalette || cmdPalette.hidden) return;
    cmdPalette.hidden = true; document.body.style.overflow = '';
    if (cmdLastFocus && typeof cmdLastFocus.focus === 'function') cmdLastFocus.focus();
  }
  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmd);
  if (cmdPalette) cmdPalette.addEventListener('click', function (e) { if (e.target === cmdPalette) closeCmd(); });
  if (cmdInput) {
    cmdInput.addEventListener('input', function () {
      var q = cmdInput.value.trim().toLowerCase();
      visCmds = q ? COMMANDS.filter(function (c) { return (c.label + ' ' + c.group).toLowerCase().indexOf(q) !== -1; }) : COMMANDS.slice();
      cmdActiveIdx = 0; renderCmds();
    });
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && visCmds.length) { e.preventDefault(); cmdActiveIdx = (cmdActiveIdx + 1) % visCmds.length; renderCmds(); }
      else if (e.key === 'ArrowUp' && visCmds.length) { e.preventDefault(); cmdActiveIdx = (cmdActiveIdx - 1 + visCmds.length) % visCmds.length; renderCmds(); }
      else if (e.key === 'Enter' && visCmds[cmdActiveIdx]) { e.preventDefault(); var ch = visCmds[cmdActiveIdx]; closeCmd(); ch.run(); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (cmdPalette && cmdPalette.hidden) openCmd(); else closeCmd(); }
    else if (e.key === 'Escape' && cmdPalette && !cmdPalette.hidden) { e.preventDefault(); closeCmd(); }
  });

  /* 13. Toast, Copy & Contact Form */
  var toastEl = document.getElementById('toast'), toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3000);
  }
  function fallbackCopy(t) {
    var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta); return ok;
  }
  function copyText(val, label, btn) {
    function done() {
      showToast(label + ' copied: ' + val);
      if (btn) { btn.textContent = 'Copied'; btn.classList.add('is-copied'); setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-copied'); }, 2200); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(done).catch(function () { if (fallbackCopy(val)) done(); });
    else if (fallbackCopy(val)) done();
  }
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-label') || 'Value', btn.classList.contains('copy-btn') ? btn : null); });
  });

  var contactForm = document.getElementById('contactForm');
  var formError = document.getElementById('formError');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('cfName').value || '').trim();
      var email = (document.getElementById('cfEmail').value || '').trim();
      var topic = (document.getElementById('cfTopic').value || 'Portfolio Inquiry').trim();
      var message = (document.getElementById('cfMessage').value || '').trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !ok || message.length < 6) {
        if (formError) {
          formError.textContent = !name ? 'Please enter your name.' : !ok ? 'Please enter a valid email address.' : 'Please write a short message (at least 6 characters).';
          formError.hidden = false;
        }
        return;
      }
      if (formError) formError.hidden = true;
      window.location.href = 'mailto:sakshiankatwar131@gmail.com?subject=' + encodeURIComponent('[Portfolio] ' + topic + ' \u2014 from ' + name) + '&body=' + encodeURIComponent('Hi Sakshi,\n\n' + message + '\n\n\u2014 ' + name + '\nReply to: ' + email);
      showToast('Opening your email draft to sakshiankatwar131@gmail.com');
    });
  }
})();
