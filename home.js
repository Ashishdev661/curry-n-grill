(function () {
  'use strict';

  var root = document.documentElement;
  var storageKey = 'curryngrill-theme';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var themeButtons = document.querySelectorAll('.theme-toggle');
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var themeTransitioning = false;

  function currentTheme() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function updateThemeControls(theme) {
    var label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    themeButtons.forEach(function (button) {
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
      try {
        localStorage.setItem(storageKey, theme);
      } catch (error) { }
    }
    updateThemeControls(theme);
  }

  function revealRadius(x, y) {
    return Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
  }

  function finishThemeTransition() {
    themeTransitioning = false;
    themeButtons.forEach(function (button) {
      button.removeAttribute('aria-busy');
    });
  }

  function toggleTheme(origin) {
    var theme = currentTheme();
    var next = theme === 'dark' ? 'light' : 'dark';

    if (!origin || !document.startViewTransition || reduceMotion.matches) {
      applyTheme(next);
      return;
    }

    if (themeTransitioning) return;

    var expanding = theme === 'light';
    var x = origin.x;
    var y = origin.y;
    var radius = revealRadius(x, y);

    themeTransitioning = true;
    themeButtons.forEach(function (button) {
      button.setAttribute('aria-busy', 'true');
    });
    window.setTimeout(finishThemeTransition, 3400);

    try {
      var transition = document.startViewTransition(function () {
        applyTheme(next);
      });

      transition.ready
        .then(function () {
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
              duration: 3000,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: expanding
                ? '::view-transition-new(root)'
                : '::view-transition-old(root)'
            }
          );
        })
        .catch(function () { });

      transition.finished.then(finishThemeTransition, finishThemeTransition);
    } catch (error) {
      applyTheme(next);
      finishThemeTransition();
    }
  }

  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var rect = button.getBoundingClientRect();
      toggleTheme({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    });
  });

  updateThemeControls(currentTheme());

  var systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  function onSystemThemeChange(event) {
    var saved = null;
    try {
      saved = localStorage.getItem(storageKey);
    } catch (error) { }
    if (!saved) {
      applyTheme(event.matches ? 'dark' : 'light', false);
    }
  }

  if (systemTheme.addEventListener) {
    systemTheme.addEventListener('change', onSystemThemeChange);
  } else if (systemTheme.addListener) {
    systemTheme.addListener(onSystemThemeChange);
  }

  var header = document.getElementById('site-header');
  var scrollQueued = false;

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
    scrollQueued = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(updateHeader);
    }
  }, { passive: true });

  updateHeader();

  var menu = document.getElementById('mobile-menu');
  var menuToggle = document.querySelector('.menu-toggle');
  var closeTimer = null;
  var focusTimer = null;
  var lastFocused = null;

  function openMenu() {
    window.clearTimeout(closeTimer);
    lastFocused = document.activeElement;
    menu.hidden = false;
    void menu.offsetWidth;
    menu.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
    focusTimer = window.setTimeout(function () {
      var closeButton = menu.querySelector('.mobile-menu__close');
      if (closeButton) closeButton.focus();
    }, 60);
  }

  function closeMenu() {
    window.clearTimeout(focusTimer);
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
    closeTimer = window.setTimeout(function () {
      menu.hidden = true;
    }, 500);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (menu && menuToggle) {
    menuToggle.addEventListener('click', openMenu);

    menu.querySelectorAll('[data-close-menu]').forEach(function (element) {
      element.addEventListener('click', closeMenu);
    });

    menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (menu.hidden) return;

      if (event.key === 'Escape') {
        closeMenu();
        return;
      }

      if (event.key !== 'Tab') return;

      var focusable = menu.querySelectorAll('a[href], button:not([disabled])');
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  var revealItems = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  window.setTimeout(function () {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }, 3200);

  var navLinks = document.querySelectorAll('.nav-link');
  var sections = [];

  navLinks.forEach(function (link) {
    var section = document.querySelector(link.getAttribute('href'));
    if (section) sections.push(section);
  });

  if ('IntersectionObserver' in window && sections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  var backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion.matches ? 'auto' : 'smooth'
      });
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
