/* WebLabZ-inspired interactive 3D hero for Curry N Grill.
   - A single connected triangular wireframe surface rendered on canvas.
   - Pointer movement bends and magnifies the surface; clicks send a wave.
   - Layered pointer/scroll parallax drives the hero's CSS 3D composition.
   - No 3D libraries. One rAF loop, cached dimensions, reduced-motion safe. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ------------------------------------------------------------------ */
  /* Mesh surface                                                        */
  /* ------------------------------------------------------------------ */

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function spacingFor(width) {
    if (width < 640) return 78;
    if (width < 1024) return 62;
    if (width < 1440) return 52;
    return 46;
  }

  function buildMesh(width, height, spacing, seed) {
    var rand = mulberry32(seed);
    var cols = Math.ceil(width / spacing) + 2;
    var rows = Math.ceil(height / spacing) + 2;
    var verts = [];
    for (var j = 0; j <= rows; j++) {
      for (var i = 0; i <= cols; i++) {
        var gx = i * spacing - spacing;
        var gy = j * spacing - spacing;
        var jx = (rand() - 0.5) * 2 * 0.38 * spacing;
        var jy = (rand() - 0.5) * 2 * 0.38 * spacing;
        var bx = Math.min(width + spacing, Math.max(-spacing, gx + jx));
        var by = Math.min(height + spacing * 0.5, Math.max(-spacing, gy + jy));
        var depth = 0.5 + 0.5 * Math.sin(bx * 0.008 + 1.7) * Math.cos(by * 0.011 + 0.6);
        verts.push({ bx: bx, by: by, depth: depth, phase: rand() * Math.PI * 2, cx: 0, cy: 0, lift: 0 });
      }
    }
    var at = function (i, j) { return j * (cols + 1) + i; };
    var edgeKeys = {};
    var edges = [];
    function link(a, b) {
      var key = a < b ? a + '-' + b : b + '-' + a;
      if (edgeKeys[key]) return;
      edgeKeys[key] = true;
      edges.push([a, b]);
    }
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var a = at(c, r);
        var b = at(c + 1, r);
        var d = at(c, r + 1);
        var e = at(c + 1, r + 1);
        if ((c + r) % 2 === 0) {
          link(a, b); link(b, e); link(e, a); link(a, e); link(e, d); link(d, a);
        } else {
          link(a, b); link(b, d); link(d, a); link(b, e); link(e, d); link(d, b);
        }
      }
    }
    return { verts: verts, edges: edges, w: width, h: height };
  }

  function initMesh(host) {
    var canvas = host.querySelector('canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = host.clientWidth || window.innerWidth;
    var height = host.clientHeight || 600;
    var mesh = buildMesh(width, height, spacingFor(width), 11);
    var fine = finePointer.matches;
    var waves = [];
    var raf = 0;
    var target = { x: width * 0.62, y: height * 0.42 };
    var smooth = { x: target.x, y: target.y };
    var scrollY = 0;

    function fit() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth || window.innerWidth;
      height = host.clientHeight || 600;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = 'round';
    }

    function rebuild() {
      width = host.clientWidth || window.innerWidth;
      height = host.clientHeight || 600;
      mesh = buildMesh(width, height, spacingFor(width), 11);
      fine = finePointer.matches;
      fit();
    }

    function paint(boost) {
      var dark = document.documentElement.dataset.theme === 'dark';
      // Dark theme keeps the warm gold wireframe. Light theme uses the
      // restaurant ink colour so the mesh reads clearly on cream/ivory.
      // WebLabZ-style contrast: black geometry on light, white on dark.
      var ink = dark ? '255,255,255' : '0,0,0';
      var baseAlpha = dark ? 0.28 : 0.22;
      ctx.clearRect(0, 0, width, height);

      ctx.beginPath();
      for (var i = 0; i < mesh.edges.length; i++) {
        var A = mesh.verts[mesh.edges[i][0]];
        var B = mesh.verts[mesh.edges[i][1]];
        ctx.moveTo(A.bx + A.cx, A.by + A.cy);
        ctx.lineTo(B.bx + B.cx, B.by + B.cy);
      }
      ctx.strokeStyle = 'rgba(' + ink + ',' + baseAlpha + ')';
      ctx.lineWidth = 1;
      ctx.stroke();

      var mid = [];
      var hot = [];
      for (var j = 0; j < mesh.edges.length; j++) {
        var C = mesh.verts[mesh.edges[j][0]];
        var D = mesh.verts[mesh.edges[j][1]];
        var energy = (boost(C) + boost(D)) / 2;
        if (energy > 3) hot.push([C, D]);
        else if (energy > 1) mid.push([C, D]);
      }
      if (mid.length) {
        ctx.beginPath();
        for (var k = 0; k < mid.length; k++) {
          ctx.moveTo(mid[k][0].bx + mid[k][0].cx, mid[k][0].by + mid[k][0].cy);
          ctx.lineTo(mid[k][1].bx + mid[k][1].cx, mid[k][1].by + mid[k][1].cy);
        }
        ctx.strokeStyle = 'rgba(' + ink + ',' + (baseAlpha + 0.22) + ')';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      if (hot.length) {
        ctx.beginPath();
        for (var m = 0; m < hot.length; m++) {
          ctx.moveTo(hot[m][0].bx + hot[m][0].cx, hot[m][0].by + hot[m][0].cy);
          ctx.lineTo(hot[m][1].bx + hot[m][1].cx, hot[m][1].by + hot[m][1].cy);
        }
        ctx.strokeStyle = 'rgba(' + ink + ',' + (baseAlpha + 0.42) + ')';
        ctx.lineWidth = 1.9;
        ctx.stroke();
      }
    }

    fit();

    if (reduceMotion.matches) {
      paint(function () { return 0; });
      var refresh = function () { rebuild(); paint(function () { return 0; }); };
      window.addEventListener('resize', refresh);
      var observer = new MutationObserver(function () { paint(function () { return 0; }); });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      return;
    }

    function onMove(event) {
      if (!fine) return;
      var rect = host.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        target.x = width * 0.62;
        target.y = height * 0.42;
        return;
      }
      target.x = x;
      target.y = y;
    }
    function onDown(event) {
      var rect = host.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      waves.push({ x: x, y: y, t0: performance.now() });
      if (waves.length > 3) waves.shift();
    }
    function onScroll() { scrollY = window.scrollY; }

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', rebuild);

    var hoverRadius = 250;
    var hoverSpread = 70;
    var waveSpeed = 720;
    var waveWidth = 140;
    var maxDist = Math.hypot(width, height);

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      smooth.x += (target.x - smooth.x) * 0.08;
      smooth.y += (target.y - smooth.y) * 0.08;
      var t = now / 1000;
      var strength = fine ? 1 : 0;
      maxDist = Math.hypot(width, height);

      for (var w = waves.length - 1; w >= 0; w--) {
        if (waveSpeed * ((now - waves[w].t0) / 1000) > maxDist + 260) waves.splice(w, 1);
      }

      for (var i = 0; i < mesh.verts.length; i++) {
        var v = mesh.verts[i];
        var dw = 0.35 + 0.65 * v.depth;
        var dx = smooth.x - v.bx;
        var dy = smooth.y - v.by;
        var dist = Math.hypot(dx, dy) || 0.001;
        var tx = 0;
        var ty = 0;
        var tl = 0;

        tx += ((smooth.x - width / 2) / (width / 2 || 1)) * 7 * v.depth * strength;
        ty += ((smooth.y - height / 2) / (height / 2 || 1)) * 5 * v.depth * strength;

        if (strength > 0 && dist < hoverRadius) {
          var f = 1 - dist / hoverRadius;
          f *= f;
          var push = hoverSpread * f * dw;
          tx -= (dx / dist) * push;
          ty -= (dy / dist) * push;
          tl += f * 3.2;
        }

        for (var q = 0; q < waves.length; q++) {
          var age = (now - waves[q].t0) / 1000;
          var front = waveSpeed * age;
          var rdx = v.bx - waves[q].x;
          var rdy = v.by - waves[q].y;
          var rd = Math.hypot(rdx, rdy) || 0.001;
          var envelope = Math.max(0, 1 - front / (maxDist + 260));
          var band = Math.exp(-((rd - front) * (rd - front)) / (2 * waveWidth * waveWidth)) * envelope;
          if (band > 0.01) {
            var wavePush = 90 * band * dw;
            tx += (rdx / rd) * wavePush;
            ty += (rdy / rd) * wavePush;
            tl += band * 4;
          }
        }

        var speed = 0.6 + v.depth * 0.7;
        tx += Math.sin(t * 0.5 * speed + v.phase) * 1.4 * v.depth;
        ty += Math.cos(t * 0.42 * speed + v.phase * 1.7) * 1.4 * v.depth;

        v.cx += (tx - v.cx) * 0.12;
        v.cy += (ty - v.cy) * 0.12;
        v.lift += (tl - v.lift) * 0.1;
      }

      paint(function (vert) { return vert.lift; });
    }

    raf = requestAnimationFrame(frame);

    // Keep the mesh aligned when fonts/images settle.
    window.setTimeout(rebuild, 450);
    window.addEventListener('load', rebuild);
  }

  /* ------------------------------------------------------------------ */
  /* Layered 3D pointer + scroll parallax                                */
  /* ------------------------------------------------------------------ */

  function initTilt(hero) {
    if (!hero || reduceMotion.matches) return;
    var targetX = 0;
    var targetY = 0;
    var currentX = 0;
    var currentY = 0;
    var raf = 0;
    var running = false;

    function setVars() {
      hero.style.setProperty('--mx', currentX.toFixed(4));
      hero.style.setProperty('--my', currentY.toFixed(4));
    }

    function frame() {
      currentX += (targetX - currentX) * 0.075;
      currentY += (targetY - currentY) * 0.075;
      setVars();
      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }

    hero.addEventListener('pointermove', function (event) {
      if (!finePointer.matches) return;
      var rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      targetY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      start();
    }, { passive: true });

    hero.addEventListener('pointerleave', function () {
      targetX = 0;
      targetY = 0;
      start();
    }, { passive: true });

    var scrollQueued = false;
    function onScroll() {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(function () {
        var rect = hero.getBoundingClientRect();
        var progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
        hero.style.setProperty('--scroll', progress.toFixed(4));
        scrollQueued = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function boot() {
    var meshHost = document.querySelector('[data-hero-mesh]');
    if (meshHost) initMesh(meshHost);
    var hero = document.querySelector('[data-hero-tilt]');
    if (hero) initTilt(hero);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
