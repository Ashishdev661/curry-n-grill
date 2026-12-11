/* Shared theme controller for Curry N Grill.
   - Applies the saved theme before first paint (inline head script also does this).
   - Circular reveal theme transition, 3000ms, cubic-bezier(0.22, 1, 0.36, 1).
   - Uses the View Transitions API when available, with a reliable circular
     overlay fallback so the first toggle always animates.
   - Keeps both pages on the same localStorage preference. */
(function () {
  'use strict';

  var root = document.documentElement;
  var storageKey = 'curryngrill-theme';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.theme-toggle'));
  var transitioning = false;
  var DURATION = 3000;
  var EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

  function currentTheme() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function updateControls(theme) {
    var label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    buttons.forEach(function (button) {
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    });
    if (themeColor) {
      themeColor.setAttribute('content', theme === 'dark' ? '#12100e' : '#f3ede2');
    }
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (persist !== false) {
      try { localStorage.setItem(storageKey, theme); } catch (error) { }
    }
    updateControls(theme);
  }

  function revealRadius(x, y) {
    return Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
  }

  function finish() {
    transitioning = false;
    buttons.forEach(function (button) { button.removeAttribute('aria-busy'); });
  }

  function fallbackReveal(next, x, y) {
    var oldBackground = getComputedStyle(root).getPropertyValue('--bg').trim() || (currentTheme() === 'dark' ? '#12100e' : '#f3ede2');
    var radius = revealRadius(x, y);
    var overlay = document.createElement('div');
    overlay.className = 'theme-reveal-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.background = oldBackground;
    overlay.style.clipPath = 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)';
    document.body.appendChild(overlay);
    applyTheme(next);
    var animation = overlay.animate(
      [
        { clipPath: 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)' },
        { clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }
      ],
      { duration: DURATION, easing: EASING, fill: 'forwards' }
    );
    animation.onfinish = function () {
      overlay.remove();
      finish();
    };
    animation.oncancel = function () {
      overlay.remove();
      finish();
    };
  }

  function toggleTheme(origin) {
    if (transitioning) return;
    var theme = currentTheme();
    var next = theme === 'dark' ? 'light' : 'dark';

    if (!origin || reduceMotion.matches) {
      applyTheme(next);
      return;
    }

    var x = origin.x;
    var y = origin.y;
    var radius = revealRadius(x, y);
    var expanding = theme === 'light';

    transitioning = true;
    buttons.forEach(function (button) { button.setAttribute('aria-busy', 'true'); });
    window.setTimeout(function () {
      if (transitioning) finish();
    }, DURATION + 700);

    if (!document.startViewTransition) {
      fallbackReveal(next, x, y);
      return;
    }

    try {
      var transition = document.startViewTransition(function () {
        applyTheme(next);
      });

      transition.ready.then(function () {
        root.animate(
          expanding
            ? {
              clipPath: [
                'circle(0px at ' + x + 'px ' + y + 'px)',
                'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'
              ]
            }
            : {
              clipPath: [
                'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)',
                'circle(0px at ' + x + 'px ' + y + 'px)'
              ]
            },
          {
            duration: DURATION,
            easing: EASING,
            pseudoElement: expanding
              ? '::view-transition-new(root)'
              : '::view-transition-old(root)'
          }
        );
      }).catch(function () {
        // If the browser refuses the pseudo-element animation, fall back to
        // the overlay so the user still gets a full three-second reveal.
        fallbackReveal(next, x, y);
      });

      transition.finished.then(finish, finish);
    } catch (error) {
      fallbackReveal(next, x, y);
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      var rect = button.getBoundingClientRect();
      toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    });
  });

  updateControls(currentTheme());

  var systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  function onSystemThemeChange(event) {
    var saved = null;
    try { saved = localStorage.getItem(storageKey); } catch (error) { }
    if (!saved) applyTheme(event.matches ? 'dark' : 'light', false);
  }
  if (systemTheme.addEventListener) systemTheme.addEventListener('change', onSystemThemeChange);
  else if (systemTheme.addListener) systemTheme.addListener(onSystemThemeChange);

  // Expose a tiny API for other scripts (e.g. the 3D mesh repaint).
  window.CurryTheme = {
    current: currentTheme,
    apply: applyTheme,
    duration: DURATION
  };
})();
