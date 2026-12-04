/* ===== Carte d'Afrique en 3D (canvas, chargée après le texte) ===== */
(function () {
  var CYAN = "#19d3f3", BLUE = "#3d7bff", ORANGE = "#ff8a1f", GOLD = "#e0b44a";
  var H0 = 3.4;              /* épaisseur du bloc */
  var KX = 0.96;             /* longitude en unités */
  var HUB = { name: "Cotonou", lon: 2.42, lat: 6.37 };
  var CITIES = [
    ["Dakar", -17.47, 14.69, 1], ["Abidjan", -4.02, 5.35, 1], ["Bamako", -8.0, 12.64, 0], ["Casablanca", -7.59, 33.57, 1],
    ["Tunis", 10.18, 36.8, 0], ["Le Caire", 31.24, 30.04, 1], ["Khartoum", 32.5, 15.5, 0], ["Addis-Abeba", 38.75, 9.03, 1],
    ["Nairobi", 36.82, -1.29, 1], ["Douala", 9.7, 4.05, 0], ["Kinshasa", 15.31, -4.32, 1], ["Luanda", 13.23, -8.84, 1],
    ["Johannesburg", 28.05, -26.2, 1], ["Le Cap", 18.42, -33.92, 1], ["Antananarivo", 47.5, -18.9, 0]
  ];

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function wx(lon) { return (lon - 20) * KX; }
  function wz(lat) { return lat - 2; }

  function start() {
    var host = document.getElementById("hero3d");
    if (!host || typeof AF === "undefined") return;
    var cv = document.createElement("canvas"), ctx = cv.getContext("2d");
    if (!ctx) return;
    cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:block;z-index:0";
    host.insertBefore(cv, host.firstChild);

    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var nv = navigator;
    var weak = (nv.deviceMemory && nv.deviceMemory <= 2) || (nv.hardwareConcurrency && nv.hardwareConcurrency <= 2) || (nv.connection && nv.connection.saveData);
    var still = !!(reduce || weak);

    /* ----- données : pays, côtes, points, villes ----- */
    var countries = AF.c.map(function (rings, ci) {
      var rs = rings.map(function (r) {
        var a = new Float32Array(r.length);
        for (var i = 0; i < r.length; i += 2) { a[i] = wx(r[i] / 20); a[i + 1] = wz(r[i + 1] / 20); }
        return a;
      });
      var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      rs.forEach(function (a) { for (var i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); z0 = Math.min(z0, a[i + 1]); z1 = Math.max(z1, a[i + 1]); } });
      return { rings: rs, b: [x0, x1, z0, z1], shade: ci % 4 };
    });
    var coast = AF.k.map(function (r) {
      var a = new Float32Array(r.length);
      for (var i = 0; i < r.length; i += 2) { a[i] = wx(r[i] / 20); a[i + 1] = wz(r[i + 1] / 20); }
      return a;
    });
    function inside(px, pz, a) {
      var c = false, n = a.length;
      for (var i = 0, j = n - 2; i < n; j = i, i += 2) {
        if (((a[i + 1] > pz) !== (a[j + 1] > pz)) && (px < (a[j] - a[i]) * (pz - a[i + 1]) / (a[j + 1] - a[i + 1]) + a[i])) c = !c;
      }
      return c;
    }
    var hubX = wx(HUB.lon), hubZ = wz(HUB.lat);
    var dots = [], rd = rng(4), gx, gz, k;
    for (gx = -38; gx <= 38; gx += 1.5) {
      for (gz = -40; gz <= 38; gz += 1.5) {
        var ok = false;
        for (k = 0; k < countries.length && !ok; k++) {
          var cb = countries[k].b;
          if (gx < cb[0] || gx > cb[1] || gz < cb[2] || gz > cb[3]) continue;
          for (var q = 0; q < countries[k].rings.length; q++) if (inside(gx, gz, countries[k].rings[q])) { ok = true; break; }
        }
        if (ok) dots.push({ x: gx, z: gz, ph: rd() * 6.28, d: Math.hypot(gx - hubX, gz - hubZ) });
      }
    }
    var cities = CITIES.map(function (c) { return { n: c[0], x: wx(c[1]), z: wz(c[2]), lab: c[3], ph: rd() }; });
    var specks = [];
    for (k = 0; k < 70; k++) specks.push({ x: (rd() - 0.5) * 100, z: (rd() - 0.5) * 100, y: rd() * 30, v: 0.8 + rd() * 1.6, c: rd() < 0.75 ? "190,230,255" : "255,200,110" });

    /* ----- dimensions et caméra ----- */
    var W = 0, H = 0, dpr = 1, bg, cx = 0, cy = 0, f = 1, D = 150, desk = true, built = false;
    var yaw = 0.3, pitch = 0.92, cT = 1, sT = 0, cP = 1, sP = 0, px = 0, py = 0, tx = 0, ty = 0;

    function proj(x, y, z) {
      var x1 = x * cT - z * sT, z1 = x * sT + z * cT;
      var up = z1 * sP + y * cP, d = D + z1 * cP - y * sP, s = f / d;
      return [cx + x1 * s, cy - up * s, d];
    }
    function setCam(t) {
      yaw = (still ? 0.32 : Math.sin(t * 0.2) * 0.55) + px;
      var pt = pitch + py + (still ? 0 : Math.sin(t * 0.13) * 0.03);
      cT = Math.cos(yaw); sT = Math.sin(yaw); cP = Math.cos(pt); sP = Math.sin(pt);
    }

    function paintBg() {
      bg = document.createElement("canvas"); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
      var x = bg.getContext("2d"); x.scale(dpr, dpr);
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#02051a"); g.addColorStop(0.55, "#06143f"); g.addColorStop(1, "#02061c");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      var r = rng(9), i;
      for (i = 0; i < 140; i++) { x.fillStyle = "rgba(190,220,255," + (0.15 + r() * 0.55) + ")"; x.fillRect(r() * W, r() * H, r() < 0.12 ? 1.6 : 1, 1.2); }
      g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.5);
      g.addColorStop(0, "rgba(40,120,255,.35)"); g.addColorStop(0.6, "rgba(40,120,255,.08)"); g.addColorStop(1, "rgba(40,120,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }

    function build() {
      W = Math.max(280, Math.round(host.clientWidth)); H = Math.max(300, Math.round(host.clientHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      desk = window.matchMedia ? matchMedia('(min-width: 900px)').matches : W >= 900;
      var sc = (desk ? H * 0.43 : Math.min(W * 0.41, H * 0.27)) / 36;
      f = sc * D;
      cx = desk ? W * 0.71 : W * 0.5; cy = desk ? H * 0.52 : H * 0.72;
      paintBg(); built = true;
    }

    function circle(x, z, r, y, n) {
      var a = [], i;
      for (i = 0; i <= n; i++) { var t = i / n * 6.2832; a.push(proj(x + Math.cos(t) * r, y, z + Math.sin(t) * r)); }
      return a;
    }
    function glow(c, x, y, r, col) {
      c.globalAlpha = 0.25; c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 2.6, 0, 6.2832); c.fill();
      c.globalAlpha = 1; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
    }
    function strokePts(c, a) { c.beginPath(); c.moveTo(a[0][0], a[0][1]); for (var i = 1; i < a.length; i++) c.lineTo(a[i][0], a[i][1]); c.stroke(); }

    /* ----- une image ----- */
    function frame(t) {
      var c = ctx, i, j, a, p;
      setCam(t);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      c.drawImage(bg, 0, 0, W, H);

      /* sol quadrillé */
      var yFloor = -3;
      c.lineWidth = 1;
      for (i = -80; i <= 80; i += 10) {
        for (j = -80; j < 80; j += 20) {
          var p1 = proj(i, yFloor, j), p2 = proj(i, yFloor, j + 20), p3 = proj(j, yFloor, i), p4 = proj(j + 20, yFloor, i);
          var al = Math.max(0, 0.2 - Math.hypot(i, j + 10) / 80 * 0.17);
          c.strokeStyle = "rgba(60,150,255," + al + ")";
          c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.moveTo(p3[0], p3[1]); c.lineTo(p4[0], p4[1]); c.stroke();
        }
      }
      /* anneaux en orbite */
      c.setLineDash([7, 11]);
      [58, 67].forEach(function (R, ri) {
        c.lineDashOffset = -t * (ri ? -22 : 22);
        c.strokeStyle = ri ? "rgba(224,180,74,.4)" : "rgba(25,211,243,.4)"; c.lineWidth = 1.2;
        strokePts(c, circle(0, 0, R, 0.5, 120));
      });
      c.setLineDash([]);
      var sat = [[58, 0.35, CYAN], [67, -0.28, GOLD], [58, 0.35 + 3.14, BLUE]];
      sat.forEach(function (s) {
        var ang = (still ? 1 : t) * s[1] + (s[2] === BLUE ? 3.14 : 0), q = proj(Math.cos(ang) * s[0], 0.5, Math.sin(ang) * s[0]);
        glow(c, q[0], q[1], 3, s[2]);
      });

      /* halo sous le bloc */
      var oc = proj(0, -2, 0);
      var g = c.createRadialGradient(oc[0], oc[1], 0, oc[0], oc[1], f / D * 48);
      g.addColorStop(0, "rgba(30,110,255,.30)"); g.addColorStop(1, "rgba(30,110,255,0)");
      c.save(); c.translate(oc[0], oc[1]); c.scale(1, Math.max(0.25, sP * 0.8 + 0.1)); c.translate(-oc[0], -oc[1]);
      c.fillStyle = g; c.fillRect(oc[0] - 400, oc[1] - 400, 800, 800); c.restore();

      /* parois de la côte (tri du plus loin au plus proche) */
      var walls = [];
      coast.forEach(function (run) {
        var n = run.length / 2, top = new Array(n), bot = new Array(n);
        for (i = 0; i < n; i++) { top[i] = proj(run[2 * i], H0, run[2 * i + 1]); bot[i] = proj(run[2 * i], 0, run[2 * i + 1]); }
        for (i = 0; i < n - 1; i++) {
          var dx = run[2 * i + 2] - run[2 * i], dz = run[2 * i + 3] - run[2 * i + 1], len = Math.hypot(dx, dz) || 1;
          var nx = dz / len, nz = -dx / len;
          if ((nx * sT + nz * cT) >= 0) continue;
          walls.push({ d: (bot[i][2] + bot[i + 1][2]) / 2, a: bot[i], b: bot[i + 1], c: top[i + 1], e: top[i], l: clampL(0.5 - nx * 0.45 - nz * 0.55) });
        }
      });
      walls.sort(function (u, v) { return v.d - u.d; });
      walls.forEach(function (w) {
        c.beginPath(); c.moveTo(w.a[0], w.a[1]); c.lineTo(w.b[0], w.b[1]); c.lineTo(w.c[0], w.c[1]); c.lineTo(w.e[0], w.e[1]); c.closePath();
        c.fillStyle = "rgb(" + Math.round(6 + 20 * w.l) + "," + Math.round(24 + 60 * w.l) + "," + Math.round(70 + 120 * w.l) + ")"; c.fill();
        c.strokeStyle = "rgba(25,120,255,.35)"; c.lineWidth = 0.6; c.stroke();
      });
      function clampL(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

      /* faces supérieures */
      var fills = ["#0f3b9a", "#124aa8", "#0d3488", "#1457b8"];
      countries.forEach(function (ct) {
        ct.rings.forEach(function (r) {
          c.beginPath();
          for (i = 0; i < r.length; i += 2) { p = proj(r[i], H0, r[i + 1]); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
          c.closePath(); c.fillStyle = fills[ct.shade]; c.fill();
          c.strokeStyle = "rgba(120,215,255,.55)"; c.lineWidth = 0.8; c.stroke();
        });
      });
      c.lineJoin = "round";
      [[5, "rgba(25,211,243,.22)"], [1.7, "#9ff0ff"]].forEach(function (s) {
        c.lineWidth = s[0]; c.strokeStyle = s[1];
        coast.forEach(function (run) {
          c.beginPath();
          for (i = 0; i < run.length; i += 2) { p = proj(run[i], H0, run[i + 1]); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
          c.stroke();
        });
      });

      /* points lumineux + onde depuis Cotonou */
      c.globalCompositeOperation = "lighter";
      var wave = still ? -99 : (t * 14) % 100;
      dots.forEach(function (d) {
        var tw = 0.36 + 0.26 * Math.sin((still ? 0 : t) * 1.6 + d.ph), dw = Math.abs(d.d - wave), hit = dw < 6 ? (1 - dw / 6) : 0;
        var q = proj(d.x, H0 + 0.05, d.z), s = 1.3 + hit * 2;
        c.fillStyle = hit > 0 ? "rgba(255,220,140," + Math.min(1, tw + hit) + ")" : "rgba(130,220,255," + tw + ")";
        c.fillRect(q[0] - s / 2, q[1] - s / 2, s, s);
      });
      c.globalCompositeOperation = "source-over";

      /* villes : anneaux, faisceaux, arcs */
      var hubTop = [hubX, H0 + 0.2, hubZ];
      cities.forEach(function (ct) {
        var base = proj(ct.x, H0, ct.z), tip = proj(ct.x, H0 + 5, ct.z);
        c.strokeStyle = "rgba(25,211,243,.8)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(base[0], base[1]); c.lineTo(tip[0], tip[1]); c.stroke();
        glow(c, tip[0], tip[1], 2.4, CYAN);
        var pr = still ? 0.5 : (t * 0.5 + ct.ph) % 1;
        c.strokeStyle = "rgba(25,211,243," + (0.6 * (1 - pr)) + ")"; c.lineWidth = 1.2; strokePts(c, circle(ct.x, ct.z, 0.8 + pr * 3.2, H0 + 0.06, 18));
      });
      cities.forEach(function (ct) {
        var dist = Math.hypot(ct.x - hubX, ct.z - hubZ), pts = [], n = 28, u;
        var cy2 = H0 + 3 + dist * 0.38;
        for (i = 0; i <= n; i++) {
          u = i / n; var m = 1 - u;
          pts.push(proj(m * m * hubTop[0] + 2 * m * u * (hubTop[0] + ct.x) / 2 + u * u * ct.x, m * m * hubTop[1] + 2 * m * u * cy2 + u * u * (H0 + 0.2), m * m * hubTop[2] + 2 * m * u * (hubTop[2] + ct.z) / 2 + u * u * ct.z));
        }
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = "rgba(60,190,255,.55)"; c.lineWidth = 1.3; strokePts(c, pts);
        u = still ? 0.55 : (t * 0.22 + ct.ph) % 1; var idx = Math.min(n, Math.floor(u * n)), q = pts[idx];
        glow(c, q[0], q[1], 2.6, CYAN);
        c.globalCompositeOperation = "source-over";
      });

      /* Cotonou : le cœur */
      var hb = proj(hubX, H0, hubZ), ht = proj(hubX, H0 + 14, hubZ);
      for (i = 0; i < 3; i++) {
        var ur = still ? (i / 3 + 0.2) : ((t / 2.6) + i / 3) % 1;
        c.strokeStyle = "rgba(224,180,74," + (0.8 * (1 - ur)) + ")"; c.lineWidth = 1.8; strokePts(c, circle(hubX, hubZ, 1 + ur * 9, H0 + 0.08, 40));
      }
      g = c.createLinearGradient(hb[0], hb[1], ht[0], ht[1]); g.addColorStop(0, "rgba(255,220,140,.95)"); g.addColorStop(1, "rgba(255,220,140,.15)");
      c.strokeStyle = g; c.lineWidth = 3; c.beginPath(); c.moveTo(hb[0], hb[1]); c.lineTo(ht[0], ht[1]); c.stroke();
      glow(c, ht[0], ht[1], 5, GOLD);

      /* particules */
      c.globalCompositeOperation = "lighter";
      specks.forEach(function (s) {
        var yy = still ? s.y : (s.y + t * s.v) % 32, q = proj(s.x, yy, s.z), al = 0.55 * Math.sin(yy / 32 * 3.1416);
        c.fillStyle = "rgba(" + s.c + "," + al + ")"; c.fillRect(q[0], q[1], 1.8, 1.8);
      });
      c.globalCompositeOperation = "source-over";

      /* noms des villes */
      c.textAlign = "center"; c.textBaseline = "bottom";
      var fs = desk ? 12 : 11;
      c.font = "600 " + fs + "px system-ui,'Segoe UI',Roboto,Arial,sans-serif";
      if (desk) {
        cities.forEach(function (ct) {
          if (!ct.lab) return;
          var q = proj(ct.x, H0 + 5, ct.z);
          c.fillStyle = "rgba(2,8,30,.8)"; c.fillText(ct.n, q[0] + 1, q[1] - 5 + 1);
          c.fillStyle = "#cfe8ff"; c.fillText(ct.n, q[0], q[1] - 5);
        });
      }
      c.font = "800 " + (fs + 3) + "px system-ui,'Segoe UI',Roboto,Arial,sans-serif";
      c.fillStyle = "rgba(2,8,30,.85)"; c.fillText(HUB.name, ht[0] + 1, ht[1] - 9 + 1);
      c.fillStyle = "#ffe29a"; c.fillText(HUB.name, ht[0], ht[1] - 9);
    }

    /* ----- boucle, pause hors écran, pointeur ----- */
    var running = false, last = 0, prev = 0, elapsed = 0, visible = true, raf = 0;
    function loop(ts) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (ts - last < 33) return;
      last = ts;
      if (prev) elapsed += Math.min((ts - prev) / 1000, 0.1);
      prev = ts;
      px += (tx - px) * 0.06; py += (ty - py) * 0.06;
      frame(elapsed);
    }
    function show() {
      if (!host.clientWidth) return;
      if (!built || Math.abs(host.clientWidth - W) > 1 || Math.abs(host.clientHeight - H) > 1) build();
      if (still) { frame(2.5); return; }
      if (!running && visible && !document.hidden) { running = true; prev = 0; raf = requestAnimationFrame(loop); }
    }
    function pause() { running = false; if (raf) cancelAnimationFrame(raf); }

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) show(); else pause(); }, { threshold: 0.05 }).observe(host);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); else show(); });
    host.addEventListener("pointermove", function (e) {
      var r = host.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 0.5; ty = ((e.clientY - r.top) / r.height - 0.5) * 0.12;
    });
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (host.clientWidth) { build(); if (still) frame(2.5); } }, 200); });
    show();
  }

  function go() { try { start(); } catch (e) {} }
  if (document.readyState === "complete") setTimeout(go, 0);
  else window.addEventListener("load", function () { setTimeout(go, 60); });
})();
