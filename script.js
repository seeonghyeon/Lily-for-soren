(function () {
  'use strict';

  /* ---- Falling pink lilies ----
     Replace these images in /assets to change the flowers. */
  var IMAGES = [
    'assets/lily-fall-1.webp',
    'assets/lily-fall-2.webp',
    'assets/lily-fall-3.webp'
  ];

  var rain = document.getElementById('rain');
  var bouquet = document.getElementById('bouquet');
  var letter = document.getElementById('letter');
  if (!rain) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vw = window.innerWidth, vh = window.innerHeight;
  var isMobile = vw < 820;
  var COUNT = isMobile ? 11 : 18;
  var petals = [];

  function rand(a, b) { return a + Math.random() * (b - a); }

  function makePetal(initial) {
    var el = document.createElement('img');
    el.className = 'petal';
    el.src = IMAGES[Math.floor(Math.random() * IMAGES.length)];
    el.alt = '';
    el.draggable = false;
    var size = isMobile ? rand(46, 96) : rand(60, 140);
    el.style.width = size + 'px';
    rain.appendChild(el);
    var p = {
      el: el, size: size,
      x: rand(-0.05, 1.02) * vw,
      y: initial ? rand(-1.2, 0) * vh : -size * 1.5 - rand(0, vh * 0.5),
      vy: rand(34, 78) * (0.6 + size / 160),   // px per second (bigger = nearer = faster)
      sway: rand(18, 55), swaySpeed: rand(0.4, 1.0), phase: rand(0, 6.28),
      rot: rand(0, 360), vr: rand(-22, 22),
      tiltX: rand(0, 6.28), tiltY: rand(0, 6.28), tiltSpeed: rand(0.3, 0.8),
      opacity: rand(0.72, 0.96)
    };
    el.style.opacity = 0;
    p.born = performance.now();
    return p;
  }

  function init() {
    for (var i = 0; i < COUNT; i++) {
      var p = makePetal(true);
      // stagger first appearance so the shower begins gently
      p.delay = i * 380;
      petals.push(p);
    }
  }

  var last = performance.now(), t0 = last;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var elapsed = now - t0;
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      if (elapsed < p.delay) continue;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.tiltX += p.tiltSpeed * dt;
      p.tiltY += p.tiltSpeed * 0.8 * dt;
      var x = p.x + Math.sin(now / 1000 * p.swaySpeed + p.phase) * p.sway;
      var rx = Math.sin(p.tiltX) * 32, ry = Math.cos(p.tiltY) * 32;
      p.el.style.transform =
        'translate3d(' + x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) rotate(' + p.rot.toFixed(1) +
        'deg) rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)';
      // fade in near the top, fade out near the bottom
      var fadeIn = Math.min(1, Math.max(0, (p.y + p.size) / (vh * 0.18)));
      var fadeOut = Math.min(1, Math.max(0, (vh + p.size * 0.3 - p.y) / (vh * 0.14)));
      p.el.style.opacity = (p.opacity * Math.min(fadeIn, fadeOut)).toFixed(3);
      if (p.y > vh + p.size) { // recycle
        p.y = -p.size * 1.5; p.x = rand(-0.05, 1.02) * vw;
        p.vy = rand(34, 78) * (0.6 + p.size / 160);
        p.el.src = IMAGES[Math.floor(Math.random() * IMAGES.length)];
      }
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', function () { vw = window.innerWidth; vh = window.innerHeight; });
  document.addEventListener('visibilitychange', function () { last = performance.now(); });

  /* ---- Opening sequence ---- */
  function start() {
    init();
    if (!reduce) requestAnimationFrame(frame);
    setTimeout(function () { bouquet && bouquet.classList.add('show'); }, 1800);
    setTimeout(function () { letter && letter.classList.add('show'); }, 4200);
  }

  // wait for the main image so the reveal never pops in half-loaded
  var img = bouquet && bouquet.querySelector('img');
  if (img && !img.complete) { img.addEventListener('load', start); img.addEventListener('error', start); }
  else start();
})();
