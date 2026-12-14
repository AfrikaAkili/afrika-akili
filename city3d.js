/* ===== AFRIKA AKILI : ville 3D (Three.js) ===== */
(function () {
  var host = document.getElementById("city3d");
  if (!host) return;
  var LIB = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
  var nv = navigator, small = Math.min(window.innerWidth, window.innerHeight) < 700;
  var weak = (nv.deviceMemory && nv.deviceMemory <= 2) || (nv.hardwareConcurrency && nv.hardwareConcurrency <= 2);
  var saver = !!(nv.connection && nv.connection.saveData);
  var still = !!(weak || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches));

  var title = document.createElement("div");
  title.innerHTML = 'AFRIKA <span style="color:#8fe6ff">AKILI</span><i style="display:block;height:4px;width:38%;margin:6px auto 0;background:#e0b44a;border-radius:2px"></i>';
  title.style.cssText = "position:absolute;left:0;right:0;top:4%;z-index:2;text-align:center;pointer-events:none;color:#fff;font:900 clamp(28px,5.2vw,68px)/1.1 system-ui,'Segoe UI',Arial,sans-serif;letter-spacing:.1em;text-shadow:0 3px 14px rgba(3,8,34,.9),0 0 3px #03082a";
  host.style.background = "linear-gradient(180deg,#0a1446,#c9685f)";
  host.appendChild(title);
  if (saver) return;                       /* mode économie de données : titre seul */

  async function start() {
  var THREE = await import(LIB);
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  var PI = Math.PI, TAU = PI * 2;
  var seed = 7;
  function R() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function pick(a) { return a[Math.floor(R() * a.length)]; }

  var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!window.__preview });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5));
  renderer.shadowMap.enabled = !weak;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(36, 1.7, 0.5, 2000);

  /* ---------- textures dessinées ---------- */
  function tex(w, h, draw, rep) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  var mats = {};
  function mat(color, o) {
    var k = color + JSON.stringify(o || {});
    return mats[k] || (mats[k] = new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.75 }, o || {})));
  }
  var night = [];   /* matières qui s'allument le soir */
  function glow(m, k) { night.push({ m: m, k: k }); return m; }

  /* façades avec fenêtres : une texture jour + une texture lumière */
  function facade(wall, glass, frame, litRatio) {
    var lit = [];
    for (var i = 0; i < 64; i++) lit.push(R() < litRatio ? pick(["#ffd58a", "#ffe9b8", "#bfe8ff", "#ffbf66"]) : null);
    function paint(c, night) {
      c.fillStyle = night ? "#000" : wall; c.fillRect(0, 0, 512, 512);
      for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
        var l = lit[y * 8 + x];
        if (!night) { c.fillStyle = frame; c.fillRect(x * 64 + 9, y * 64 + 11, 46, 42); c.fillStyle = glass; c.fillRect(x * 64 + 12, y * 64 + 14, 40, 36); c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(x * 64 + 12, y * 64 + 14, 16, 36); c.fillStyle = frame; c.fillRect(x * 64 + 31, y * 64 + 14, 2, 36); }
        else if (l) { c.fillStyle = l; c.fillRect(x * 64 + 12, y * 64 + 14, 40, 36); }
      }
    }
    var m = new THREE.MeshStandardMaterial({ map: tex(512, 512, function (c) { paint(c, false); }, true), emissiveMap: tex(512, 512, function (c) { paint(c, true); }, true), emissive: 0xffffff, roughness: 0.55, metalness: 0.1 });
    return glow(m, 1.25);
  }
  var towers = [["#8fb3c9", "#2f6f9e", "#dfeaf2"], ["#2b4a6b", "#4aa3c7", "#9fc3d8"], ["#d9c8a8", "#335d7a", "#f3ead8"], ["#4b5563", "#7cb7d6", "#cbd5e1"], ["#1f6f78", "#8ed3d8", "#e6f7f7"]].map(function (p) { return facade(p[0], p[1], p[2], 0.55); });
  var homes = ["#f1c27d", "#e98f6f", "#f4e3b5", "#9ccbb0", "#a9c7e8", "#f2a65a", "#e8d5c4", "#d9777f"].map(function (w) { return facade(w, "#35546b", "#fff8ee", 0.4); });

  /* ---------- briques de géométrie ---------- */
  function mesh(g, m, x, y, z, parent) {
    var o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true;
    if (parent) parent.add(o);
    return o;
  }
  function box(p, w, h, d, m, x, y, z, floorH) {
    var g = new THREE.BoxGeometry(w, h, d);
    if (floorH) {
      var uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (var f = 0; f < 6; f++) for (var i = 0; i < 4; i++) {
        var n = f * 4 + i, s = (f === 2 || f === 3) ? 0.001 : 1;
        uv.setXY(n, uv.getX(n) * dims[f][0] / (floorH * 8) * s, uv.getY(n) * dims[f][1] / (floorH * 8) * s);
      }
    }
    return mesh(g, m, x, y + h / 2, z, p);
  }
  function cyl(p, r1, r2, h, m, x, y, z, seg) { return mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 16), m, x, y + h / 2, z, p); }
  function ball(p, r, m, x, y, z, sx, sy, sz, seg) { var o = mesh(new THREE.SphereGeometry(r, seg || 16, seg || 12), m, x, y, z, p); o.scale.set(sx || 1, sy || 1, sz || 1); return o; }
  function sign(p, text, w, h, x, y, z, ry, bg, fg) {
    var t = tex(512, Math.round(512 * h / w), function (c, cw, ch) {
      c.fillStyle = bg || "#0b2a6b"; c.fillRect(0, 0, cw, ch); c.strokeStyle = "#e0b44a"; c.lineWidth = 8; c.strokeRect(6, 6, cw - 12, ch - 12);
      c.fillStyle = fg || "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
      var fs = ch * 0.56; c.font = "900 " + fs + "px system-ui,Arial";
      while (c.measureText(text).width > cw * 0.88) c.font = "900 " + (fs -= 3) + "px system-ui,Arial";
      c.fillText(text, cw / 2, ch / 2 + 2);
    });
    var m = glow(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff }), 0.7);
    var o = mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, p); o.rotation.y = ry || 0; return o;
  }
  function roof(p, w, d, h, m, x, y, z) {
    var g = new THREE.ConeGeometry(0.7072, 1, 4); g.rotateY(PI / 4); g.scale(w, h, d);
    return mesh(g, m, x, y + h / 2, z, p);
  }

  var city = new THREE.Group();   /* tout ce qui est fixe : fusionné à la fin */
  var movers = [];                /* fonctions d'animation */

  function palm(x, z, s) {
    var g = new THREE.Group(), trunk = mat("#8a6440"), leaf = mat("#2f8f4e", { side: THREE.DoubleSide });
    var lean = (R() - 0.5) * 0.8, h = 6.5 + R() * 2.5;
    for (var i = 0; i < 7; i++) cyl(g, 0.22 - i * 0.012, 0.27 - i * 0.012, h / 7 + 0.05, trunk, lean * Math.pow(i / 7, 2), i * h / 7, 0, 7);
    for (var k = 0; k < 9; k++) {
      var sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.6, 0.75, 3.6, 0); sh.quadraticCurveTo(1.6, -0.75, 0, 0);
      var lg = new THREE.ShapeGeometry(sh, 3); lg.rotateX(-PI / 2);
      var pos = lg.attributes.position; for (var n = 0; n < pos.count; n++) { var u = pos.getX(n) / 3.6; pos.setY(n, u * 1.5 - u * u * 2.6); }
      lg.computeVertexNormals();
      var l = mesh(lg, leaf, lean, h, 0, g); l.rotation.y = k / 9 * TAU + R() * 0.3;
    }
    g.position.set(x, 0, z); g.scale.setScalar(s || 1); city.add(g);
  }
  function tree(x, z, s) {
    var g = new THREE.Group(); cyl(g, 0.2, 0.3, 2, mat("#6e4f33"), 0, 0, 0, 7);
    var c = pick(["#3c9a55", "#2f8448", "#57a84f"]);
    mesh(new THREE.IcosahedronGeometry(1.7, 1), mat(c, { flatShading: true }), 0, 3.2, 0, g);
    mesh(new THREE.IcosahedronGeometry(1.1, 1), mat(c, { flatShading: true }), 0.9, 2.6, 0.4, g);
    g.position.set(x, 0, z); g.scale.setScalar(s || 1); city.add(g);
  }

  /* ---------- sol, routes, rond-point ---------- */
  var RB_IN = 26, RB_OUT = 42, LINES = [-150, -75, 0, 75, 150], RW = 14;
  function flat(w, d, m, x, y, z) { var o = mesh(new THREE.PlaneGeometry(w, d), m, x, y, z, city); o.rotation.x = -PI / 2; o.castShadow = false; return o; }
  function disc(r, m, y) { var o = mesh(new THREE.CircleGeometry(r, 72), m, 0, y, 0, city); o.rotation.x = -PI / 2; o.castShadow = false; return o; }
  flat(1900, 1900, mat("#b4683f", { roughness: 1 }), 0, -0.05, 0);       /* terre rouge */
  var asphalt = mat("#33373f", { roughness: 0.9 }), white = mat("#f1f1ea"), yellow = mat("#f0b323"), walk = mat("#c9b79c");
  LINES.forEach(function (l, i) {
    flat(RW + 6, 460, walk, l, 0.02 + i * 0.0006, 0); flat(460, RW + 6, walk, 0, 0.024 + i * 0.0006, l);
  });
  LINES.forEach(function (l, i) {
    flat(RW, 460, asphalt, l, 0.08 + i * 0.0006, 0); flat(460, RW, asphalt, 0, 0.084 + i * 0.0006, l);
  });
  function crossing(v) { return LINES.some(function (l) { return Math.abs(v - l) < 12; }); }
  LINES.forEach(function (l) {
    for (var d = -228; d < 228; d += 6) {
      if (crossing(d) || (l === 0 && Math.abs(d) < RB_OUT + 6)) continue;
      flat(0.3, 3, white, l, 0.1, d); flat(3, 0.3, white, d, 0.1, l);
    }
    LINES.forEach(function (l2) {
      if ((l === 0 || l2 === 0) && Math.abs(l) + Math.abs(l2) === 0) return;
      for (var k = -5; k <= 5; k += 2) {
        [-1, 1].forEach(function (s) { flat(0.8, 2.6, white, l + k, 0.11, l2 + s * 10); flat(2.6, 0.8, white, l + s * 10, 0.11, l2 + k); });
      }
    });
  });
  disc(RB_OUT + 3.5, walk, 0.12); disc(RB_OUT, asphalt, 0.14); disc(RB_IN, mat("#e6d7bd"), 0.18);
  function ring(r0, r1, m, y) { var o = mesh(new THREE.RingGeometry(r0, r1, 96), m, 0, y, 0, city); o.rotation.x = -PI / 2; o.castShadow = false; }
  ring(RB_IN, RB_IN + 0.8, yellow, 0.2); ring(RB_OUT - 0.6, RB_OUT, white, 0.16);
  ring(12, 13, mat("#b5523b"), 0.2); ring(20, 20.5, mat("#b5523b"), 0.2);
  for (var a = 0; a < 32; a++) flat(2.4, 0.3, white, 0, 0, 0).position.set(Math.cos(a / 32 * TAU) * 34, 0.17, Math.sin(a / 32 * TAU) * 34), city.children[city.children.length - 1].rotation.z = -(a / 32 * TAU) - PI / 2;
  for (var p0 = 0; p0 < 8; p0++) { var pa = p0 / 8 * TAU + 0.39; palm(Math.cos(pa) * 23.5, Math.sin(pa) * 23.5, 0.9); }

  /* ---------- quartiers ---------- */
  var C = [-112.5, -37.5, 37.5, 112.5];
  var roofs = ["#b5432f", "#8e3b2b", "#2f6d8c", "#c9702f", "#9aa3ad"];
  function lot(x, z, color) { flat(58, 58, mat(color), x, 0.04, z); }
  var shift = null;
  function clearOfRB(x, z, r) { if (shift) { x = shift[0] + x * 0.74; z = shift[1] + z * 0.74; } return Math.hypot(x, z) - r > RB_OUT + 4; }

  function skyscrapers(cx, cz) {
    lot(cx, cz, "#a8a29a");
    [[-14, -14], [14, -12], [-12, 15], [15, 14]].forEach(function (o, i) {
      var h = 22 + R() * 30, w = 14 + R() * 6, m = pick(towers), x = cx + o[0], z = cz + o[1];
      box(city, w + 3, 5, w + 3, mat("#d8d3c8"), x, 0, z);
      if (i % 2) { cyl(city, w * 0.55, w * 0.55, h, mat("#4f9fd0", { metalness: 0.25, roughness: 0.3, emissive: "#0b2238" }), x, 5, z, 24); for (var k = 8; k < h; k += 4) cyl(city, w * 0.565, w * 0.565, 0.5, glow(mat("#eaf6ff", { emissive: "#8fd8ff", emissiveIntensity: 0 }), 0.9), x, k, z, 24); }
      else { box(city, w, h, w, m, x, 5, z, 3.2); box(city, w * 0.72, h * 0.22, w * 0.72, m, x, 5 + h, z, 3.2); h += h * 0.22; }
      box(city, w * 0.3, 1.5, w * 0.3, mat("#667"), x, 5 + h, z);
      cyl(city, 0.15, 0.15, 7, mat("#ccd"), x, 6 + h, z, 6);
    });
  }
  function houses(cx, cz) {
    lot(cx, cz, "#c98a5c");
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      var x = cx - 18 + i * 18, z = cz - 18 + j * 18;
      if (!clearOfRB(x, z, 8)) continue;
      var w = 9 + R() * 3, d = 8 + R() * 3, fl = R() < 0.6 ? 2 : 1, m = pick(homes), h = fl * 3.4;
      box(city, w, h, d, m, x, 0, z, 3.4);
      if (R() < 0.6) roof(city, w * 1.15, d * 1.15, 3, mat(pick(roofs)), x, h, z);
      else { box(city, w + 0.5, 0.7, d + 0.5, mat("#efe6d6"), x, h, z); box(city, 2, 1.6, 2, mat("#2f6d8c"), x + 2, h + 0.7, z - 1); }
      box(city, 1.4, 2.4, 0.2, mat("#6b3f24"), x, 0, z + d / 2 + 0.05);
      if (R() < 0.55) palm(x + 7.5, z + 6, 0.6); else tree(x + 7.5, z + 6, 0.8);
    }
  }
  function villas(cx, cz) {
    lot(cx, cz, "#6fae5c");
    [[-14, -14], [14, -14], [-14, 14], [14, 14]].forEach(function (o) {
      var x = cx + o[0], z = cz + o[1];
      if (!clearOfRB(x, z, 12)) return;
      var m = pick([homes[2], homes[6], homes[0]]);
      box(city, 13, 4, 9, m, x - 2, 0, z - 3, 3.4); box(city, 8, 3.6, 8, m, x - 4, 4, z - 3, 3.4);
      roof(city, 10, 10, 3, mat(pick(roofs)), x - 4, 7.6, z - 3);
      box(city, 7, 0.4, 9.4, mat("#fff4e4"), x + 2.6, 4, z - 3);
      box(city, 8, 0.5, 5.6, mat("#f4f0e8"), x + 2, 0, z + 6); box(city, 7, 0.6, 4.6, mat("#27c3e8", { roughness: 0.15, metalness: 0.2 }), x + 2, 0.05, z + 6);
      [[0, -12.5, 25, 0.5], [0, 12.5, 25, 0.5], [-12.5, 0, 0.5, 25], [12.5, 0, 0.5, 25]].forEach(function (w) { box(city, w[2], 1.6, w[3], mat("#f1e3cc"), x + w[0], 0, z + w[1]); });
      palm(x - 9, z + 8, 0.85); tree(x + 9, z - 8, 0.8);
    });
  }
  function social(cx, cz) {
    lot(cx, cz, "#b9a68a");
    for (var i = 0; i < 3; i++) {
      var z = cz - 18 + i * 18, m = homes[(i * 3 + 1) % homes.length];
      box(city, 42, 13.6, 9, m, cx, 0, z, 3.4); box(city, 43, 0.8, 10, mat("#8e3b2b"), cx, 13.6, z);
      for (var f = 1; f < 4; f++) box(city, 42, 0.25, 1.2, mat("#fbf3e4"), cx, f * 3.4, z + 5);
      for (var k = -16; k <= 16; k += 8) { cyl(city, 1, 1, 1.5, mat("#2a2f36"), cx + k, 14.4, z, 10); tree(cx + k + 3, z + 8, 0.55); }
    }
    sign(city, "LOGEMENTS SOCIAUX", 18, 2.6, cx, 16, cz + 22.6, 0, "#8e3b2b");
  }
  function hospital(cx, cz) {
    lot(cx, cz, "#d7dde3");
    var w = facade("#f7fafc", "#4a90b8", "#dbe7ef", 0.6);
    box(city, 34, 17, 12, w, cx, 0, cz - 4, 3.4); box(city, 12, 10, 18, w, cx - 14, 0, cz + 8, 3.4); box(city, 12, 10, 18, w, cx + 14, 0, cz + 8, 3.4);
    box(city, 36, 1, 14, mat("#1d9a6c"), cx, 17, cz - 4);
    [2.07, -10.07].forEach(function (dz, i) { sign(city, "HÔPITAL", 13, 3, cx, 14.2, cz + dz, i ? PI : 0, "#0f7a55"); });
    cyl(city, 5.5, 5.5, 0.4, mat("#555c66"), cx + 8, 18, cz - 4, 32); sign(city, "H", 5, 5, cx + 8, 18.45, cz - 4, 0, "#555c66").rotation.x = -PI / 2;
    box(city, 6, 2.6, 3, mat("#ffffff"), cx - 3, 0.5, cz + 13); box(city, 6.05, 0.5, 3.05, mat("#e23b3b"), cx - 3, 1.6, cz + 13);
    for (var i = -1; i <= 1; i += 2) palm(cx + i * 6, cz + 22, 0.8);
  }
  function school(cx, cz) {
    lot(cx, cz, "#cf8c5a");
    var m = homes[2];
    box(city, 38, 7, 9, m, cx, 0, cz - 17, 3.4); box(city, 9, 7, 30, m, cx - 19, 0, cz + 2, 3.4); box(city, 9, 7, 30, m, cx + 19, 0, cz + 2, 3.4);
    roof(city, 42, 12, 3.5, mat("#b5432f"), cx, 7, cz - 17); roof(city, 12, 33, 3.5, mat("#b5432f"), cx - 19, 7, cz + 2); roof(city, 12, 33, 3.5, mat("#b5432f"), cx + 19, 7, cz + 2);
    sign(city, "ÉCOLE", 10, 2.4, cx, 5.6, cz - 12.4, 0);
    cyl(city, 0.12, 0.16, 11, mat("#ddd"), cx, 0, cz + 2, 8);
    box(city, 1.4, 2.4, 0.08, mat("#008751"), cx + 0.8, 8.4, cz + 2); box(city, 2.2, 1.2, 0.08, mat("#fcd116"), cx + 2.6, 9.6, cz + 2); box(city, 2.2, 1.2, 0.08, mat("#e8112d"), cx + 2.6, 8.4, cz + 2);
    for (var i = 0; i < 4; i++) tree(cx - 10 + i * 7, cz + 20, 0.9);
  }
  function youth(cx, cz) {
    lot(cx, cz, "#d8b48a");
    var m = facade("#f2a65a", "#2b4a6b", "#fff2dd", 0.7);
    box(city, 28, 9, 16, m, cx, 0, cz - 6, 3.4);
    var v = mesh(new THREE.CylinderGeometry(9, 9, 28, 32, 1, false, 0, PI), mat("#1f6f78", { metalness: 0.3 }), cx, 9, cz - 6, city); v.rotation.z = PI / 2; v.scale.set(0.45, 1, 1);
    sign(city, "MAISON DES JEUNES", 22, 3, cx, 7.2, cz + 2.1, 0, "#12296e");
    flat(22, 13, mat("#c2553a"), cx, 0.1, cz + 16); flat(20, 0.25, white, cx, 0.12, cz + 16); flat(0.25, 11, white, cx, 0.12, cz + 16);
    [-10, 10].forEach(function (dx) { cyl(city, 0.15, 0.15, 3.6, mat("#444"), cx + dx, 0, cz + 16, 8); box(city, 0.2, 1.4, 2, mat("#fff"), cx + dx, 3.4, cz + 16); });
  }
  function market(cx, cz) {
    lot(cx, cz, "#c47a4a");
    var cols = ["#e8412c", "#f7b521", "#1d9a6c", "#2b6bff", "#d6336c", "#ff7a1a"], fruit = ["#ff8c1a", "#d62828", "#7cb518", "#ffd60a"];
    for (var i = 0; i < 6; i++) for (var j = 0; j < 6; j++) {
      var x = cx - 22 + i * 9 + R() * 2, z = cz - 22 + j * 9 + R() * 2;
      if (!clearOfRB(x, z, 3)) continue;
      cyl(city, 0.08, 0.08, 3, mat("#765"), x, 0, z, 6);
      mesh(new THREE.ConeGeometry(2.7, 1.1, 8), mat(pick(cols), { flatShading: true }), x, 3.3, z, city);
      box(city, 2.6, 0.9, 1.4, mat("#8a5a34"), x, 0, z + 1);
      for (var k = 0; k < 6; k++) ball(city, 0.25, mat(pick(fruit)), x - 1 + k * 0.4, 1.1, z + 1, 1, 1, 1, 5);
    }
    sign(city, "MARCHÉ", 12, 2.6, cx, 6.5, cz + 27, 0, "#8e3b2b");
    cyl(city, 0.15, 0.15, 5.4, mat("#555"), cx - 5.6, 0, cz + 27, 8); cyl(city, 0.15, 0.15, 5.4, mat("#555"), cx + 5.6, 0, cz + 27, 8);
  }
  function stadium(cx, cz) {
    lot(cx, cz, "#c9b79c");
    flat(34, 22, mat("#2e9e4b"), cx, 0.12, cz);
    for (var i = -2; i <= 2; i++) flat(3.4, 22, mat("#37ae57"), cx + i * 6.8, 0.13, cz);
    flat(0.3, 22, white, cx, 0.15, cz); flat(34, 0.3, white, cx, 0.15, cz + 11); flat(34, 0.3, white, cx, 0.15, cz - 11); flat(0.3, 22, white, cx + 17, 0.15, cz); flat(0.3, 22, white, cx - 17, 0.15, cz);
    for (var s = 0; s < 4; s++) {
      var sh = new THREE.Shape(); sh.absellipse(0, 0, 20.5 + s * 2.3, 15 + s * 2.3, 0, TAU);
      var hole = new THREE.Path(); hole.absellipse(0, 0, 18.5 + s * 2.3, 13 + s * 2.3, 0, TAU, true); sh.holes.push(hole);
      var g = new THREE.ExtrudeGeometry(sh, { depth: 2 + s * 1.8, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-PI / 2);
      mesh(g, mat(["#008751", "#fcd116", "#e8112d", "#e9e4da"][s]), cx, 0, cz, city);
    }
    [[-25, -20], [25, -20], [-25, 20], [25, 20]].forEach(function (o) {
      cyl(city, 0.3, 0.45, 20, mat("#99a"), cx + o[0], 0, cz + o[1], 8);
      box(city, 3.4, 2, 0.6, glow(mat("#ffffff", { emissive: "#fff6d0", emissiveIntensity: 0 }), 2.5), cx + o[0], 20, cz + o[1]).lookAt(cx, 0, cz);
    });
    var players = [];
    for (var p = 0; p < 10; p++) {
      var pl = new THREE.Group(); cyl(pl, 0.35, 0.3, 1.1, mat(p < 5 ? "#fcd116" : "#2b6bff"), 0, 0.6, 0, 8); ball(pl, 0.3, mat("#6b4423"), 0, 2, 0); cyl(pl, 0.2, 0.2, 0.6, mat("#222"), 0, 0, 0, 6); scene.add(pl); players.push(pl);
    }
    var b = ball(scene, 0.4, mat("#ffffff"), cx, 0.5, cz);
    movers.push(function (t) {
      b.position.set(cx + Math.sin(t * 0.9) * 12, 0.5 + Math.abs(Math.sin(t * 4)) * 0.8, cz + Math.sin(t * 1.7) * 7);
      players.forEach(function (pl, i) { pl.position.set(b.position.x * 0.45 + cx * 0.55 + Math.sin(t * 0.7 + i * 2.1) * 9, 0, b.position.z * 0.45 + cz * 0.55 + Math.cos(t * 0.9 + i * 1.3) * 6); });
    });
    sign(city, "STADE", 10, 2.6, cx, 9.4, cz + 22.4, 0, "#12296e");
  }
  function leisure(cx, cz) {
    lot(cx, cz, "#79b866");
    var wheel = new THREE.Group(), frame = glow(mat("#ff5fa2", { emissive: "#ff2f8a", emissiveIntensity: 0 }), 0.9);
    [-1, 1].forEach(function (s) { mesh(new THREE.TorusGeometry(15, 0.3, 8, 64), frame, 0, 0, s * 1.6, wheel); for (var i = 0; i < 12; i++) { var sp = mesh(new THREE.BoxGeometry(0.18, 30, 0.18), mat("#e9eef5"), 0, 0, s * 1.6, wheel); sp.rotation.z = i / 12 * PI; } });
    var cabins = [];
    for (var i = 0; i < 12; i++) { var c = box(scene, 2.6, 2.4, 2.6, mat(["#ffd60a", "#2b6bff", "#e8412c", "#1d9a6c"][i % 4]), 0, 0, 0); cabins.push(c); }
    wheel.position.set(cx - 6, 18, cz - 8); scene.add(wheel);
    [-1, 1].forEach(function (s) { [-1, 1].forEach(function (k) { var l = cyl(city, 0.45, 0.6, 20, mat("#c9d2de"), cx - 6 + k * 5, -0.5, cz - 8 + s * 2.6, 8); l.rotation.z = k * 0.27; l.position.set(cx - 6 + k * 2.7, 9, cz - 8 + s * 2.6); }); });
    movers.push(function (t) { wheel.rotation.z = t * 0.16; cabins.forEach(function (c, i) { var an = t * 0.16 + i / 12 * TAU; c.position.set(cx - 6 + Math.cos(an) * 15, 18 + Math.sin(an) * 15 - 1.6, cz - 8); }); });
    cyl(city, 12, 12, 0.6, mat("#f4f0e8"), cx + 10, 0, cz + 14, 40); cyl(city, 11, 11, 0.7, mat("#27c3e8", { roughness: 0.15 }), cx + 10, 0.02, cz + 14, 40);
    for (var k = 0; k < 9; k++) tree(cx - 24 + k * 6, cz + 26, 0.8);
    sign(city, "CENTRE DE LOISIRS", 18, 2.6, cx - 8, 3, cz + 14, 0, "#d6336c");
  }
  function works(cx, cz) {
    lot(cx, cz, "#b77b4e");
    var conc = mat("#c7c2b8");
    for (var f = 0; f < 6; f++) { box(city, 22, 0.6, 16, conc, cx - 6, f * 4, cz - 6); if (f < 5) for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j += 2) box(city, 0.9, 4, 0.9, conc, cx - 6 + i * 10, f * 4 + 0.6, cz - 6 + j * 7); }
    var yl = mat("#f7b521");
    box(city, 1.6, 42, 1.6, yl, cx + 14, 0, cz + 8);
    var jib = new THREE.Group(); box(jib, 34, 1.1, 1.1, yl, 11, 0, 0); box(jib, 5, 2.4, 2.4, mat("#555"), -7, -1, 0); box(jib, 2.6, 2.6, 2.6, mat("#e9eef5"), 0, -2.6, 0);
    var cable = mesh(new THREE.BoxGeometry(0.12, 14, 0.12), mat("#222"), 22, -7, 0, jib); var load = box(jib, 3.6, 1.2, 2.4, mat("#b5432f"), 22, -15, 0);
    jib.position.set(cx + 14, 42, cz + 8); scene.add(jib);
    movers.push(function (t) { jib.rotation.y = Math.sin(t * 0.22) * 1.5 + 2.4; var h = 10 + Math.sin(t * 0.5) * 4; cable.scale.y = h / 14; cable.position.y = -h / 2; load.position.y = -h - 1.2; });
    for (var w = 0; w < 7; w++) { var x = cx - 18 + w * 6, z = cz + 16 + (w % 2) * 4; cyl(city, 0.35, 0.3, 1.2, mat("#ff7a1a"), x, 0.7, z, 8); ball(city, 0.3, mat("#5a3a22"), x, 2.15, z); ball(city, 0.36, mat("#ffd60a"), x, 2.35, z, 1, 0.6, 1); cyl(city, 0.2, 0.2, 0.7, mat("#2b3a55"), x, 0, z, 6); }
    for (var q = 0; q < 8; q++) box(city, 2, 1, 1, mat("#c9702f"), cx + 2 + (q % 4) * 2.2, Math.floor(q / 4), cz - 22);
  }

  [1, 3, 5, 7].forEach(function (q) {
    for (var i = 0; i < 14; i++) { var an = q * PI / 4 + (R() - 0.5) * 0.9, rd = 49 + R() * 5; var x = Math.cos(an) * rd, z = Math.sin(an) * rd; if (i % 3 === 0) palm(x, z, 0.8); else tree(x, z, 0.9); }
  });
  /* placement : [colonne, ligne, quartier] */
  [[1, 1, school], [2, 1, hospital], [1, 2, market], [2, 2, youth],
   [0, 0, skyscrapers], [1, 0, houses], [2, 0, social], [3, 0, skyscrapers],
   [0, 1, villas], [3, 1, houses], [0, 2, stadium], [3, 2, leisure],
   [0, 3, social], [1, 3, villas], [2, 3, works], [3, 3, skyscrapers]].forEach(function (q) {
    var x = C[q[0]], z = C[q[1]];
    if (Math.abs(x) < 50 && Math.abs(z) < 50) { var sub = new THREE.Group(), keep = city; city = sub; shift = [x * 1.3, z * 1.3]; q[2](0, 0); shift = null; city = keep; sub.scale.set(0.74, 0.8, 0.74); sub.position.set(x * 1.3, 0, z * 1.3); city.add(sub); }
    else q[2](x, z);
  });
  /* faubourgs tout autour */
  var EDGE = small ? 236 : 270;
  for (var gx = -EDGE; gx <= EDGE; gx += 17) for (var gz = -EDGE; gz <= EDGE; gz += 17) {
    if (Math.max(Math.abs(gx), Math.abs(gz)) < 168) continue;
    if (LINES.some(function (l) { return Math.abs(gx - l) < 13 || Math.abs(gz - l) < 13; })) continue;
    if (R() < 0.25) { tree(gx, gz, 1); continue; }
    var bw = 8 + R() * 5, bh = 3.4 * (1 + Math.floor(R() * (R() < 0.08 ? 8 : 2)));
    box(city, bw, bh, bw, pick(homes), gx, 0, gz, 3.4);
    if (bh < 8) roof(city, bw * 1.15, bw * 1.15, 2.6, mat(pick(roofs)), gx, bh, gz);
  }
  /* lampadaires et palmiers le long des avenues */
  var lamp = glow(mat("#fff3c4", { emissive: "#ffc861", emissiveIntensity: 0 }), 3);
  LINES.forEach(function (l) {
    for (var d = -206; d <= 206; d += 25) {
      if (crossing(d) || (l === 0 && Math.abs(d) < 50)) continue;
      [-1, 1].forEach(function (s) {
        cyl(city, 0.1, 0.16, 6, mat("#3a3f4a"), l + s * 8.4, 0, d, 6); ball(city, 0.45, lamp, l + s * 8.4, 6.2, d, 1, 1, 1, 6);
        cyl(city, 0.1, 0.16, 6, mat("#3a3f4a"), d, 0, l + s * 8.4, 6); ball(city, 0.45, lamp, d, 6.2, l + s * 8.4, 1, 1, 1, 6);
      });
      if (l === 0) { palm(9, d + 11, 0.7); palm(-9, d + 11, 0.7); }
    }
  });

  /* ---------- femmes (silhouettes détaillées) ---------- */
  function wax(base, c1, c2, c3) {
    return new THREE.MeshStandardMaterial({ roughness: 0.62, side: THREE.DoubleSide, map: tex(512, 512, function (c) {
      c.fillStyle = base; c.fillRect(0, 0, 512, 512);
      function motif(x, y) {
        c.fillStyle = c1; c.beginPath(); c.arc(x, y, 46, 0, TAU); c.fill();
        c.fillStyle = base; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill();
        c.fillStyle = c2; for (var i = 0; i < 10; i++) { c.save(); c.translate(x, y); c.rotate(i / 10 * TAU); c.beginPath(); c.ellipse(0, -20, 5, 13, 0, 0, TAU); c.fill(); c.restore(); }
        c.fillStyle = c3; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill();
        c.strokeStyle = c3; c.lineWidth = 3; c.setLineDash([5, 7]); c.beginPath(); c.arc(x, y, 57, 0, TAU); c.stroke(); c.setLineDash([]);
      }
      function leaf(x, y) { c.fillStyle = c2; [-0.8, 0.8].forEach(function (r) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.ellipse(0, 0, 8, 28, 0, 0, TAU); c.fill(); c.restore(); }); }
      for (var x = 0; x <= 512; x += 128) for (var y = 0; y <= 512; y += 128) { motif(x, y); leaf(x + 64, y + 64); }
    }, true) });
  }
  function faceMat(skin, lips) {
    return new THREE.MeshStandardMaterial({ roughness: 0.55, map: tex(1024, 512, function (c) {
      c.fillStyle = skin; c.fillRect(0, 0, 1024, 512);
      var g = c.createRadialGradient(256, 250, 20, 256, 250, 140); g.addColorStop(0, "rgba(255,200,150,.20)"); g.addColorStop(1, "rgba(255,200,150,0)"); c.fillStyle = g; c.fillRect(100, 100, 320, 320);
      [-1, 1].forEach(function (s) {
        var x = 256 + s * 52, y = 250;
        c.fillStyle = "rgba(190,70,60,.20)"; c.beginPath(); c.ellipse(256 + s * 76, 300, 30, 18, 0, 0, TAU); c.fill();
        c.fillStyle = "rgba(90,35,45,.45)"; c.beginPath(); c.ellipse(x, y - 9, 30, 16, 0, PI, TAU); c.fill();
        c.fillStyle = "#fdf8f2"; c.beginPath(); c.moveTo(x - 25, y); c.quadraticCurveTo(x, y - 20, x + 25, y - 3 * 1); c.quadraticCurveTo(x, y + 14, x - 25, y); c.fill();
        c.fillStyle = "#3a1d10"; c.beginPath(); c.arc(x, y - 2, 11, 0, TAU); c.fill(); c.fillStyle = "#0c0503"; c.beginPath(); c.arc(x, y - 2, 6, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 4, y - 6, 3.2, 0, TAU); c.fill();
        c.strokeStyle = "#120806"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(x - s * 24, y - 1); c.quadraticCurveTo(x, y - 22, x + s * 27, y - 7); c.stroke();
        c.lineWidth = 3; for (var k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + s * (12 + k * 5), y - 13 + k * 2); c.lineTo(x + s * (18 + k * 6), y - 22 + k * 3); c.stroke(); }
        c.lineWidth = 6; c.beginPath(); c.moveTo(x - s * 24, y - 32); c.quadraticCurveTo(x + s * 4, y - 49, x + s * 31, y - 32); c.stroke();
      });
      c.fillStyle = "rgba(60,25,12,.35)"; [-9, 9].forEach(function (d) { c.beginPath(); c.ellipse(256 + d, 301, 5, 3.5, 0, 0, TAU); c.fill(); });
      c.fillStyle = lips; c.beginPath(); c.moveTo(222, 335); c.quadraticCurveTo(238, 320, 256, 329); c.quadraticCurveTo(274, 320, 290, 335); c.quadraticCurveTo(256, 342, 222, 335); c.fill();
      c.beginPath(); c.moveTo(222, 335); c.quadraticCurveTo(256, 370, 290, 335); c.quadraticCurveTo(256, 346, 222, 335); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(256, 349, 14, 4, 0, 0, TAU); c.fill();
    }) });
  }
  function lathe(p, pts, m, depth) {
    var curve = new THREE.SplineCurve(pts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }));
    var o = mesh(new THREE.LatheGeometry(curve.getPoints(28), 30), m, 0, 0, 0, p); o.scale.z = depth || 1; return o;
  }
  function limb(p, pts, r0, r1, m) {
    var curve = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }));
    var g = new THREE.TubeGeometry(curve, 12, 1, 8), pos = g.attributes.position;
    for (var i = 0; i <= 12; i++) {
      var c = curve.getPointAt(i / 12), r = r0 + (r1 - r0) * i / 12;
      for (var j = 0; j <= 8; j++) { var n = i * 9 + j; pos.setXYZ(n, c.x + (pos.getX(n) - c.x) * r, c.y + (pos.getY(n) - c.y) * r, c.z + (pos.getZ(n) - c.z) * r); }
    }
    return mesh(g, m, 0, 0, 0, p);
  }
  var GOLDM = new THREE.MeshStandardMaterial({ color: "#f2c14e", metalness: 0.85, roughness: 0.25, emissive: "#5a3d00" });
  function woman(o) {
    var g = new THREE.Group(), upper = new THREE.Group(), head = new THREE.Group();
    var skin = o.bronze || mat(o.skin || "#7a4a2e", { roughness: 0.55 });
    var dress = o.bronze || o.dress, top = o.bronze || o.top || o.dress, wrap = o.bronze || o.wrap;
    g.add(upper); upper.add(head);
    /* jupe-pagne longue, taille marquée */
    lathe(g, [[0.2, 0.07], [0.165, 0.3], [0.15, 0.5], [0.185, 0.75], [0.225, 0.93], [0.19, 1.04], [0.125, 1.14]], dress, 0.74);
    var belt = mesh(new THREE.TorusGeometry(0.128, 0.022, 10, 36), o.bronze || mat(o.belt || "#e0b44a"), 0, 1.13, 0, g); belt.rotation.x = PI / 2; belt.scale.y = 0.74;
    var feet = [-0.075, 0.075].map(function (x) { return ball(g, 0.055, o.bronze || mat("#d4a017", { metalness: 0.5 }), x, 0.045, 0.06, 0.8, 0.6, 1.5); });
    /* buste */
    lathe(upper, [[0.125, 1.12], [0.14, 1.22], [0.168, 1.33], [0.175, 1.42], [0.155, 1.485], [0.05, 1.53]], top, 0.68);
    [-0.06, 0.06].forEach(function (x) { ball(upper, 0.05, top, x, 1.355, 0.064, 1.05, 0.95, 0.8); });
    limb(upper, [[0, 1.47, 0], [0, 1.56, 0.005], [0, 1.62, 0.012]], 0.052, 0.043, skin);
    /* tête et visage */
    var skull = mesh(new THREE.SphereGeometry(0.11, 48, 40), o.bronze || faceMat(o.skin || "#7a4a2e", o.lips || "#a62b3b"), 0, 1.69, 0.012, head);
    skull.scale.set(0.93, 1.16, 0.96);
    var sp = skull.geometry.attributes.position;
    for (var i = 0; i < sp.count; i++) { var y = sp.getY(i); if (y < 0) { var k = 1 - 0.34 * Math.pow(-y / 0.11, 2); sp.setX(i, sp.getX(i) * k); } }
    skull.geometry.computeVertexNormals();
    ball(head, 0.017, skin, 0, 1.667, 0.114, 1.05, 0.9, 0.9);
    [-1, 1].forEach(function (s) {
      ball(head, 0.022, skin, s * 0.103, 1.685, 0.005, 0.5, 1.1, 0.8);
      var e = mesh(new THREE.TorusGeometry(o.earring || 0.032, 0.006, 8, 28), o.bronze || GOLDM, s * 0.112, 1.63, 0.015, head); e.rotation.y = 0.5 * s;
    });
    var n = mesh(new THREE.TorusGeometry(0.066, 0.009, 8, 40), o.bronze || GOLDM, 0, 1.505, 0.022, upper); n.rotation.x = PI / 2 + 0.42;
    var n2 = mesh(new THREE.TorusGeometry(0.093, 0.011, 8, 44), o.bronze || mat(o.belt || "#e8412c"), 0, 1.475, 0.026, upper); n2.rotation.x = PI / 2 + 0.5;
    var hair = o.bronze || mat("#15100e", { roughness: 0.9 });
    var cap = mesh(new THREE.SphereGeometry(0.116, 32, 24, 0, TAU, 0, PI * 0.45), o.hairStyle ? hair : wrap, 0, 1.707, 0.0, head); cap.rotation.x = -0.5; cap.scale.set(0.98, 1.14, 1.03);
    var back = ball(head, 0.1, o.hairStyle ? hair : wrap, 0, 1.715, -0.028, 1.02, 1.08, 0.9);
    if (o.hairStyle === "bun") { ball(head, 0.075, hair, 0, 1.79, -0.09); ball(head, 0.05, hair, 0, 1.845, -0.075); }
    else if (o.hairStyle === "braids") {
      ball(head, 0.082, hair, 0, 1.815, -0.045, 1, 0.85, 1);
      for (var b = 0; b < 14; b++) { var an = PI * 0.5 + b / 13 * PI; limb(head, [[Math.sin(an) * 0.09, 1.76, Math.cos(an) * 0.08], [Math.sin(an) * 0.14, 1.65, Math.cos(an) * 0.12], [Math.sin(an) * 0.15, 1.46, Math.cos(an) * 0.14]], 0.014, 0.01, hair); }
    } else if (!o.hairStyle) {
      /* foulard noué (gèlè) */
      var ge = new THREE.Group(); ge.position.set(0, 1.79, -0.015); ge.rotation.x = -0.24; head.add(ge);
      lathe(ge, [[0.102, -0.01], [0.128, 0.03], [0.165, 0.085], [0.17, 0.12], [0.12, 0.145], [0.001, 0.15]], wrap, 0.92);
      for (var f = 0; f < 3; f++) { var t = mesh(new THREE.TorusGeometry(0.11 + f * 0.018, 0.017, 10, 40), wrap, 0.008 * f, 0.02 + f * 0.04, 0, ge); t.rotation.set(PI / 2 + 0.12 * (f - 1), 0.14 * (f - 1), 0); }
      var k1 = ball(ge, 0.08, wrap, 0.075, 0.155, -0.02, 1.5, 0.55, 0.75); k1.rotation.z = 0.55;
      var k2 = ball(ge, 0.07, wrap, -0.035, 0.162, -0.035, 1.3, 0.55, 0.8); k2.rotation.z = -0.4;
    }
    /* bras */
    var hands = o.hands || [[[-0.26, 1.16, 0.0], [-0.25, 0.88, 0.07]], [[0.26, 1.16, 0.0], [0.25, 0.88, 0.07]]], arms = [];
    [-1, 1].forEach(function (s, i) {
      var el = hands[i][0], hd = hands[i][1], A = shoulder(upper, s * 0.175, 1.425);
      arms.push(A.arm); A = A.inner;
      ball(A, 0.064, top, s * 0.168, 1.43, 0, 1, 0.95, 0.9);
      limb(A, [[s * 0.175, 1.425, 0], [(s * 0.175 + el[0]) / 2 + s * 0.012, (1.425 + el[1]) / 2, el[2] / 2], el], 0.046, 0.031, o.sleeve || skin);
      limb(A, [el, [(el[0] + hd[0]) / 2, (el[1] + hd[1]) / 2, (el[2] + hd[2]) / 2], hd], 0.031, 0.021, o.sleeve || skin);
      ball(A, 0.031, skin, hd[0], hd[1], hd[2], 0.75, 1.25, 0.6);
      var br = mesh(new THREE.TorusGeometry(0.027, 0.007, 6, 14), o.bronze || GOLDM, hd[0] + (el[0] - hd[0]) * 0.14, hd[1] + (el[1] - hd[1]) * 0.14, hd[2] + (el[2] - hd[2]) * 0.14, A);
      br.quaternion.setFromUnitVectors(V(0, 0, 1), V(el[0] - hd[0], el[1] - hd[1], el[2] - hd[2]).normalize());
    });
    g.userData = { upper: upper, head: head, arms: arms, feet: feet };
    return g;
  }
  function shoulder(p, x, y) {
    var arm = new THREE.Group(), inner = new THREE.Group(); arm.position.set(x, y, 0); inner.position.set(-x, -y, 0); arm.add(inner); p.add(arm);
    return { arm: arm, inner: inner };
  }

  /* les femmes de la place */
  var heroes = [], folk = new THREE.Group(); scene.add(folk);
  function hero(o, extra) {
    var w = woman(o); if (extra) extra(w.userData.upper, w.userData.head);
    w.scale.setScalar(1.45); folk.add(w); heroes.push(w); return w;
  }
  var ZH = 19.5;
  /* commerçante : bassine de fruits sur la tête */
  var seller = hero({ dress: wax("#e2571e", "#fcd116", "#0b3d91", "#ffffff"), wrap: wax("#0b3d91", "#fcd116", "#e2571e", "#fff"), skin: "#6e4128", hands: [[[-0.36, 1.56, 0.06], [-0.24, 1.92, 0.06]], [[0.27, 1.15, 0.02], [0.23, 0.9, 0.12]]] }, function (u) {
    var y = 1.975;
    mesh(new THREE.CylinderGeometry(0.3, 0.19, 0.12, 36, 1, true), new THREE.MeshStandardMaterial({ color: "#dfe6ee", metalness: 0.7, roughness: 0.25, side: THREE.DoubleSide }), 0, y, 0, u);
    var rim = mesh(new THREE.TorusGeometry(0.3, 0.014, 8, 48), mat("#2b6bff"), 0, y + 0.06, 0, u); rim.rotation.x = PI / 2;
    for (var i = 0; i < 22; i++) { var an = i * 2.4, r = 0.045 * Math.sqrt(i); ball(u, 0.055, mat(["#ff8c1a", "#ffb000", "#7cb518", "#d62828"][i % 4], { roughness: 0.4 }), Math.cos(an) * r, y + 0.085 - r * 0.2, Math.sin(an) * r); }
  });
  /* médecin : blouse blanche et stéthoscope */
  var coat = mat("#fbfdff", { roughness: 0.5 });
  var doctor = hero({ dress: wax("#1d9a6c", "#f7f3e3", "#fcd116", "#0b3d2e"), top: coat, sleeve: coat, hairStyle: "bun", skin: "#86533a", lips: "#8f2d3d" }, function (u) {
    var cp = [[0.215, 0.5], [0.21, 0.75], [0.243, 0.93], [0.212, 1.04], [0.15, 1.14], [0.168, 1.24]].map(function (q) { return new THREE.Vector2(q[0], q[1]); });
    var c = mesh(new THREE.LatheGeometry(cp, 40, 0.42, TAU - 0.84), new THREE.MeshStandardMaterial({ color: "#fbfdff", side: THREE.DoubleSide, roughness: 0.5 }), 0, 0, 0, u); c.scale.z = 0.8;
    var st = mat("#1f2937", { metalness: 0.4, roughness: 0.4 });
    limb(u, [[-0.065, 1.52, 0.04], [-0.1, 1.38, 0.15], [-0.03, 1.22, 0.14], [0.02, 1.2, 0.14]], 0.011, 0.011, st);
    limb(u, [[0.065, 1.52, 0.04], [0.1, 1.38, 0.15], [0.085, 1.25, 0.135]], 0.011, 0.011, st);
    ball(u, 0.032, mat("#cbd5e1", { metalness: 0.9, roughness: 0.2 }), 0.03, 1.19, 0.15, 1, 1, 0.5);
  });
  /* au centre : femme élégante qui salue, boubou violet et or */
  var queen = hero({ dress: wax("#5b1a8b", "#f2c14e", "#ff4f8b", "#ffffff"), wrap: wax("#f2a900", "#5b1a8b", "#ffffff", "#c2185b"), belt: "#f2c14e", earring: 0.044, lips: "#b3122f", hands: [[[-0.27, 1.14, 0.03], [-0.16, 1.02, 0.2]], [[0.38, 1.33, 0.08], [0.43, 1.66, 0.14]]] }, function (u) {
    var cape = mesh(new THREE.CylinderGeometry(0.19, 0.34, 1.2, 36, 6, true, PI * 0.55, PI * 0.9), wax("#c2185b", "#f2c14e", "#5b1a8b", "#fff"), 0, 0.86, -0.01, u); cape.scale.z = 0.8;
  });
  /* enseignante : livres */
  var teacher = hero({ dress: wax("#c81d4a", "#ffffff", "#ffb000", "#3b0a1a"), wrap: null, hairStyle: "braids", skin: "#7d4c31", hands: [[[-0.27, 1.15, 0.03], [-0.25, 0.9, 0.1]], [[0.25, 1.13, 0.06], [0.07, 1.19, 0.21]]] }, function (u) {
    var cols = ["#0b3d91", "#fcd116", "#1d9a6c"];
    cols.forEach(function (c, i) { var bk = box(u, 0.21, 0.29, 0.035, mat(c), 0.085, 1.05, 0.13 + i * 0.037); bk.rotation.z = -0.12; });
  });
  /* ingénieure : casque et gilet */
  var engineer = hero({ dress: mat("#1e3a5f"), top: mat("#e9eef5"), hairStyle: "bun", skin: "#5f3822", lips: "#8a3340", hands: [[[-0.28, 1.17, 0.05], [-0.2, 1.0, 0.18]], [[0.28, 1.16, 0.06], [0.1, 1.17, 0.23]]] }, function (u, hd) {
    var vest = mesh(new THREE.CylinderGeometry(0.19, 0.155, 0.36, 36, 1, true, 0.3, TAU - 0.6), new THREE.MeshStandardMaterial({ color: "#ff6a00", side: THREE.DoubleSide, emissive: "#4a1d00" }), 0, 1.3, 0.012, u); vest.scale.z = 0.86;
    var st = mesh(new THREE.CylinderGeometry(0.175, 0.17, 0.04, 36, 1, true), mat("#e5e7eb", { metalness: 0.6, side: THREE.DoubleSide }), 0, 1.2, 0.012, u); st.scale.z = 0.87;
    var hl = mat("#ffd60a", { roughness: 0.3 });
    var h = mesh(new THREE.SphereGeometry(0.135, 32, 20, 0, TAU, 0, PI / 2), hl, 0, 1.765, 0, hd); h.scale.set(1, 0.95, 1.1);
    var br = mesh(new THREE.TorusGeometry(0.135, 0.018, 8, 40), hl, 0, 1.768, 0.008, hd); br.rotation.x = PI / 2; br.scale.y = 1.12;
    var plan = box(u, 0.34, 0.24, 0.015, mat("#bfe3ff"), -0.03, 1.02, 0.22); plan.rotation.x = -0.5;
  });
  function man(o) {
    var g = new THREE.Group(), upper = new THREE.Group(), head = new THREE.Group(); g.add(upper); upper.add(head);
    var skin = mat(o.skin, { roughness: 0.55 });
    var legs = [-0.09, 0.09].map(function (x) { var L = new THREE.Group(); L.position.set(x, 0.8, 0); g.add(L); cyl(L, 0.075, 0.055, 0.75, o.pants, 0, -0.74, 0, 10); ball(L, 0.07, mat("#3b2412"), 0, -0.75, 0.05, 0.85, 0.6, 1.6); return L; });
    var arms = [];
    lathe(upper, [[0.235, 0.62], [0.2, 0.95], [0.18, 1.12], [0.22, 1.38], [0.2, 1.48], [0.06, 1.54]], o.boubou, 0.68);
    limb(upper, [[0, 1.48, 0], [0, 1.57, 0.005], [0, 1.62, 0.012]], 0.063, 0.055, skin);
    var sk = mesh(new THREE.SphereGeometry(0.113, 40, 32), faceMat(o.skin, "#6d2f2a"), 0, 1.69, 0.012, head); sk.scale.set(0.95, 1.14, 0.96);
    ball(head, 0.021, skin, 0, 1.665, 0.118);
    [-1, 1].forEach(function (s) { ball(head, 0.024, skin, s * 0.108, 1.685, 0.005, 0.5, 1.1, 0.8); });
    var fila = mesh(new THREE.CylinderGeometry(0.095, 0.116, 0.13, 32), o.boubou, 0.008, 1.815, -0.005, head); fila.rotation.set(-0.16, 0, -0.1);
    [-1, 1].forEach(function (s) {
      var el = [s * 0.29, 1.17, 0], hd = [s * 0.28, 0.9, 0.07]; if (o.wave && s < 0) { el = [-0.4, 1.35, 0.06]; hd = [-0.43, 1.68, 0.12]; }
      var A = shoulder(upper, s * 0.17, 1.44); arms.push(A.arm); limb(A.inner, [[s * 0.17, 1.44, 0], el, hd], 0.075, 0.03, o.boubou); ball(A.inner, 0.035, skin, hd[0], hd[1], hd[2], 0.8, 1.2, 0.65);
    });
    g.userData = { upper: upper, head: head, arms: arms, legs: legs }; return g;
  }
  var dad = man({ skin: "#62371f", boubou: wax("#0b3d91", "#e0b44a", "#19d3f3", "#ffffff"), pants: mat("#0b2a63"), wave: true });
  dad.scale.setScalar(1.52); folk.add(dad); heroes.push(dad);
  var kid = woman({ dress: wax("#f2a900", "#1d9a6c", "#e8112d", "#ffffff"), wrap: null, hairStyle: "bun", skin: "#80502f", earring: 0.018 });
  kid.scale.setScalar(0.95); folk.add(kid); heroes.push(kid);
  var boy = man({ skin: "#6e4128", boubou: wax("#1d9a6c", "#fcd116", "#ffffff", "#0b3d2e"), pants: mat("#124d38") });
  boy.scale.setScalar(0.9); folk.add(boy); heroes.push(boy);
  var client = hero({ dress: wax("#00838f", "#ffd166", "#ef476f", "#ffffff"), wrap: wax("#ef476f", "#ffffff", "#ffd166", "#00838f"), skin: "#7a4a2e", hands: [[[-0.27, 1.16, 0.02], [-0.26, 0.9, 0.08]], [[0.25, 1.15, 0.1], [0.13, 1.12, 0.34]]] });
  var passer = hero({ dress: wax("#283593", "#ff8f00", "#ffffff", "#ffca28"), wrap: wax("#ff8f00", "#283593", "#ffffff", "#3e2723"), skin: "#66391f" });

  /* étal du marché */
  var stall = new THREE.Group(); folk.add(stall);
  box(stall, 2.1, 0.12, 1.0, mat("#8a5a34"), 0, 0.95, 0);
  [-0.95, 0.95].forEach(function (x) { [-0.4, 0.4].forEach(function (z) { box(stall, 0.1, 0.95, 0.1, mat("#6e4526"), x, 0, z); }); });
  box(stall, 2.14, 0.5, 0.04, wax("#e8112d", "#fcd116", "#008751", "#ffffff"), 0, 0.45, 0.52);
  ["#ff8c1a", "#d62828", "#7cb518", "#ffd60a", "#6a1b9a"].forEach(function (c, i) {
    var x = -0.8 + i * 0.4; cyl(stall, 0.19, 0.13, 0.14, mat("#b07a45"), x, 1.07, 0, 14);
    for (var k = 0; k < 7; k++) ball(stall, 0.075, mat(c, { roughness: 0.4 }), x + Math.cos(k * 2.4) * 0.09 * (k ? 1 : 0), 1.25 + (k ? 0 : 0.07), Math.sin(k * 2.4) * 0.09 * (k ? 1 : 0), 1, 1, 1, 8);
  });
  stall.position.set(-3.95, 0.2, ZH - 0.1); stall.rotation.y = 0.12;

  function put(w, x, z, ry) { w.position.x = x; w.position.z = z; w.position.y = 0.2; w.rotation.y = ry; }
  /* va-et-vient avec demi-tour en douceur */
  function stroll(w, t, x0, z0, x1, z1, period, phase) {
    var c = (t / period + phase) * TAU, k = 0.5 - 0.5 * Math.cos(c), dir = Math.sin(c);
    var turn = Math.max(-1, Math.min(1, dir * 4));
    var head = Math.atan2(x1 - x0, z1 - z0), ry = head + (Math.cos(head + PI / 2) >= 0 ? 1 : -1) * (1 - turn) / 2 * PI;  /* demi-tour face au public */
    put(w, x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, ry);
    var step = t * 6.5 + phase * 9, go = Math.min(1, Math.abs(dir) * 3), u = w.userData;
    w.position.y = 0.2 + Math.abs(Math.sin(step)) * 0.035 * go;
    if (u.legs) u.legs.forEach(function (L, i) { L.rotation.x = Math.sin(step + i * PI) * 0.45 * go; });
    if (u.feet) u.feet.forEach(function (f, i) { f.position.z = 0.06 + Math.sin(step + i * PI) * 0.11 * go; });
    u.arms.forEach(function (a, i) { a.rotation.x = Math.sin(step + (i ? 0 : PI)) * 0.3 * go; });
    u.upper.rotation.y = Math.sin(step) * 0.07 * go;
  }
  function life(t) {
    heroes.forEach(function (w, i) {
      var u = w.userData;
      u.head.rotation.y = Math.sin(t * 0.7 + i * 2.3) * 0.12; u.head.rotation.x = Math.sin(t * 1.3 + i) * 0.04;
      u.upper.rotation.z = Math.sin(t * 1.1 + i) * 0.012;
    });
    function talk(w, side, amp, speed, ph) { w.userData.arms[side].rotation.x = -Math.max(0, Math.sin(t * speed + ph)) * amp; }
    /* la vente */
    put(seller, -4.55, ZH - 1.1, 0.55); talk(seller, 1, 0.75, 1.6, 0);
    put(client, -3.05, ZH + 0.95, -2.35 + PI * 0.3); talk(client, 1, 0.55, 1.6, PI);
    /* la médecin et le petit garçon */
    put(doctor, -1.75, ZH - 1.5, 0.75); talk(doctor, 1, 0.5, 1.3, 1);
    put(boy, -0.75, ZH - 0.95, -1.05); talk(boy, 0, 0.9, 1.9, 2);
    /* la femme élégante s'avance et salue */
    stroll(queen, t, -0.55, ZH + 0.35, 0.65, ZH + 1.25, 13, 0.12);
    queen.userData.arms.forEach(function (a) { a.rotation.x *= 0.2; }); queen.userData.arms[1].rotation.z = Math.sin(t * 3.2) * 0.1;
    /* l'enseignante et la fillette marchent ensemble */
    stroll(teacher, t, 1.15, ZH + 1.0, 3.4, ZH + 0.6, 12, 0.05);
    teacher.userData.arms.forEach(function (a) { a.rotation.x *= 0.25; });
    stroll(kid, t, 1.8, ZH + 1.35, 4.05, ZH + 0.95, 12, 0.05); kid.position.y += Math.abs(Math.sin(t * 6.5)) * 0.04;
    /* l'ingénieure et son collègue autour du plan */
    put(engineer, 2.8, ZH - 1.6, 0.6); put(dad, 4.3, ZH - 1.4, -0.65);
    dad.userData.arms[0].rotation.z = Math.sin(t * 0.9) * 0.18; talk(engineer, 0, 0.3, 1.2, 0);
    /* une passante au fond */
    stroll(passer, t, -5.6, ZH - 2.9, 5.6, ZH - 2.9, 28, 0.3);
  }
  movers.push(life);

  /* ---------- statue centrale ---------- */
  var stone = mat("#e8dcc4", { roughness: 0.8 }), dark = mat("#0d2257", { roughness: 0.5 });
  cyl(city, 10, 10.5, 0.8, stone, 0, 0.1, 0, 48); cyl(city, 8.4, 8.8, 0.8, stone, 0, 0.9, 0, 48); cyl(city, 6.6, 7, 0.8, mat("#b5523b"), 0, 1.7, 0, 48);
  box(city, 7, 6, 7, dark, 0, 2.5, 0); box(city, 7.8, 0.6, 7.8, stone, 0, 8.5, 0); box(city, 7.6, 0.5, 7.6, stone, 0, 2.5, 0);
  [[0, 3.53, 0], [3.53, 0, PI / 2], [0, -3.53, PI], [-3.53, 0, -PI / 2]].forEach(function (s) { sign(city, "AFRIKA AKILI", 6.6, 2.1, s[0], 5.7, s[1], s[2], "#0d2257", "#ffd76a"); });
  var bronze = new THREE.MeshStandardMaterial({ color: "#c98a35", metalness: 0.78, roughness: 0.34, emissive: "#2a1500", side: THREE.DoubleSide });
  var statue = woman({ bronze: bronze, hands: [[[-0.34, 1.7, 0.04], [-0.17, 2.02, 0.06]], [[0.34, 1.7, 0.04], [0.17, 2.02, 0.06]]] });
  statue.position.set(0, 9.1, 0); statue.scale.setScalar(7.4); scene.add(statue);
  var AF = [[-6, 36], [10, 37], [11, 33], [20, 32], [25, 32], [32, 31], [35, 24], [39, 16], [43, 12], [51, 12], [47, 4], [40, -3], [39, -7], [40, -15], [35, -20], [33, -26], [27, -34], [19, -35], [15, -27], [12, -18], [14, -11], [9, -1], [9, 4], [1, 6], [-8, 4], [-13, 8], [-17, 15], [-16, 22], [-13, 27], [-10, 32]];
  var sh = new THREE.Shape(); AF.forEach(function (q, i) { sh[i ? "lineTo" : "moveTo"]((q[0] - 17) / 72 * 7, q[1] / 72 * 7); });
  var ag = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 2 }); ag.center();
  var africa = mesh(ag, new THREE.MeshStandardMaterial({ color: "#ffcf5a", emissive: "#ffa318", emissiveIntensity: 0.75, metalness: 0.5, roughness: 0.3 }), 0, 27.6, 0.3, scene);
  var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, function (c) { var g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,215,120,.9)"); g.addColorStop(0.4, "rgba(255,170,40,.3)"); g.addColorStop(1, "rgba(255,170,40,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.position.set(0, 27.6, 0); halo.scale.set(17, 17, 1); scene.add(halo);

  /* ---------- liaisons et icônes neutres ---------- */
  var links = [];
  function iconTex(kind, col) {
    return tex(128, 128, function (c) {
      c.fillStyle = "#0b1c55"; c.beginPath(); c.arc(64, 64, 56, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 7; c.stroke();
      c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 8; c.lineCap = c.lineJoin = "round"; c.beginPath();
      if (kind === "video") { c.moveTo(50, 40); c.lineTo(90, 64); c.lineTo(50, 88); c.closePath(); c.fill(); }
      else if (kind === "photo") { c.strokeRect(34, 46, 60, 44); c.beginPath(); c.arc(64, 68, 13, 0, TAU); c.stroke(); c.fillRect(48, 34, 26, 12); }
      else if (kind === "chat") { c.moveTo(36, 40); c.lineTo(94, 40); c.lineTo(94, 78); c.lineTo(62, 78); c.lineTo(44, 94); c.lineTo(46, 78); c.lineTo(36, 78); c.closePath(); c.stroke(); }
      else if (kind === "music") { c.arc(52, 84, 11, 0, TAU); c.fill(); c.beginPath(); c.moveTo(62, 82); c.lineTo(62, 36); c.lineTo(88, 46); c.stroke(); }
      else { c.arc(64, 70, 7, 0, TAU); c.fill(); [20, 34].forEach(function (r) { c.beginPath(); c.arc(64, 70, r, PI * 1.2, PI * 1.8); c.stroke(); }); }
    });
  }
  [["video", "#ff4d6d", -112, -112, 112], ["photo", "#ff9f1c", 112, -112, 110], ["chat", "#2ec4ff", 112, 37, 56], ["music", "#b15cff", -112, 37, 46], ["live", "#3ddc84", 37, 112, 60], ["video", "#2ec4ff", -112, 112, 40]].forEach(function (d, i) {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(d[0], d[1]) })); sp.position.set(d[2], d[4], d[3]); sp.scale.set(10, 10, 1); scene.add(sp);
    var curve = new THREE.QuadraticBezierCurve3(V(0, 30, 0), V(d[2] / 2, d[4] + 38, d[3] / 2), V(d[2], d[4], d[3]));
    var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)), new THREE.LineBasicMaterial({ color: d[1], transparent: true, opacity: 0.55 })); scene.add(line);
    var dot = ball(scene, 0.9, new THREE.MeshBasicMaterial({ color: "#ffffff" }), 0, 0, 0); links.push({ c: curve, d: dot, p: i * 0.17 });
  });
  movers.push(function (t) { links.forEach(function (l) { l.d.position.copy(l.c.getPoint((t * 0.22 + l.p) % 1)); }); africa.rotation.y = Math.sin(t * 0.5) * 0.35; });

  /* ---------- véhicules ---------- */
  var glassM = mat("#14243d", { roughness: 0.08, metalness: 0.7 }), tyre = mat("#111216", { roughness: 0.9 }), rim = mat("#d5dbe3", { metalness: 0.9, roughness: 0.25 });
  var headL = glow(mat("#ffffff", { emissive: "#fff2c0", emissiveIntensity: 0 }), 3), tailL = glow(mat("#ff2a2a", { emissive: "#ff0000", emissiveIntensity: 0 }), 2);
  function side(p, pts, depth, m) {
    var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) { var q = pts[i]; if (q.length > 2) s.quadraticCurveTo(q[2], q[3], q[0], q[1]); else s.lineTo(q[0], q[1]); }
    var g = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -depth / 2);
    return mesh(g, m, 0, 0, 0, p);
  }
  function wheel(p, x, z, r) { var t = cyl(p, r, r, 0.34, tyre, 0, 0, 0, 10); t.position.set(x, r, z); t.rotation.x = PI / 2; var h = cyl(p, r * 0.58, r * 0.58, 0.37, rim, 0, 0, 0, 8); h.position.set(x, r, z); h.rotation.x = PI / 2; }
  function car(kind, color) {
    var g = new THREE.Group(), paint = mat(color, { metalness: 0.65, roughness: 0.22 });
    var w = 1.55, wr = 0.42;
    if (kind === "sport") {
      side(g, [[-2.25, 0.38], [2.15, 0.34], [2.3, 0.62, 2.35, 0.4], [0.75, 0.94, 1.6, 0.86], [-1.5, 0.98], [-2.3, 0.92], [-2.25, 0.38]], w, paint);
      side(g, [[-1.15, 0.95], [0.7, 0.93], [-0.2, 1.38, 0.25, 1.36], [-1.15, 0.95, -0.75, 1.36]], w - 0.25, glassM);
      box(g, 0.35, 0.07, w + 0.2, paint, -2.15, 1.18, 0); box(g, 0.1, 0.2, 0.1, paint, -2.1, 0.98, 0.5); box(g, 0.1, 0.2, 0.1, paint, -2.1, 0.98, -0.5);
    } else if (kind === "suv") {
      wr = 0.5;
      side(g, [[-2.25, 0.5], [2.2, 0.5], [2.25, 1.15], [1.0, 1.35], [-2.25, 1.35], [-2.25, 0.5]], w, paint);
      side(g, [[-2.1, 1.35], [0.95, 1.35], [0.25, 2.05], [-2.0, 2.08], [-2.1, 1.35]], w - 0.12, glassM);
      box(g, 2.3, 0.1, w + 0.02, paint, -0.9, 2.1, 0);
    } else {
      side(g, [[-2.45, 0.42], [2.35, 0.42], [2.4, 0.9, 2.5, 0.55], [1.05, 1.1, 1.8, 1.08], [-1.5, 1.12], [-2.45, 1.0], [-2.45, 0.42]], w, paint);
      side(g, [[-1.55, 1.1], [1.0, 1.08], [0.15, 1.65, 0.5, 1.6], [-0.9, 1.66], [-1.55, 1.1, -1.35, 1.55]], w - 0.2, glassM);
      box(g, 0.95, 0.06, w - 0.15, paint, -0.4, 1.66, 0);
    }
    [1.45, -1.45].forEach(function (x) { [-0.86, 0.86].forEach(function (z) { wheel(g, x, z, wr); }); });
    [-0.55, 0.55].forEach(function (z) { box(g, 0.14, 0.16, 0.36, headL, 2.34, 0.6, z); box(g, 0.14, 0.14, 0.4, tailL, -2.46, 0.72, z); });
    g.scale.setScalar(1.25); return g;
  }
  function moto(kind, color) {
    var g = new THREE.Group(), paint = mat(color, { metalness: 0.5, roughness: 0.3 }), big = kind === "big", cross = kind === "cross", zem = kind === "zem";
    var r = big ? 0.46 : cross ? 0.48 : 0.38;
    [0.9, -0.85].forEach(function (x, i) { var t = mesh(new THREE.TorusGeometry(r - 0.09, big && i ? 0.17 : 0.1, 5, 12), tyre, x, r, 0, g); mesh(new THREE.TorusGeometry(r - 0.22, 0.04, 4, 10), rim, x, r, 0, g); });
    ball(g, big ? 0.42 : 0.3, paint, 0.18, r + 0.48, 0, 1.4, 0.75, 0.85);
    box(g, 1.0, 0.16, 0.34, tyre, -0.42, r + 0.42, 0); box(g, 0.7, 0.34, 0.4, mat("#5d6673", { metalness: 0.7 }), 0.05, r - 0.08, 0);
    var fork = box(g, 0.11, cross ? 1.0 : 0.82, 0.4, rim, 0.75, r, 0); fork.rotation.z = 0.33;
    box(g, 0.1, 0.1, 0.9, tyre, 0.58, r + 0.82, 0); ball(g, 0.14, headL, 0.82, r + 0.62, 0);
    var f = box(g, 0.7, 0.07, 0.3, paint, 0.95, r + (cross ? 0.62 : 0.42), 0); f.rotation.z = -0.12; box(g, 0.55, 0.09, 0.32, paint, -0.9, r + 0.48, 0);
    box(g, 0.12, 0.12, 0.16, tailL, -1.2, r + 0.48, 0);
    var skin = mat("#6b4423"), shirt = mat(zem ? "#ffd100" : pick(["#111827", "#c81d25", "#1d4ed8"])), pants = mat("#1f2937");
    var torso = cyl(g, 0.24, 0.18, 0.75, shirt, -0.2, r + 0.55, 0, 10); torso.rotation.z = big || cross ? -0.45 : -0.18;
    var hx = big || cross ? 0.1 : -0.1, hy = r + 1.5;
    ball(g, 0.19, skin, hx, hy, 0); ball(g, 0.23, mat(zem ? "#ffd100" : color, { metalness: 0.4, roughness: 0.25 }), hx - 0.02, hy + 0.05, 0, 1.05, 0.92, 1);
    [-0.24, 0.24].forEach(function (z) { limb(g, [[-0.35, r + 0.55, z * 0.6], [0.25, r + 0.55, z], [0.32, r + 0.02, z]], 0.11, 0.08, pants); limb(g, [[hx - 0.12, r + 1.15, z * 0.9], [0.25, r + 0.98, z * 1.3], [0.56, r + 0.86, z * 1.5]], 0.08, 0.055, shirt); });
    if (zem && R() < 0.6) { var pc = pick(["#e2571e", "#5b1a8b", "#1d9a6c", "#c81d4a"]); cyl(g, 0.2, 0.3, 0.8, mat(pc), -0.68, r + 0.5, 0, 10); ball(g, 0.18, skin, -0.68, r + 1.45, 0); ball(g, 0.2, mat(pick(["#f2a900", "#0b3d91"])), -0.7, r + 1.55, 0, 1.1, 0.8, 1.1); }
    g.scale.setScalar(1.35); return g;
  }
  /* merge les pièces d'un groupe par matière (moins de travail pour le téléphone) */
  function merge(group) {
    group.updateMatrixWorld(true);
    var inv = group.matrixWorld.clone().invert(), by = new Map();
    group.traverse(function (o) {
      if (!o.isMesh) return;
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
      if (!by.has(o.material)) by.set(o.material, []);
      by.get(o.material).push(g);
    });
    var out = new THREE.Group();
    by.forEach(function (list, m) {
      var total = 0; list.forEach(function (g) { total += g.attributes.position.count; });
      var geo = new THREE.BufferGeometry();
      [["position", 3], ["normal", 3], ["uv", 2]].forEach(function (a) {
        var arr = new Float32Array(total * a[1]), off = 0;
        list.forEach(function (g) { if (g.attributes[a[0]]) arr.set(g.attributes[a[0]].array, off); off += g.attributes.position.count * a[1]; });
        geo.setAttribute(a[0], new THREE.BufferAttribute(arr, a[1]));
      });
      mesh(geo, m, 0, 0, 0, out);
    });
    return out;
  }

  /* trajets : droite de la chaussée, rond-point dans le bon sens */
  var paths = [];
  function path(pts) { var len = [0]; for (var i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1])); paths.push({ p: pts, l: len, L: len[len.length - 1] }); }
  [-150, -75, 75, 150].forEach(function (l) {
    [-1, 1].forEach(function (d) {
      path([V(l - d * 3.6, 0, -230 * d), V(l - d * 3.6, 0, 230 * d)]);
      path([V(-230 * d, 0, l + d * 3.6), V(230 * d, 0, l + d * 3.6)]);
    });
  });
  var dirs = [0, PI / 2, PI, PI * 1.5];
  dirs.forEach(function (a0) {
    [1, 2, 3].forEach(function (q) {
      var ai = a0, ao = a0 - q * PI / 2, pts = [], lane = 3.6, rr = 34;
      function onAxis(a, dist, off) { return V(Math.cos(a) * dist - Math.sin(a) * off, 0, Math.sin(a) * dist + Math.cos(a) * off); }
      pts.push(onAxis(ai, 230, lane), onAxis(ai, 46, lane));
      var from = ai - 0.1, to = ao + 0.1 + (ao + 0.1 > from ? -TAU : 0);
      for (var k = 0; k <= 24; k++) { var a = from + (to - from) * k / 24; pts.push(V(Math.cos(a) * rr, 0, Math.sin(a) * rr)); }
      pts.push(onAxis(ao, 46, -lane), onAxis(ao, 230, -lane));
      path(pts);
    });
  });
  var vehicles = [], paints = ["#c1121f", "#0b0d12", "#f5f7fa", "#1456d9", "#f7b500", "#8d99ae", "#0f766e", "#6d28d9", "#ff6b00"];
  /* 18 modèles, chacun dessiné une seule fois puis répété */
  var models = [];
  [["sport", ["#c1121f", "#f7b500", "#1456d9"]], ["sedan", ["#0b0d12", "#f5f7fa", "#6d28d9"]], ["suv", ["#8d99ae", "#0f766e", "#0b0d12"]]].forEach(function (k) { k[1].forEach(function (c) { models.push({ kind: k[0], car: true, o: car(k[0], c) }); }); });
  ["#c1121f", "#1456d9", "#0f766e", "#6d28d9"].forEach(function (c) { models.push({ kind: "zem", o: moto("zem", c) }); });
  ["#0b0d12", "#c1121f"].forEach(function (c) { models.push({ kind: "big", o: moto("big", c) }); });
  ["#84cc16", "#f97316", "#2563eb"].forEach(function (c) { models.push({ kind: "cross", o: moto("cross", c) }); });
  var NV = small ? 48 : 80, each = Math.ceil(NV / models.length), place = new THREE.Object3D();
  models.forEach(function (M) {
    var mg = merge(M.o); M.parts = mg.children.map(function (part) { var im = new THREE.InstancedMesh(part.geometry, part.material, each); im.count = 0; im.frustumCulled = false; scene.add(im); return im; }); M.n = 0; M.s = M.o.scale.x;
  });
  var kinds = ["sport", "zem", "sedan", "zem", "suv", "big", "zem", "cross", "sport", "sedan"];
  for (var v = 0; v < NV; v++) {
    var fam = models.filter(function (M) { return M.kind === kinds[v % kinds.length] && M.n < each; });
    if (!fam.length) fam = models.filter(function (M) { return M.n < each; });
    var M = fam[Math.floor(R() * fam.length)];
    var pi = v % 3 === 0 ? v % 16 : 16 + v % 12;
    vehicles.push({ M: M, i: M.n++, P: paths[pi], s: R(), sp: 11 + R() * 8 });
    M.parts.forEach(function (im) { im.count = M.n; });
  }
  function moveVehicles(t) {
    vehicles.forEach(function (c) {
      var P = c.P, d = (c.s * P.L + t * c.sp) % P.L, i = 1;
      while (P.l[i] < d) i++;
      var a = P.p[i - 1], b = P.p[i], k = (d - P.l[i - 1]) / (P.l[i] - P.l[i - 1]);
      place.position.set(a.x + (b.x - a.x) * k, 0.16, a.z + (b.z - a.z) * k);
      place.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); place.scale.setScalar(c.M.s); place.updateMatrix();
      c.M.parts.forEach(function (im) { im.setMatrixAt(c.i, place.matrix); });
    });
    models.forEach(function (M) { M.parts.forEach(function (im) { im.instanceMatrix.needsUpdate = true; }); });
  }
  movers.push(moveVehicles);

  /* ---------- passants (en nombre, très légers) ---------- */
  var NP = small ? 130 : 220, walkers = [];
  function inst(g, m) { var im = new THREE.InstancedMesh(g, m, NP); im.frustumCulled = false; scene.add(im); return im; }
  var body = inst(new THREE.CylinderGeometry(0.16, 0.36, 1.25, 7), new THREE.MeshStandardMaterial()), headI = inst(new THREE.SphereGeometry(0.24, 7, 5), new THREE.MeshStandardMaterial()), top = inst(new THREE.SphereGeometry(0.25, 7, 3, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial());
  var cc = new THREE.Color();
  for (var w = 0; w < NP; w++) {
    var onRing = w < 36;
    walkers.push({ ring: onRing, r: onRing ? 43.6 + R() * 1.8 : 0, a: R() * TAU, l: pick(LINES), side: (R() < 0.5 ? -1 : 1) * (8 + R() * 1.6), ax: R() < 0.5, p: R() * 420 - 210, v: (R() < 0.5 ? -1 : 1) * (1 + R()) });
    if (!onRing && walkers[w].l === 0 && Math.abs(walkers[w].p) < 52) walkers[w].p += 110;
    body.setColorAt(w, cc.set(pick(["#e2571e", "#5b1a8b", "#1d9a6c", "#c81d4a", "#0b3d91", "#f2a900", "#ffffff", "#00a6a6"])));
    headI.setColorAt(w, cc.set(pick(["#6e4128", "#86533a", "#5f3822", "#7a4a2e"])));
    top.setColorAt(w, cc.set(pick(["#111111", "#111111", "#f2a900", "#e8112d", "#0b3d91"])));
  }
  var M4 = new THREE.Matrix4();
  movers.push(function (t) {
    walkers.forEach(function (q, i) {
      var x, z;
      if (q.ring) { var an = q.a + t * q.v / q.r * 0.8; x = Math.cos(an) * q.r; z = Math.sin(an) * q.r; if (q.r < 30 && z > 12 && Math.abs(x) < 9) z = -z; }
      else { var d = ((q.p + t * q.v + 210) % 420 + 420) % 420 - 210; if (q.l === 0 && Math.abs(d) < 46) d = d < 0 ? -46 - (46 + d) : 46 + (46 - d); x = q.ax ? d : q.l + q.side; z = q.ax ? q.l + q.side : d; }
      var bob = Math.abs(Math.sin(t * 5 + i)) * 0.09;
      body.setMatrixAt(i, M4.makeTranslation(x, 0.75 + bob, z)); headI.setMatrixAt(i, M4.makeTranslation(x, 1.6 + bob, z)); top.setMatrixAt(i, M4.makeTranslation(x, 1.66 + bob, z));
    });
    body.instanceMatrix.needsUpdate = headI.instanceMatrix.needsUpdate = top.instanceMatrix.needsUpdate = true;
  });

  scene.add(merge(city));

  /* ---------- ciel et lumière : soir <-> jour ---------- */
  var sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } },
    vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 top,bot;varying vec3 p;void main(){float h=clamp(normalize(p).y*2.2+.15,0.,1.);gl_FragColor=vec4(mix(bot,top,h),1.);\n#include <colorspace_fragment>\n}" }));
  scene.add(sky);
  var hemi = new THREE.HemisphereLight(0xffffff, 0x886655, 1), sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);
  var fill = new THREE.DirectionalLight(0xfff0e0, 0); scene.add(fill, fill.target);
  scene.fog = new THREE.Fog(0xffffff, 340, 720);
  function mix(a, b, k) { return new THREE.Color(a).lerp(new THREE.Color(b), k); }
  function light(day) {
    sky.material.uniforms.top.value.copy(mix("#0a1446", "#3f8fe8", day));
    sky.material.uniforms.bot.value.copy(mix("#c9685f", "#d6ebfa", day));
    scene.fog.color.copy(sky.material.uniforms.bot.value);
    hemi.color.copy(mix("#8fa2ff", "#e6f2ff", day)); hemi.groundColor.copy(mix("#6a3a30", "#b08262", day)); hemi.intensity = 1.35 + day * 0.15;
    sun.color.copy(mix("#ff9a4d", "#fff4de", day)); sun.intensity = 1.9 + day * 0.9;
    night.forEach(function (n) { n.m.emissiveIntensity = n.k * (1 - day); });
    renderer.toneMappingExposure = 1.02;
  }
  var shadowKey = "";
  function shadows(center, size) {
    var key = size + ":" + center.z; if (key !== shadowKey) { shadowKey = key; renderer.shadowMap.needsUpdate = true; }
    var s = sun.shadow.camera; s.left = s.bottom = -size; s.right = s.top = size; s.near = 1; s.far = 900; s.updateProjectionMatrix();
    sun.target.position.copy(center); sun.position.set(center.x - 160, 170, center.z + 190);
  }

  /* ---------- caméra ---------- */
  var narrow = false;
  function wide(angle) {
    var dist = narrow ? 345 : 235, h = narrow ? 300 : 172;
    camera.fov = 36; camera.position.set(Math.sin(angle) * dist, h, Math.cos(angle) * dist); camera.lookAt(0, narrow ? -18 : 0, 0);
    scene.fog.near = narrow ? 500 : 340; scene.fog.far = narrow ? 920 : 720;
    shadows(V(0, 0, 0), 230); fill.intensity = 0;
  }
  function close(k) {
    camera.fov = narrow ? 54 : 30; var x = Math.sin(k * 0.55) * 2.6;
    camera.position.set(x, narrow ? 4.2 : 3.5, ZH + (narrow ? 15.5 : 11.6)); camera.lookAt(x * 0.25, 2.05, ZH);
    shadows(V(0, 0, ZH), 14); fill.position.set(6, 8, ZH + 12); fill.target.position.set(0, 2, ZH); fill.intensity = 0.9;
  }
  function fly(angle, p, x) {
    wide(angle); var p0 = camera.position.clone(), f0 = camera.fov, l0 = V(0, narrow ? -18 : 0, 0);
    close(x); var p1 = camera.position.clone(), f1 = camera.fov;
    var k = p * p * (3 - 2 * p);
    camera.position.lerpVectors(p0, p1, k); camera.fov = f0 + (f1 - f0) * k;
    camera.lookAt(l0.lerp(V(x * 0.25, 2.05, ZH), Math.min(1, k * 1.4)));
    if (k < 0.75) shadows(V(0, 0, 0), 230);
    fill.intensity = 0.9 * k;
  }
  function size() {
    var W = host.clientWidth || 800, H = host.clientHeight || 500; narrow = W / H < 1;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  function draw(t, day, shot, arg) {
    movers.forEach(function (f) { f(t); }); light(day);
    if (shot === "fly") fly(arg[0], arg[1], arg[2]); else if (shot === "wide") wide(arg); else close(arg);
    if (shot === "portrait") { camera.fov = 14; camera.position.set(0.5, 3.0, ZH + 10.5); camera.lookAt(0, 2.45, ZH + 0.5); fill.intensity = 1.1; }
    folk.visible = shot !== "wide" && !(shot === "fly" && arg[1] < 0.35);
    if (folk.visible) renderer.shadowMap.needsUpdate = true;
    title.style.opacity = shot === "wide" ? 1 : shot === "fly" ? Math.max(0, 1 - arg[1] * 3) : 0;
    camera.updateProjectionMatrix(); sky.position.copy(camera.position); renderer.render(scene, camera);
  }
  size();
  var TOUR = 40, clock = 0, prev = 0, raf = 0, running = false, visible = true, slow = 0, lost = false;
  function step(t) {
    var n = Math.floor(t / TOUR), u = (t % TOUR) / TOUR, k = Math.min(1, u / 0.12), day = n % 2 ? k : (n ? 1 - k : 0);
    /* descente (face à l'avenue), gros plan, remontée */
    var p = Math.max(0, Math.min(1, (u - 0.66) / 0.09, (0.96 - u) / 0.09)), angle = (u - 0.8) * TAU;
    if (p <= 0) draw(t, day, "wide", angle); else draw(t, day, "fly", [p < 1 ? angle * (1 - p * p) : 0, p, (u - 0.81) * 14]);
  }
  function frozen() { draw(3, 0, "wide", 0.55); }
  function loop(ts) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (ts - prev < 31) return;
    var dt = prev ? Math.min((ts - prev) / 1000, 0.1) : 0; prev = ts; clock += dt;
    var t0 = performance.now(); step(clock);
    /* téléphone trop lent : on allège, puis on fige */
    if (performance.now() - t0 > 55) slow++; else if (slow > 0) slow--;
    if (slow > 30) {
      slow = 0;
      if (renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); size(); }
      else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; }); }
      else { still = true; pause(); frozen(); }
    }
  }
  function play() {
    if (lost || !host.clientWidth) return;
    if (still) { size(); frozen(); return; }
    if (!running && visible && !document.hidden) { running = true; prev = 0; raf = requestAnimationFrame(loop); }
  }
  function pause() { running = false; if (raf) cancelAnimationFrame(raf); }
  function resized() { if (!host.clientWidth) return; size(); renderer.shadowMap.needsUpdate = true; if (still) frozen(); }
  renderer.domElement.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; pause(); });
  renderer.domElement.addEventListener("webglcontextrestored", function () { lost = false; renderer.shadowMap.needsUpdate = true; play(); });
  window.__city = { draw: draw, step: step, info: function () { return renderer.info.render; }, running: function () { return running; } };
  if (window.__preview) return;
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) { resized(); play(); } else pause(); }, { threshold: 0.02 }).observe(host);
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); else play(); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resized, 200); });
  play();
  }

  /* la 3D ne se charge que lorsque la ville approche de l'écran */
  var asked = false;
  function go() {
    if (asked) return; asked = true;
    start().catch(function (e) { console.warn("city3d", e && e.stack || e); var c = host.querySelector("canvas"); if (c) c.remove(); });
  }
  if (window.__preview || !window.IntersectionObserver) go();
  else {
    var near = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { near.disconnect(); go(); } }, { rootMargin: "500px" });
    near.observe(host);
  }
})();
