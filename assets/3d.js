/* SEO Service By Ajay — lightweight 3D engine (2026-12-19)
   Custom canvas 3D projection (rotating sphere + orbit rings + particles)
   + card tilt/glare + scroll reveal + hero parallax.
   Deferred, idle-started, pauses offscreen/hidden, reduced-motion safe.
   No external dependency. Content/SEO is SSR; this only enhances. */
(function () {
  "use strict";
  var doc = document, win = window;
  var reduced = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  doc.documentElement.classList.add("js-3d");

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    if (reduced || !("IntersectionObserver" in win)) return;
    var els = doc.querySelectorAll(
      "main .card, main details, main .ctaband, main .el-icon-box, main .el-image-box," +
      " main .el-price-card, main .el-testimonial, main form, main .empty");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < win.innerHeight * 0.92) return; /* already visible: no flash */
      el.classList.add("reveal3d"); io.observe(el);
    });
  }

  /* ---------- card tilt + glare (fine pointers only) ---------- */
  function initTilt() {
    if (reduced || !win.matchMedia || !win.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var sel = ".card, .el-icon-box, .el-image-box, .el-price-card";
    doc.querySelectorAll(sel).forEach(function (el) {
      var raf = 0;
      el.addEventListener("pointermove", function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          el.style.setProperty("--ry", ((px - 0.5) * 11).toFixed(2) + "deg");
          el.style.setProperty("--rx", ((0.5 - py) * 9).toFixed(2) + "deg");
          el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
          el.style.setProperty("--glare", "1");
        });
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--glare", "0");
      });
    });
  }

  /* ---------- hero canvas 3D scene ---------- */
  function initHero() {
    var hero = doc.querySelector(".hero");
    if (!hero || reduced || saveData) return;
    /* floating glass orbs (CSS animated) */
    [[86, "6%", "18%", ""], [46, "88%", "62%", " gold"], [30, "76%", "16%", ""]].forEach(function (o) {
      var d = doc.createElement("span");
      d.className = "hero-orb" + o[3]; d.setAttribute("aria-hidden", "true");
      d.style.width = d.style.height = o[0] + "px";
      d.style.left = o[1]; d.style.top = o[2];
      hero.appendChild(d);
    });
    var canvas = doc.createElement("canvas");
    canvas.className = "hero3d-canvas"; canvas.setAttribute("aria-hidden", "true");
    hero.insertBefore(canvas, hero.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) { canvas.remove(); return; }

    var mobile = win.innerWidth < 760;
    var N = mobile ? 90 : 190;              /* sphere points */
    var P = mobile ? 36 : 80;               /* drifting particles */
    var pts = [], dust = [], i, t;
    for (i = 0; i < N; i++) {               /* fibonacci sphere */
      t = i / N; var phi = Math.acos(1 - 2 * t), th = Math.PI * (1 + Math.sqrt(5)) * i;
      pts.push({ x: Math.sin(phi) * Math.cos(th), y: Math.cos(phi), z: Math.sin(phi) * Math.sin(th) });
    }
    for (i = 0; i < P; i++) dust.push({
      x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() * 2 - 1,
      s: 0.6 + Math.random() * 1.9, gold: Math.random() < 0.3, v: 0.0006 + Math.random() * 0.0016
    });
    var W = 0, H = 0, dpr = 1, running = false, visible = true, raf = 0;
    var mx = 0, my = 0, tx = 0, ty = 0, scrollP = 0, t0 = performance.now();

    function resize() {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(win.devicePixelRatio || 1, r.width > 2200 ? 1.5 : 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function project(x, y, z, cx, cy, scale) {
      var f = 3.2 / (3.2 + z);             /* perspective divide */
      return [cx + x * scale * f, cy + y * scale * f, f];
    }
    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      var time = (now - t0) / 1000;
      mx += (tx - mx) * 0.045; my += (ty - my) * 0.045;
      ctx.clearRect(0, 0, W, H);
      var cx = W * (W < 760 ? 0.5 : 0.74) + mx * 26;
      var cy = H * 0.46 + my * 18 - scrollP * 40;
      var R = Math.min(W, H * 1.55) * (W < 760 ? 0.34 : 0.30);
      var ay = time * 0.22 + mx * 0.7, ax = 0.42 + my * 0.45 + Math.sin(time * 0.3) * 0.06;
      var cyA = Math.cos(ay), syA = Math.sin(ay), cxA = Math.cos(ax), sxA = Math.sin(ax);
      function rot(p) {
        var x = p.x * cyA + p.z * syA, z = -p.x * syA + p.z * cyA, y = p.y;
        return [x, y * cxA - z * sxA, y * sxA + z * cxA];
      }
      /* orbit rings */
      [[1.28, "rgba(232,163,23,", 0.5], [1.52, "rgba(120,180,255,", -0.34]].forEach(function (ring) {
        ctx.beginPath();
        for (var k = 0; k <= 72; k++) {
          var a = (k / 72) * Math.PI * 2 + time * ring[2];
          var rp = rot({ x: Math.cos(a) * ring[0], y: Math.sin(a) * ring[0] * 0.36, z: Math.sin(a) * ring[0] * 0.9 });
          var q = project(rp[0], rp[1], rp[2], cx, cy, R);
          if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        }
        ctx.strokeStyle = ring[1] + "0.34)"; ctx.lineWidth = 1.4; ctx.stroke();
      });
      /* sphere points + links to centre glow */
      var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
      glow.addColorStop(0, "rgba(87,167,245,0.20)"); glow.addColorStop(1, "rgba(87,167,245,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, 7); ctx.fill();
      for (i = 0; i < pts.length; i++) {
        var rp2 = rot(pts[i]), q2 = project(rp2[0], rp2[1], rp2[2], cx, cy, R);
        var depth = (rp2[2] + 1) / 2;
        ctx.beginPath();
        ctx.arc(q2[0], q2[1], (0.8 + depth * 2.1) * q2[2], 0, 7);
        ctx.fillStyle = i % 9 === 0
          ? "rgba(255,205,90," + (0.35 + depth * 0.6).toFixed(3) + ")"
          : "rgba(165,212,255," + (0.22 + depth * 0.62).toFixed(3) + ")";
        ctx.fill();
      }
      /* drifting dust across the whole hero */
      for (i = 0; i < dust.length; i++) {
        var d = dust[i];
        d.y -= d.v; if (d.y < -1.05) d.y = 1.05;
        var q3 = project(d.x * 1.9 + mx * 0.12 * d.z, d.y, d.z, W / 2, H / 2 - scrollP * 26, Math.min(W, 1500) * 0.42);
        ctx.beginPath(); ctx.arc(q3[0], q3[1], d.s * q3[2], 0, 7);
        ctx.fillStyle = d.gold ? "rgba(255,205,90,0.55)" : "rgba(190,224,255,0.5)";
        ctx.fill();
      }
    }
    function start() { if (!running && visible && !doc.hidden) { running = true; raf = requestAnimationFrame(frame); } }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); }
    resize(); start();
    var rzT = 0;
    win.addEventListener("resize", function () {
      clearTimeout(rzT); rzT = setTimeout(function () { resize(); }, 160);
    }, { passive: true });
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; });
    var sRaf = 0;
    win.addEventListener("scroll", function () {
      if (sRaf) return;
      sRaf = requestAnimationFrame(function () {
        sRaf = 0;
        var r = hero.getBoundingClientRect();
        scrollP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
        hero.style.setProperty("--hero-par", (scrollP * 34).toFixed(1) + "px");
      });
    }, { passive: true });
    if ("IntersectionObserver" in win) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.02 }).observe(hero);
    }
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stop(); else start(); });
  }

  function boot() { initReveal(); initTilt(); initHero(); }
  if ("requestIdleCallback" in win) win.requestIdleCallback(boot, { timeout: 1200 });
  else if (doc.readyState === "complete") setTimeout(boot, 60);
  else win.addEventListener("load", function () { setTimeout(boot, 60); });
})();
