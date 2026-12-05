/* ===== Ville numérique en 3D (canvas, chargée après le texte) ===== */
(function () {
  var CYAN = "#19d3f3", BLUE = "#3d7bff", ORANGE = "#ff8a1f", GOLD = "#e0b44a";
  var N = 4, S = 22, ROAD = 6, BL = S - ROAD, HALF = (N + 1) * S;

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }

  function start() {
    var host = document.getElementById("city3d");
    if (!host) return;
    var cv = document.createElement("canvas"), ctx = cv.getContext("2d");
    if (!ctx) return;
    cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:block";
    host.insertBefore(cv, host.firstChild);

    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var nv = navigator;
    var weak = (nv.deviceMemory && nv.deviceMemory <= 2) || (nv.hardwareConcurrency && nv.hardwareConcurrency <= 2) || (nv.connection && nv.connection.saveData);
    var still = !!(reduce || weak);

    var W = 0, H = 0, dpr = 1, bg, cx = 0, cy = 0, f = 1, D = 300, desk = true, built = false;
    var yaw = 0.5, pitch = 0.64, cT = 1, sT = 0, cP = 1, sP = 0;

    function proj(x, y, z) {
      var x1 = x * cT - z * sT, z1 = x * sT + z * cT;
      var up = z1 * sP + y * cP, d = D + z1 * cP - y * sP, s = f / d;
      return [cx + x1 * s, cy - up * s, d, s];
    }
    function setCam(t) {
      yaw = still ? 0.5 : Math.sin(t * 0.18) * 0.6 + 0.15;
      cT = Math.cos(yaw); sT = Math.sin(yaw); cP = Math.cos(pitch); sP = Math.sin(pitch);
    }

    /* ----- textures de fenêtres ----- */
    var tiles = [], pats = [];
    function makeTiles() {
      var pal = [["#ffd27a", "#ffb347", "#fff1c4"], ["#7fe0ff", "#19d3f3", "#d8f6ff"], ["#ffd27a", "#7fe0ff", "#ffffff"], ["#ffcf70", "#ff9a3c", "#ffe6a8"]];
      var dens = [0.5, 0.5, 0.45, 0.28], r = rng(77);
      for (var k = 0; k < 4; k++) {
        var t = document.createElement("canvas"); t.width = 64; t.height = 64;
        var x = t.getContext("2d");
        for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) {
          if (r() < dens[k]) { x.fillStyle = pal[k][Math.floor(r() * 3)]; x.globalAlpha = 0.6 + r() * 0.4; x.fillRect(i * 8 + 1, j * 8 + 1, 5, 5); }
        }
        tiles.push(t); pats.push(ctx.createPattern(t, "repeat"));
      }
    }

    /* ----- immeubles ----- */
    var blds = [], offR = rng(5);
    function addB(x, z, w, d, h, kind, neon) { blds.push({ x: x, z: z, w: w, d: d, h: h, kind: kind, neon: neon, ou: offR() * 9.6, ov: offR() * 12.8 }); }
    function makeCity() {
      var r = rng(31), i, j, kinds = [ORANGE, CYAN, BLUE];
      blds = [];
      for (i = -N; i <= N; i++) for (j = -N; j <= N; j++) {
        var x = i * S, z = j * S, dist = Math.hypot(i, j);
        if (i === 0 && j === 0) {
          addB(x, z, 15, 15, 20, 1, CYAN); addB(x, z, 10.5, 10.5, 36, 1, CYAN); addB(x, z, 6.5, 6.5, 52, 0, GOLD);
          continue;
        }
        var hmax = 46 * Math.exp(-dist * 0.33) + 10, mode = r();
        var neon = kinds[Math.floor(r() * 3)], kind = Math.floor(r() * 4);
        if (mode < 0.45) {
          addB(x, z, BL * (0.7 + r() * 0.22), BL * (0.7 + r() * 0.22), hmax * (0.55 + r() * 0.7), kind, neon);
        } else if (mode < 0.8) {
          var q = BL * 0.23;
          [[-q, -q], [q, -q], [-q, q], [q, q]].forEach(function (o) {
            addB(x + o[0], z + o[1], BL * 0.42, BL * 0.42, hmax * (0.35 + r() * 0.8), Math.floor(r() * 4), kinds[Math.floor(r() * 3)]);
          });
        } else {
          addB(x - BL * 0.24, z, BL * 0.45, BL * 0.9, hmax * (0.5 + r() * 0.6), kind, neon);
          addB(x + BL * 0.26, z, BL * 0.4, BL * 0.9, hmax * (0.4 + r() * 0.7), Math.floor(r() * 4), kinds[Math.floor(r() * 3)]);
        }
      }
    }
    var cars = [];
    function makeCars() {
      var r = rng(8); cars = [];
      for (var i = 0; i < 46; i++) {
        var k = Math.floor(r() * (2 * N + 2)) - N - 1;
        cars.push({ ax: r() < 0.5 ? 0 : 1, c: (k + 0.5) * S, lane: (r() < 0.5 ? -1 : 1) * 1.3, p: (r() - 0.5) * 2 * HALF, v: 14 + r() * 18, hot: r() < 0.35 });
      }
    }

    /* ----- personnages et icônes ----- */
    var AV = [
      ["#8d5a3a", "short", "#2b6bff", CYAN], ["#6b4423", "afro", GOLD, ORANGE], ["#a06a45", "wrap", "#19a9d3", CYAN],
      ["#5a3a22", "cap", ORANGE, ORANGE], ["#8d5a3a", "afro", "#2b6bff", BLUE], ["#a06a45", "short", "#d4a63a", GOLD],
      ["#6b4423", "wrap", ORANGE, ORANGE], ["#8d5a3a", "short", CYAN, CYAN], ["#5a3a22", "afro", "#2b6bff", BLUE]
    ];
    var GL = ["chat", "play", "cam", "note", "heart", "share", "chat", "play"];

    function glyph(c, g, cx, cy, s) {
      c.strokeStyle = "#e8f6ff"; c.fillStyle = "#e8f6ff"; c.lineWidth = Math.max(1.2, s * 0.12); c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath();
      if (g === "chat") {
        rr(c, cx - s * 0.55, cy - s * 0.45, s * 1.1, s * 0.8, s * 0.2); c.stroke();
        c.beginPath(); c.moveTo(cx - s * 0.2, cy + s * 0.35); c.lineTo(cx - s * 0.35, cy + s * 0.6); c.lineTo(cx, cy + s * 0.35); c.stroke();
        for (var i = -1; i <= 1; i++) { c.beginPath(); c.arc(cx + i * s * 0.28, cy - s * 0.05, s * 0.07, 0, 6.2832); c.fill(); }
      } else if (g === "play") {
        c.moveTo(cx - s * 0.3, cy - s * 0.45); c.lineTo(cx + s * 0.5, cy); c.lineTo(cx - s * 0.3, cy + s * 0.45); c.closePath(); c.fill();
      } else if (g === "cam") {
        rr(c, cx - s * 0.55, cy - s * 0.3, s * 1.1, s * 0.8, s * 0.15); c.stroke();
        c.beginPath(); c.arc(cx, cy + s * 0.1, s * 0.25, 0, 6.2832); c.stroke();
        c.beginPath(); c.moveTo(cx - s * 0.2, cy - s * 0.3); c.lineTo(cx - s * 0.1, cy - s * 0.5); c.lineTo(cx + s * 0.1, cy - s * 0.5); c.lineTo(cx + s * 0.2, cy - s * 0.3); c.stroke();
      } else if (g === "note") {
        c.beginPath(); c.arc(cx - s * 0.22, cy + s * 0.35, s * 0.2, 0, 6.2832); c.fill();
        c.beginPath(); c.moveTo(cx - s * 0.02, cy + s * 0.3); c.lineTo(cx - s * 0.02, cy - s * 0.5); c.lineTo(cx + s * 0.4, cy - s * 0.3); c.stroke();
      } else if (g === "heart") {
        c.moveTo(cx, cy + s * 0.5); c.bezierCurveTo(cx - s * 0.8, cy - s * 0.1, cx - s * 0.4, cy - s * 0.7, cx, cy - s * 0.2);
        c.bezierCurveTo(cx + s * 0.4, cy - s * 0.7, cx + s * 0.8, cy - s * 0.1, cx, cy + s * 0.5); c.fill();
      } else {
        var p = [[cx + s * 0.4, cy - s * 0.35], [cx - s * 0.4, cy], [cx + s * 0.4, cy + s * 0.35]];
        c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(p[2][0], p[2][1]); c.stroke();
        p.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], s * 0.14, 0, 6.2832); c.fill(); });
      }
    }
    function icon(c, x, y, r, g) {
      var s = r * 2;
      rr(c, x - r, y - r, s, s, s * 0.28); c.fillStyle = "rgba(8,24,80,.8)"; c.fill();
      c.strokeStyle = CYAN; c.lineWidth = 1.5; c.stroke();
      glyph(c, g, x, y, r * 0.9);
    }
    function avatar(c, cx, cy, r, a) {
      var g = c.createRadialGradient(cx, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, "rgba(90,170,255,.6)"); g.addColorStop(1, "rgba(10,30,90,.92)");
      c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.fillStyle = g; c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, r - 1, 0, 6.2832); c.clip();
      c.fillStyle = a[2]; c.beginPath(); c.ellipse(cx, cy + r * 0.95, r * 0.8, r * 0.52, 0, 0, 6.2832); c.fill();
      c.fillStyle = a[0]; c.fillRect(cx - r * 0.11, cy + r * 0.2, r * 0.22, r * 0.32);
      if (a[1] === "afro") { c.fillStyle = "#140d0a"; c.beginPath(); c.arc(cx, cy - r * 0.14, r * 0.47, 0, 6.2832); c.fill(); }
      c.fillStyle = a[0]; c.beginPath(); c.ellipse(cx, cy - r * 0.05, r * 0.28, r * 0.34, 0, 0, 6.2832); c.fill();
      if (a[1] === "short") { c.fillStyle = "#140d0a"; c.beginPath(); c.ellipse(cx, cy - r * 0.2, r * 0.3, r * 0.2, 0, Math.PI, 2 * Math.PI); c.fill(); }
      if (a[1] === "wrap") {
        c.fillStyle = GOLD; c.beginPath(); c.ellipse(cx, cy - r * 0.3, r * 0.34, r * 0.24, 0, 0, 6.2832); c.fill();
        c.fillStyle = "#b8392e"; c.fillRect(cx - r * 0.32, cy - r * 0.3, r * 0.64, r * 0.08);
      }
      if (a[1] === "cap") {
        c.fillStyle = "#12296e"; c.beginPath(); c.ellipse(cx, cy - r * 0.2, r * 0.3, r * 0.22, 0, Math.PI, 2 * Math.PI); c.fill();
        c.fillRect(cx - r * 0.02, cy - r * 0.2, r * 0.42, r * 0.07);
      }
      if (r > 14) {
        c.fillStyle = "#140d0a"; c.beginPath(); c.arc(cx - r * 0.1, cy - r * 0.06, r * 0.035, 0, 6.2832); c.arc(cx + r * 0.1, cy - r * 0.06, r * 0.035, 0, 6.2832); c.fill();
        c.strokeStyle = "#140d0a"; c.lineWidth = Math.max(1, r * 0.03); c.beginPath(); c.arc(cx, cy + r * 0.02, r * 0.1, 0.2, Math.PI - 0.2); c.stroke();
      }
      c.restore();
      c.lineWidth = 2; c.strokeStyle = a[3];
      c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.stroke();
    }

    function paintBg() {
      bg = document.createElement("canvas"); bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
      var x = bg.getContext("2d"); x.scale(dpr, dpr);
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#02051a"); g.addColorStop(0.5, "#071a4a"); g.addColorStop(1, "#03081f");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      var r = rng(13), i;
      for (i = 0; i < 130; i++) { x.fillStyle = "rgba(190,220,255," + (0.15 + r() * 0.55) + ")"; x.fillRect(r() * W, r() * H * 0.55, r() < 0.12 ? 1.6 : 1, 1.2); }
      g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
      g.addColorStop(0, "rgba(50,130,255,.42)"); g.addColorStop(0.6, "rgba(50,130,255,.10)"); g.addColorStop(1, "rgba(50,130,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }

    function build() {
      W = Math.max(280, Math.round(host.clientWidth)); H = Math.max(320, Math.round(host.clientHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      desk = window.matchMedia ? matchMedia("(min-width: 900px)").matches : W >= 900;
      var sc = W * (desk ? 0.26 : 0.5) / 100;
      f = sc * D;
      cx = W * 0.5; cy = H * (desk ? 0.73 : 0.74);
      if (!tiles.length) { makeTiles(); makeCity(); makeCars(); }
      paintBg(); built = true;
    }

    /* une face verticale texturée (affine, avec contour réel) */
    function face(c, p0, p1, h, x0, z0, x1, z1, b, l) {
      var a = proj(x0, 0, z0), bb = proj(x1, 0, z1), t1 = proj(x1, h, z1), t0 = proj(x0, h, z0);
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(bb[0], bb[1]); c.lineTo(t1[0], t1[1]); c.lineTo(t0[0], t0[1]); c.closePath();
      var sh = 0.55 + 0.45 * l;
      c.fillStyle = "rgb(" + Math.round(7 + 14 * sh) + "," + Math.round(20 + 44 * sh) + "," + Math.round(60 + 90 * sh) + ")"; c.fill();
      var len = Math.hypot(x1 - x0, z1 - z0), scl = Math.min(a[3], bb[3]);
      if (scl * 5 > 0.7) {
        c.save(); c.clip();
        var ux = (bb[0] - a[0]) / len, uy = (bb[1] - a[1]) / len, vx = (t0[0] - a[0]) / h, vy = (t0[1] - a[1]) / h;
        c.transform(ux, uy, vx, vy, a[0], a[1]);
        c.scale(1 / 6.667, 1 / 5);
        c.translate(-b.ou * 6.667, -b.ov * 5);
        c.fillStyle = pats[b.kind]; c.globalAlpha = 0.55 + 0.45 * l;
        c.fillRect(b.ou * 6.667, b.ov * 5, len * 6.667, h * 5);
        c.restore();
      }
      c.strokeStyle = b.neon; c.globalAlpha = 0.85; c.lineWidth = Math.max(0.7, scl * 0.12);
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(bb[0], bb[1]); c.lineTo(t1[0], t1[1]); c.lineTo(t0[0], t0[1]); c.closePath(); c.stroke();
      c.globalAlpha = 1;
    }

    function drawB(c, b) {
      var x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2, h = b.h;
      /* faces vers la caméra : (normale, coin 1, coin 2, éclairage) */
      var fs = [[1, 0, x1, z0, x1, z1, 0.9], [-1, 0, x0, z1, x0, z0, 0.35], [0, 1, x1, z1, x0, z1, 0.6], [0, -1, x0, z0, x1, z0, 0.15]];
      fs.forEach(function (F) {
        if ((F[0] * sT + F[1] * cT) < 0) face(c, null, null, h, F[2], F[3], F[4], F[5], b, F[6]);
      });
      var t = [proj(x0, h, z0), proj(x1, h, z0), proj(x1, h, z1), proj(x0, h, z1)];
      c.beginPath(); c.moveTo(t[0][0], t[0][1]); for (var i = 1; i < 4; i++) c.lineTo(t[i][0], t[i][1]); c.closePath();
      c.fillStyle = "#0e2a70"; c.fill();
      c.strokeStyle = b.neon; c.lineWidth = Math.max(0.8, t[0][3] * 0.16); c.globalAlpha = 0.95; c.stroke(); c.globalAlpha = 1;
    }

    /* ----- une image ----- */
    function frame(t) {
      var c = ctx, i, j, p, q;
      setCam(t);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      c.drawImage(bg, 0, 0, W, H);

      /* sol */
      var g0 = proj(-HALF, 0, -HALF), g1 = proj(HALF, 0, -HALF), g2 = proj(HALF, 0, HALF), g3 = proj(-HALF, 0, HALF);
      c.beginPath(); c.moveTo(g0[0], g0[1]); c.lineTo(g1[0], g1[1]); c.lineTo(g2[0], g2[1]); c.lineTo(g3[0], g3[1]); c.closePath();
      c.fillStyle = "#050b26"; c.fill();

      /* routes : bords orange lumineux */
      for (j = 0; j < 2; j++) {
        [[5, 0.12], [1.3, 0.75]].forEach(function (s) {
          c.lineWidth = s[0]; c.strokeStyle = "rgba(255,138,31," + s[1] + ")";
          c.beginPath();
          for (i = -N - 1; i <= N; i++) {
            [-1, 1].forEach(function (sd) {
              var e = (i + 0.5) * S + sd * ROAD / 2;
              var a = j ? proj(-HALF, 0, e) : proj(e, 0, -HALF), b = j ? proj(HALF, 0, e) : proj(e, 0, HALF);
              c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
            });
          }
          c.stroke();
        });
      }
      c.strokeStyle = "rgba(220,240,255,.5)"; c.lineWidth = 1;
      for (j = 0; j < 2; j++) for (i = -1; i <= 0; i++) {
        var ce = (i + 0.5) * S;
        c.beginPath();
        for (var d = -HALF; d < HALF; d += 7) {
          var a2 = j ? proj(d, 0, ce) : proj(ce, 0, d), b2 = j ? proj(d + 3, 0, ce) : proj(ce, 0, d + 3);
          c.moveTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]);
        }
        c.stroke();
      }

      /* voitures : traînées de lumière */
      c.globalCompositeOperation = "lighter"; c.lineCap = "round";
      cars.forEach(function (car) {
        var pp = still ? car.p : ((car.p + t * car.v + HALF) % (2 * HALF)) - HALF;
        var A = car.ax ? [pp, 0.5, car.c + car.lane] : [car.c + car.lane, 0.5, pp];
        var B = car.ax ? [pp - 6, 0.5, car.c + car.lane] : [car.c + car.lane, 0.5, pp - 6];
        var pa = proj(A[0], A[1], A[2]), pb = proj(B[0], B[1], B[2]);
        var col = car.hot ? "255,90,60" : "225,245,255";
        c.strokeStyle = "rgba(" + col + ",.35)"; c.lineWidth = Math.max(1, pa[3] * 1.1);
        c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke();
        c.fillStyle = "rgba(" + col + ",.95)"; c.beginPath(); c.arc(pa[0], pa[1], Math.max(1, pa[3] * 0.55), 0, 6.2832); c.fill();
      });
      c.globalCompositeOperation = "source-over";

      /* immeubles, du plus loin au plus proche */
      var order = blds.map(function (b) { var pr = proj(b.x, 0, b.z); return { b: b, d: pr[2] }; });
      order.sort(function (u, v) { return (v.d - u.d) || (u.b.h - v.b.h); });
      order.forEach(function (o) { drawB(c, o.b); });

      /* sommet de la tour centrale : faisceau et antenne */
      var tb = proj(0, 52, 0), tt = proj(0, 66, 0), hub = proj(0, 76, 0);
      c.strokeStyle = "rgba(255,220,140,.9)"; c.lineWidth = 2; c.beginPath(); c.moveTo(tb[0], tb[1]); c.lineTo(tt[0], tt[1]); c.stroke();
      for (i = 0; i < 3; i++) {
        var ur = still ? i / 3 + 0.2 : ((t / 2.8) + i / 3) % 1;
        c.strokeStyle = "rgba(25,211,243," + (0.7 * (1 - ur)) + ")"; c.lineWidth = 1.5;
        c.beginPath();
        for (j = 0; j <= 40; j++) { var an = j / 40 * 6.2832, e = proj(Math.cos(an) * (6 + ur * 26), 52.5, Math.sin(an) * (6 + ur * 26)); if (j) c.lineTo(e[0], e[1]); else c.moveTo(e[0], e[1]); }
        c.stroke();
      }

      /* avatars et icônes en orbite, avec liens */
      var items = [], k, ang;
      for (k = 0; k < AV.length; k++) {
        ang = k / AV.length * 6.2832 + 0.2 + (still ? 0 : t * 0.04);
        items.push({ t: "av", a: AV[k], x: Math.cos(ang) * 82, y: 82 + (k % 3) * 11, z: Math.sin(ang) * 82, r: 7 });
      }
      for (k = 0; k < GL.length; k++) {
        ang = (k + 0.5) / GL.length * 6.2832 + (still ? 0 : t * 0.1);
        items.push({ t: "ic", g: GL[k], x: Math.cos(ang) * 58, y: 96 + (k % 2) * 12, z: Math.sin(ang) * 58, r: 3.4 });
      }
      items.forEach(function (it) { it.p = proj(it.x, it.y, it.z); });
      /* faisceaux vers le sol, puis arcs */
      items.forEach(function (it, n) {
        if (it.t !== "av") return;
        var gp = proj(it.x, 6, it.z), gg = c.createLinearGradient(it.p[0], it.p[1], gp[0], gp[1]);
        gg.addColorStop(0, "rgba(25,211,243,.5)"); gg.addColorStop(1, "rgba(25,211,243,0)");
        c.strokeStyle = gg; c.lineWidth = Math.max(1, it.p[3] * 1.2); c.beginPath(); c.moveTo(it.p[0], it.p[1]); c.lineTo(gp[0], gp[1]); c.stroke();
      });
      c.globalCompositeOperation = "lighter";
      items.forEach(function (it, n) {
        var tgt, col = it.t === "av" ? it.a[3] : CYAN;
        if (it.t === "av") tgt = { x: 0, y: 76, z: 0 };
        else {
          var best = null, bd = 1e9;
          items.forEach(function (o) { if (o.t === "av") { var dd = Math.hypot(o.x - it.x, o.z - it.z) + Math.abs(o.y - it.y); if (dd < bd) { bd = dd; best = o; } } });
          tgt = best;
        }
        var pts = [], m = 24, u, ph = n * 0.137;
        for (i = 0; i <= m; i++) {
          u = i / m; var mm = 1 - u, cyy = (it.y + tgt.y) / 2 + 16;
          pts.push(proj(mm * mm * it.x + 2 * mm * u * (it.x + tgt.x) / 2 + u * u * tgt.x, mm * mm * it.y + 2 * mm * u * cyy + u * u * tgt.y, mm * mm * it.z + 2 * mm * u * (it.z + tgt.z) / 2 + u * u * tgt.z));
        }
        c.strokeStyle = col; c.globalAlpha = 0.4; c.lineWidth = 1.2; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.stroke(); c.globalAlpha = 1;
        u = still ? 0.5 : (t * 0.28 + ph) % 1; var id = Math.min(m, Math.floor(u * m)), pq = pts[id];
        c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(pq[0], pq[1], 2.4, 0, 6.2832); c.fill();
        c.globalAlpha = 0.25; c.fillStyle = col; c.beginPath(); c.arc(pq[0], pq[1], 6, 0, 6.2832); c.fill(); c.globalAlpha = 1;
      });
      c.globalCompositeOperation = "source-over";
      /* centre : point doré */
      c.globalAlpha = 0.3; c.fillStyle = GOLD; c.beginPath(); c.arc(hub[0], hub[1], 14, 0, 6.2832); c.fill(); c.globalAlpha = 1;
      c.fillStyle = "#fff"; c.beginPath(); c.arc(hub[0], hub[1], 5, 0, 6.2832); c.fill();

      items.sort(function (u, v) { return v.p[2] - u.p[2]; });
      items.forEach(function (it) {
        var rad = it.r * it.p[3];
        if (it.t === "av") avatar(c, it.p[0], it.p[1], rad, it.a); else icon(c, it.p[0], it.p[1], rad, it.g);
      });

      /* titre : grand, net, lisible */
      var tm = still ? 99 : t, a1 = clamp((tm - 0.4) / 0.9), a2 = clamp((tm - 1.5) / 1.0);
      var fs = Math.round(Math.min(H * 0.13, W * 0.1)), hx = W / 2, y1 = H * 0.13, y2 = y1 + fs * 1.0;
      var gb = c.createRadialGradient(hx, (y1 + y2) / 2, 0, hx, (y1 + y2) / 2, Math.min(W * 0.36, H * 0.5));
      gb.addColorStop(0, "rgba(2,6,28,.8)"); gb.addColorStop(1, "rgba(2,6,28,0)");
      c.fillStyle = gb; c.fillRect(0, 0, W, H);
      c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "900 " + fs + "px system-ui,'Segoe UI',Roboto,Arial,sans-serif";
      if ("letterSpacing" in c) c.letterSpacing = Math.round(fs * 0.1) + "px";
      c.lineJoin = "round"; c.lineWidth = Math.max(3, fs * 0.08); c.strokeStyle = "rgba(2,6,28,.95)";
      c.globalAlpha = a1; c.strokeText("AFRIKA", hx, y1); c.fillStyle = "#ffffff"; c.fillText("AFRIKA", hx, y1);
      c.globalAlpha = a2; c.strokeText("AKILI", hx, y2);
      var tg = c.createLinearGradient(hx - fs * 1.4, 0, hx + fs * 1.4, 0); tg.addColorStop(0, "#8ff0ff"); tg.addColorStop(1, "#5aa8ff");
      c.fillStyle = tg; c.fillText("AKILI", hx, y2);
      var tw = c.measureText("AKILI").width * a2;
      c.fillStyle = GOLD; c.fillRect(hx - tw / 2, y2 + fs * 0.62, tw, Math.max(3, fs * 0.05));
      c.globalAlpha = 1;
      if ("letterSpacing" in c) c.letterSpacing = "0px";
    }

    /* ----- boucle, pause hors écran ----- */
    var running = false, last = 0, prev = 0, elapsed = 0, visible = true, raf = 0, slow = 0;
    function loop(ts) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (ts - last < 40) return;
      last = ts;
      if (prev) elapsed += Math.min((ts - prev) / 1000, 0.1);
      prev = ts;
      var t1 = performance.now();
      frame(elapsed);
      if (performance.now() - t1 > 60) {
        if (++slow > 25) { still = true; pause(); frame(99); }
      } else if (slow > 0) slow--;
    }
    function show() {
      if (!host.clientWidth) return;
      if (!built || Math.abs(host.clientWidth - W) > 1 || Math.abs(host.clientHeight - H) > 1) build();
      if (still) { frame(99); return; }
      if (!running && visible && !document.hidden) { running = true; prev = 0; raf = requestAnimationFrame(loop); }
    }
    function pause() { running = false; if (raf) cancelAnimationFrame(raf); }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) show(); else pause(); }, { threshold: 0.05 }).observe(host);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); else show(); });
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (host.clientWidth) { build(); if (still) frame(99); } }, 200); });
    show();
  }

  function go() { try { start(); } catch (e) {} }
  if (document.readyState === "complete") setTimeout(go, 0);
  else window.addEventListener("load", function () { setTimeout(go, 60); });
})();
