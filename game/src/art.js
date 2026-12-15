// Hand-drawn vector painting: backdrops and every object kind.
// One flat, ink-outlined style unites both twin panels.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
  function tri(ctx, x1, y1, x2, y2, x3, y3) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  }
  function fillStroke(ctx, fill, ink, width) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = width || 2.4; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function line(ctx, x1, y1, x2, y2, colour, width) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = colour; ctx.lineWidth = width || 2.4; ctx.lineCap = 'round'; ctx.stroke();
  }
  function starPath(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // ---- backdrop: sky, sun/moon, far silhouette, ground with texture ----
  function paintBackdrop(ctx, scene, seedSalt) {
    var W = 560, H = 500;
    var grad = ctx.createLinearGradient(0, 0, 0, 340);
    grad.addColorStop(0, scene.sky[0]);
    grad.addColorStop(1, scene.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Sun or moon with a soft halo ring.
    var sx = 84, sy = 74;
    circ(ctx, sx, sy, 44); fillStroke(ctx, 'rgba(255,244,200,0.35)', null);
    circ(ctx, sx, sy, 30); fillStroke(ctx, scene.sun, scene.ink, 2.2);
    if (scene.night) {
      circ(ctx, sx + 14, sy - 8, 24); fillStroke(ctx, scene.sky[0], null);
      circ(ctx, sx - 8, sy + 10, 4); fillStroke(ctx, 'rgba(120,110,90,0.5)', null);
    } else {
      for (var ray = 0; ray < 8; ray++) {
        var a = ray * Math.PI / 4 + 0.4;
        line(ctx, sx + Math.cos(a) * 38, sy + Math.sin(a) * 38,
          sx + Math.cos(a) * 50, sy + Math.sin(a) * 50, '#e8a13a', 3.4);
      }
    }

    // Far silhouette band, shaped by the backdrop kind.
    ctx.fillStyle = scene.far;
    ctx.beginPath();
    ctx.moveTo(0, 338);
    var rng = Twin.rng.makeRng('far-' + scene.name + (seedSalt || ''));
    if (scene.backdrop === 'town' || scene.backdrop === 'station' || scene.backdrop === 'night') {
      var x = 0;
      while (x < W) {
        var bw = rng.range(42, 78), bh = rng.range(56, 128);
        ctx.lineTo(x, 338 - bh); ctx.lineTo(x + bw * 0.5, 338 - bh - rng.range(10, 30));
        ctx.lineTo(x + bw, 338 - bh); x += bw;
      }
    } else if (scene.backdrop === 'hall' || scene.backdrop === 'library') {
      for (var arch = 0; arch < 5; arch++) {
        var ax = 20 + arch * 112;
        ctx.lineTo(ax, 210); ctx.quadraticCurveTo(ax + 46, 150, ax + 92, 210);
        ctx.lineTo(ax + 92, 338); ctx.lineTo(ax + 104, 338);
      }
    } else {
      for (var hill = 0; hill <= 8; hill++) {
        ctx.lineTo(hill * 70, 338 - 52 - Math.abs(Math.sin(hill * 1.7)) * 78 - rng.range(0, 18));
      }
    }
    ctx.lineTo(W, 338); ctx.closePath();
    ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;

    // Ground / water / floor.
    var gGrad = ctx.createLinearGradient(0, 330, 0, H);
    gGrad.addColorStop(0, scene.ground);
    gGrad.addColorStop(1, scene.ground2);
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, 330, W, H - 330);
    line(ctx, 0, 330, W, 330, scene.ink, 2.6);

    var tex = Twin.rng.makeRng('tex-' + scene.name);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    for (var t = 0; t < 30; t++) {
      var tx = tex.range(8, 540), ty = tex.range(348, 488), tw = tex.range(14, 44);
      ctx.beginPath();
      if (scene.backdrop === 'sea') {
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + tw / 2, ty - 5, tx + tw, ty);
      } else {
        ctx.moveTo(tx, ty); ctx.lineTo(tx + tw, ty);
      }
      ctx.stroke();
    }
    if (scene.backdrop === 'sea') {
      // Distant sailboats and a plank pier the props can stand on.
      [[150, 318], [392, 310], [502, 322]].forEach(function (boat) {
        tri(ctx, boat[0], boat[1] - 34, boat[0], boat[1] - 4, boat[0] + 22, boat[1] - 4);
        fillStroke(ctx, 'rgba(253,246,227,0.9)', scene.ink, 1.6);
        line(ctx, boat[0] - 16, boat[1], boat[0] + 26, boat[1], scene.ink, 4);
      });
      ctx.fillStyle = '#8a6d4f';
      ctx.fillRect(0, 404, W, 20);
      line(ctx, 0, 404, W, 404, scene.ink, 2.6);
      line(ctx, 0, 424, W, 424, scene.ink, 2.6);
      for (var plank2 = 0; plank2 < 12; plank2++) {
        line(ctx, plank2 * 48 + 10, 404, plank2 * 48 + 10, 424, 'rgba(60,40,24,0.55)', 2.4);
      }
    }
    if (scene.backdrop === 'station') {
      line(ctx, 0, 446, W, 446, '#5a5348', 5);
      line(ctx, 0, 462, W, 462, '#5a5348', 5);
      for (var tie = 0; tie < 14; tie++) line(ctx, tie * 42 + 8, 440, tie * 42 + 8, 468, '#6d5a44', 6);
    }
    if (scene.backdrop === 'library' || scene.backdrop === 'hall') {
      for (var plank = 0; plank < 7; plank++) line(ctx, 0, 352 + plank * 22, W, 352 + plank * 22, 'rgba(60,40,24,0.35)', 2);
    }
  }

  // ---- shared building parts ----
  function paintWindows(ctx, el, ink, top, rows) {
    var n = Math.max(1, el.count);
    var cols = Math.ceil(n / rows);
    var ww = Math.min(20, (el.w - 24) / cols - 6);
    for (var i = 0; i < n; i++) {
      var col = i % cols, row = Math.floor(i / cols);
      var x = el.x - el.w / 2 + 14 + col * ((el.w - 28) / cols);
      var y = top + row * 40;
      rr(ctx, x, y, ww, 26, 4);
      fillStroke(ctx, i % 2 ? '#ffe9a8' : '#bfe0ea', ink, 2);
      line(ctx, x + ww / 2, y, x + ww / 2, y + 26, ink, 1.4);
    }
  }
  function paintRoof(ctx, el, ink) {
    var x = el.x, y = el.y - el.h / 2;
    tri(ctx, x - el.w / 2 - 8, y + 34, x + el.w / 2 + 8, y + 34, x, y - 6);
    fillStroke(ctx, el.c2, ink, 2.6);
    line(ctx, x - el.w / 4, y + 20, x + el.w / 4, y + 20, 'rgba(0,0,0,0.22)', 3);
    rr(ctx, x + el.w / 4, y - 2, 13, 24, 2); fillStroke(ctx, '#a89e8c', ink, 2);
  }
  function paintDoor(ctx, el, ink) {
    var base = el.y + el.h / 2;
    rr(ctx, el.x - 13, base - 46, 26, 46, 9);
    fillStroke(ctx, el.c2, ink, 2.4);
    circ(ctx, el.x + 7, base - 22, 3); fillStroke(ctx, '#f4d58d', ink, 1.4);
  }
  function paintAwning(ctx, el, ink, y) {
    var stripes = 6, w = el.w + 14, x0 = el.x - w / 2;
    for (var i = 0; i < stripes; i++) {
      ctx.beginPath();
      ctx.moveTo(x0 + (w / stripes) * i, y);
      ctx.lineTo(x0 + (w / stripes) * (i + 1), y);
      ctx.lineTo(x0 + (w / stripes) * (i + 1) - 4, y + 22);
      ctx.lineTo(x0 + (w / stripes) * i + 4, y + 22);
      ctx.closePath();
      fillStroke(ctx, i % 2 ? '#fdf6e3' : el.c2, ink, 1.6);
    }
  }

  // ---- structure painters (el.x/el.y are the centre) ----
  var STRUCTURES = {
    house: function (ctx, el, scene) {
      rr(ctx, el.x - el.w / 2, el.y - el.h / 2 + 30, el.w, el.h - 30, 4);
      fillStroke(ctx, el.c, scene.ink, 2.6);
      paintRoof(ctx, el, scene.ink);
      paintWindows(ctx, el, scene.ink, el.y - el.h / 2 + 48, 2);
      paintDoor(ctx, el, scene.ink);
    },
    shop: function (ctx, el, scene) {
      rr(ctx, el.x - el.w / 2, el.y - el.h / 2 + 26, el.w, el.h - 26, 4);
      fillStroke(ctx, el.c, scene.ink, 2.6);
      rr(ctx, el.x - el.w / 2 + 6, el.y - el.h / 2 + 6, el.w - 12, 24, 4);
      fillStroke(ctx, el.c2, scene.ink, 2.2);
      for (var s = 0; s < 3; s++) starPath(ctx, el.x - 22 + s * 22, el.y - el.h / 2 + 18, 7);
      ctx.fillStyle = '#fdf6e3'; ctx.fill();
      paintAwning(ctx, el, scene.ink, el.y - 6);
      rr(ctx, el.x - el.w / 2 + 10, el.y + 20, el.w - 20, el.h / 2 - 26, 3);
      fillStroke(ctx, '#bfe0ea', scene.ink, 2.2);
      for (var jar = 0; jar < el.count + 2; jar++) {
        var jx = el.x - el.w / 2 + 20 + jar * ((el.w - 36) / (el.count + 1));
        rr(ctx, jx, el.y + el.h / 2 - 34, 13, 20, 3);
        fillStroke(ctx, Twin.scenes.PROP_COLORS[jar % 10], scene.ink, 1.6);
      }
    },
    stall: function (ctx, el, scene) {
      var top = el.y - el.h / 2, base = el.y + el.h / 2;
      line(ctx, el.x - el.w / 2 + 6, top + 30, el.x - el.w / 2 + 6, base, scene.ink, 5);
      line(ctx, el.x + el.w / 2 - 6, top + 30, el.x + el.w / 2 - 6, base, scene.ink, 5);
      var stripes = 5 + (el.count % 3);
      for (var i = 0; i < stripes; i++) {
        var x0 = el.x - el.w / 2 - 8 + ((el.w + 16) / stripes) * i;
        ctx.beginPath();
        ctx.moveTo(el.x, top);
        ctx.lineTo(x0, top + 42);
        ctx.lineTo(x0 + (el.w + 16) / stripes, top + 42);
        ctx.closePath();
        fillStroke(ctx, i % 2 ? '#fdf6e3' : el.c2, scene.ink, 1.8);
      }
      rr(ctx, el.x - el.w / 2, base - 52, el.w, 52, 4);
      fillStroke(ctx, '#a8794f', scene.ink, 2.6);
      for (var crate = 0; crate < 3; crate++) {
        var cx = el.x - el.w / 2 + 8 + crate * (el.w / 3);
        rr(ctx, cx, base - 78, el.w / 3 - 12, 28, 3);
        fillStroke(ctx, Twin.scenes.PROP_COLORS[(crate + el.variant) % 10], scene.ink, 2);
        for (var fruit = 0; fruit < 3; fruit++) {
          circ(ctx, cx + 10 + fruit * 11, base - 80, 6);
          fillStroke(ctx, Twin.scenes.PROP_COLORS[(crate * 3 + fruit + 2) % 10], scene.ink, 1.4);
        }
      }
    },
    dome: function (ctx, el, scene) {
      rr(ctx, el.x - el.w / 2, el.y, el.w, el.h / 2, 4);
      fillStroke(ctx, el.c, scene.ink, 2.6);
      ctx.beginPath();
      ctx.arc(el.x, el.y + 4, el.w / 2, Math.PI, 0);
      ctx.closePath();
      fillStroke(ctx, el.c2, scene.ink, 2.6);
      line(ctx, el.x, el.y + 4 - el.w / 2, el.x + 30, el.y - el.w / 2 - 22, scene.ink, 7);
      circ(ctx, el.x + 32, el.y - el.w / 2 - 24, 7); fillStroke(ctx, '#e0a458', scene.ink, 2);
      paintWindows(ctx, el, scene.ink, el.y + 14, 1);
      paintDoor(ctx, el, scene.ink);
    },
    tower: function (ctx, el, scene) {
      rr(ctx, el.x - el.w / 2, el.y - el.h / 2 + 44, el.w, el.h - 44, 4);
      fillStroke(ctx, el.c, scene.ink, 2.6);
      tri(ctx, el.x - el.w / 2 - 8, el.y - el.h / 2 + 48, el.x + el.w / 2 + 8, el.y - el.h / 2 + 48, el.x, el.y - el.h / 2 - 8);
      fillStroke(ctx, el.c2, scene.ink, 2.6);
      circ(ctx, el.x, el.y - el.h / 2 + 82, 21);
      fillStroke(ctx, '#fdf6e3', scene.ink, 2.6);
      line(ctx, el.x, el.y - el.h / 2 + 82, el.x, el.y - el.h / 2 + 68, scene.ink, 3);
      line(ctx, el.x, el.y - el.h / 2 + 82, el.x + 12, el.y - el.h / 2 + 88, scene.ink, 3);
      paintWindows(ctx, el, scene.ink, el.y - 6, 2);
      paintDoor(ctx, el, scene.ink);
    },
    lighthouse: function (ctx, el, scene) {
      var top = el.y - el.h / 2, base = el.y + el.h / 2;
      var bands = 3 + el.count;
      for (var i = 0; i < bands; i++) {
        var y0 = top + 40 + (base - top - 40) * (i / bands);
        var y1 = top + 40 + (base - top - 40) * ((i + 1) / bands);
        var w0 = el.w / 2 - 8 + 10 * (i / bands), w1 = el.w / 2 - 8 + 10 * ((i + 1) / bands);
        ctx.beginPath();
        ctx.moveTo(el.x - w0, y0); ctx.lineTo(el.x + w0, y0);
        ctx.lineTo(el.x + w1, y1); ctx.lineTo(el.x - w1, y1);
        ctx.closePath();
        fillStroke(ctx, i % 2 ? '#fdf6e3' : '#c0392b', scene.ink, 2.2);
      }
      rr(ctx, el.x - 20, top + 12, 40, 30, 4); fillStroke(ctx, '#ffe9a8', scene.ink, 2.6);
      tri(ctx, el.x - 26, top + 14, el.x + 26, top + 14, el.x, top - 14);
      fillStroke(ctx, scene.ink, scene.ink, 2);
      ctx.globalAlpha = 0.16;
      tri(ctx, el.x + 18, top + 26, el.x + 150, top - 6, el.x + 150, top + 62);
      ctx.fillStyle = '#ffe9a8'; ctx.fill();
      ctx.globalAlpha = 1;
      paintDoor(ctx, el, scene.ink);
    },
    carriage: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      rr(ctx, el.x - el.w / 2, el.y - el.h / 2 + 34, el.w, el.h - 64, 8);
      fillStroke(ctx, el.c2, scene.ink, 2.8);
      rr(ctx, el.x - el.w / 2 - 4, el.y - el.h / 2 + 22, el.w + 8, 18, 8);
      fillStroke(ctx, scene.ink, scene.ink, 2);
      paintWindows(ctx, el, scene.ink, el.y - el.h / 2 + 52, 1);
      line(ctx, el.x - el.w / 2, base - 34, el.x + el.w / 2, base - 34, '#f4d58d', 4);
      [-0.32, 0.32].forEach(function (f) {
        circ(ctx, el.x + el.w * f, base - 14, 14);
        fillStroke(ctx, '#3a3a3a', scene.ink, 2.4);
        circ(ctx, el.x + el.w * f, base - 14, 5);
        fillStroke(ctx, '#c8c8c8', scene.ink, 1.6);
      });
    },
    glasshouse: function (ctx, el, scene) {
      var top = el.y - el.h / 2, base = el.y + el.h / 2;
      ctx.beginPath();
      ctx.moveTo(el.x - el.w / 2, base);
      ctx.lineTo(el.x - el.w / 2, el.y);
      ctx.quadraticCurveTo(el.x, top - 14, el.x + el.w / 2, el.y);
      ctx.lineTo(el.x + el.w / 2, base);
      ctx.closePath();
      fillStroke(ctx, 'rgba(191,224,234,0.75)', scene.ink, 2.6);
      for (var pane = 1; pane < el.count + 2; pane++) {
        var px = el.x - el.w / 2 + (el.w / (el.count + 2)) * pane;
        line(ctx, px, el.y - 18, px, base, 'rgba(38,64,52,0.55)', 2);
      }
      // Palm silhouettes inside the glass.
      line(ctx, el.x - 16, base, el.x - 10, el.y + 6, '#4c6448', 5);
      for (var frond = 0; frond < 5; frond++) {
        var a = Math.PI * (0.08 + frond * 0.2);
        ctx.beginPath();
        ctx.moveTo(el.x - 10, el.y + 6);
        ctx.quadraticCurveTo(el.x - 10 - Math.cos(a) * 26, el.y - 16 - Math.sin(a) * 12,
          el.x - 10 - Math.cos(a) * 40, el.y + 8 - Math.sin(a) * 22);
        ctx.strokeStyle = '#5d8a4a'; ctx.lineWidth = 4; ctx.stroke();
      }
      rr(ctx, el.x - el.w / 2, base - 16, el.w, 16, 3);
      fillStroke(ctx, '#a8794f', scene.ink, 2.2);
    },
    tent: function (ctx, el, scene) {
      var top = el.y - el.h / 2 + 18, base = el.y + el.h / 2;
      tri(ctx, el.x - el.w / 2 - 8, base, el.x + el.w / 2 + 8, base, el.x, top);
      fillStroke(ctx, el.c, scene.ink, 2.8);
      tri(ctx, el.x - 22, base, el.x + 22, base, el.x, top + 44);
      fillStroke(ctx, el.c2, scene.ink, 2.2);
      line(ctx, el.x, top, el.x, top - 24, scene.ink, 3);
      tri(ctx, el.x, top - 24, el.x + 26, top - 17, el.x, top - 10);
      fillStroke(ctx, '#c7502e', scene.ink, 1.8);
      line(ctx, el.x - el.w / 2 - 8, base, el.x - el.w / 2 - 22, base + 4, scene.ink, 2);
      line(ctx, el.x + el.w / 2 + 8, base, el.x + el.w / 2 + 22, base + 4, scene.ink, 2);
    },
    tank: function (ctx, el, scene) {
      var top = el.y - el.h / 2 + 16, base = el.y + el.h / 2;
      rr(ctx, el.x - el.w / 2, top, el.w, base - top - 18, 8);
      fillStroke(ctx, 'rgba(127,195,208,0.8)', scene.ink, 2.8);
      rr(ctx, el.x - el.w / 2 - 4, top - 12, el.w + 8, 16, 5);
      fillStroke(ctx, el.c2, scene.ink, 2.4);
      rr(ctx, el.x - el.w / 2 - 4, base - 18, el.w + 8, 18, 4);
      fillStroke(ctx, '#6d5a44', scene.ink, 2.4);
      var fishRng = Twin.rng.makeRng('tank' + el.id + el.count);
      for (var f = 0; f < el.count + 2; f++) {
        var fx = el.x - el.w / 2 + 16 + fishRng.range(0, el.w - 34);
        var fy = top + 26 + fishRng.range(0, base - top - 70);
        paintFish(ctx, fx, fy, 26, Twin.scenes.PROP_COLORS[f % 10], scene.ink, f % 2 === 0);
      }
      for (var weed = 0; weed < 3; weed++) {
        var wx = el.x - el.w / 2 + 14 + weed * (el.w / 3);
        ctx.beginPath(); ctx.moveTo(wx, base - 18);
        ctx.quadraticCurveTo(wx + 8, base - 52, wx - 4, base - 78);
        ctx.strokeStyle = '#3e7d5a'; ctx.lineWidth = 5; ctx.stroke();
      }
      for (var bubble = 0; bubble < 5; bubble++) {
        circ(ctx, el.x + el.w / 2 - 14 - bubble * 4, top + 24 + bubble * 16, 3.4);
        fillStroke(ctx, 'rgba(255,255,255,0.75)', null);
      }
    },
    shelf: function (ctx, el, scene) {
      var top = el.y - el.h / 2 + 12, base = el.y + el.h / 2;
      rr(ctx, el.x - el.w / 2, top, el.w, base - top, 4);
      fillStroke(ctx, '#7a5a3e', scene.ink, 2.8);
      var rows = 4;
      for (var row = 0; row < rows; row++) {
        var shelfY = top + 14 + row * ((base - top - 20) / rows);
        var books = el.count + 4;
        for (var b = 0; b < books; b++) {
          var bw = (el.w - 20) / books;
          var bh = (base - top - 20) / rows - 12 - ((b * 7 + row * 3) % 5);
          rr(ctx, el.x - el.w / 2 + 10 + b * bw, shelfY + ((base - top - 20) / rows - 8 - bh), bw - 3, bh, 2);
          fillStroke(ctx, Twin.scenes.PROP_COLORS[(b + row * 3 + el.variant) % 10], scene.ink, 1.3);
        }
        line(ctx, el.x - el.w / 2 + 6, shelfY + (base - top - 20) / rows - 6,
          el.x + el.w / 2 - 6, shelfY + (base - top - 20) / rows - 6, '#5d4630', 4);
      }
    },
    barn: function (ctx, el, scene) {
      var top = el.y - el.h / 2, base = el.y + el.h / 2;
      rr(ctx, el.x - el.w / 2, top + 44, el.w, el.h - 44, 4);
      fillStroke(ctx, el.c, scene.ink, 2.8);
      ctx.beginPath();
      ctx.moveTo(el.x - el.w / 2 - 8, top + 48);
      ctx.lineTo(el.x - el.w / 4, top + 12);
      ctx.lineTo(el.x + el.w / 4, top + 12);
      ctx.lineTo(el.x + el.w / 2 + 8, top + 48);
      ctx.closePath();
      fillStroke(ctx, el.c2, scene.ink, 2.8);
      rr(ctx, el.x - 24, base - 62, 48, 62, 3);
      fillStroke(ctx, '#f0e6d2', scene.ink, 2.6);
      line(ctx, el.x - 24, base - 62, el.x + 24, base, scene.ink, 3);
      line(ctx, el.x + 24, base - 62, el.x - 24, base, scene.ink, 3);
      rr(ctx, el.x - 14, top + 52, 28, 26, 3);
      fillStroke(ctx, '#ffe9a8', scene.ink, 2.2);
      paintWindows(ctx, el, scene.ink, top + 92, 1);
    }
  };

  function paintFish(ctx, x, y, w, colour, ink, facingRight) {
    ctx.save();
    ctx.translate(x, y);
    if (!facingRight) ctx.scale(-1, 1);
    ell(ctx, 0, 0, w / 2, w / 4.4);
    fillStroke(ctx, colour, ink, 2);
    tri(ctx, -w / 2 + 2, 0, -w / 2 - w / 3.4, -w / 4, -w / 2 - w / 3.4, w / 4);
    fillStroke(ctx, colour, ink, 2);
    circ(ctx, w / 4.4, -2, 2.6); fillStroke(ctx, ink, null);
    ctx.restore();
  }

  // ---- prop painters ----
  var PROPS = {
    tree: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      rr(ctx, el.x - 6, base - el.h * 0.42, 12, el.h * 0.42, 4);
      fillStroke(ctx, '#7a5a3e', scene.ink, 2.2);
      [[0, -0.78, 0.42], [-0.3, -0.58, 0.32], [0.3, -0.58, 0.32], [0, -0.44, 0.36]].forEach(function (blob) {
        circ(ctx, el.x + blob[0] * el.w, base + blob[1] * el.h, blob[2] * el.w);
        fillStroke(ctx, el.c, scene.ink, 2.4);
      });
      for (var fruit = 0; fruit < el.count; fruit++) {
        circ(ctx, el.x + Math.sin(fruit * 2.4 + el.variant) * el.w * 0.3,
          base - el.h * (0.5 + (fruit % 3) * 0.14), 4.6);
        fillStroke(ctx, '#c0392b', scene.ink, 1.2);
      }
    },
    lamp: function (ctx, el, scene) {
      var base = el.y + el.h / 2, top = el.y - el.h / 2;
      line(ctx, el.x, base, el.x, top + 22, scene.ink, 5);
      line(ctx, el.x - 12, base, el.x + 12, base, scene.ink, 5);
      circ(ctx, el.x, top + 14, 17); fillStroke(ctx, 'rgba(255,233,168,0.4)', null);
      rr(ctx, el.x - 11, top, 22, 28, 5); fillStroke(ctx, '#ffe9a8', scene.ink, 2.4);
      tri(ctx, el.x - 15, top + 2, el.x + 15, top + 2, el.x, top - 13);
      fillStroke(ctx, scene.ink, scene.ink, 2);
    },
    lantern: function (ctx, el, scene) {
      var base = el.y + el.h / 2, top = el.y - el.h / 2;
      line(ctx, el.x, base, el.x, top + 30, scene.ink, 4);
      circ(ctx, el.x, top + 16, 24); fillStroke(ctx, 'rgba(255,190,90,0.35)', null);
      ell(ctx, el.x, top + 16, 15, 19); fillStroke(ctx, el.c, scene.ink, 2.4);
      line(ctx, el.x - 15, top + 16, el.x + 15, top + 16, 'rgba(0,0,0,0.3)', 2);
      line(ctx, el.x, top - 3, el.x, top + 35, 'rgba(0,0,0,0.3)', 2);
      rr(ctx, el.x - 8, top - 8, 16, 7, 2); fillStroke(ctx, scene.ink, scene.ink, 1.6);
    },
    crate: function (ctx, el, scene) {
      rr(ctx, el.x - el.w / 2, el.y - el.h / 2, el.w, el.h, 4);
      fillStroke(ctx, '#c49a68', scene.ink, 2.6);
      line(ctx, el.x - el.w / 2, el.y - el.h / 6, el.x + el.w / 2, el.y - el.h / 6, '#9a7648', 3);
      line(ctx, el.x - el.w / 2, el.y + el.h / 6, el.x + el.w / 2, el.y + el.h / 6, '#9a7648', 3);
      line(ctx, el.x - el.w / 2, el.y - el.h / 2, el.x + el.w / 2, el.y + el.h / 2, 'rgba(120,88,50,0.6)', 3);
      for (var i = 0; i < el.count; i++) {
        circ(ctx, el.x - el.w / 2 + 11 + i * ((el.w - 20) / Math.max(1, el.count - 1 || 1)), el.y - el.h / 2 - 3, 6.4);
        fillStroke(ctx, el.c, scene.ink, 1.6);
      }
    },
    barrel: function (ctx, el, scene) {
      var top = el.y - el.h / 2, base = el.y + el.h / 2;
      ctx.beginPath();
      ctx.moveTo(el.x - el.w / 2 + 5, top);
      ctx.quadraticCurveTo(el.x - el.w / 2 - 5, el.y, el.x - el.w / 2 + 5, base);
      ctx.lineTo(el.x + el.w / 2 - 5, base);
      ctx.quadraticCurveTo(el.x + el.w / 2 + 5, el.y, el.x + el.w / 2 - 5, top);
      ctx.closePath();
      fillStroke(ctx, el.c, scene.ink, 2.6);
      ell(ctx, el.x, top + 2, el.w / 2 - 5, 7); fillStroke(ctx, '#e8dcc0', scene.ink, 2);
      line(ctx, el.x - el.w / 2 - 2, el.y - el.h / 5, el.x + el.w / 2 + 2, el.y - el.h / 5, scene.ink, 3.4);
      line(ctx, el.x - el.w / 2 - 2, el.y + el.h / 5, el.x + el.w / 2 + 2, el.y + el.h / 5, scene.ink, 3.4);
    },
    plant: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      tri(ctx, el.x - el.w * 0.32, base, el.x + el.w * 0.32, base, el.x + el.w * 0.22, base - el.h * 0.34);
      ctx.lineTo(el.x - el.w * 0.22, base - el.h * 0.34); ctx.closePath();
      fillStroke(ctx, '#b5502f', scene.ink, 2.4);
      for (var leaf = 0; leaf < 6; leaf++) {
        var a = -Math.PI / 2 + (leaf - 2.5) * 0.42;
        ctx.beginPath();
        ctx.moveTo(el.x, base - el.h * 0.32);
        ctx.quadraticCurveTo(el.x + Math.cos(a) * el.w * 0.4, base - el.h * 0.32 + Math.sin(a) * el.h * 0.42,
          el.x + Math.cos(a) * el.w * 0.52, base - el.h * 0.32 + Math.sin(a) * el.h * 0.62);
        ctx.strokeStyle = '#4c7d4a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
      }
      for (var bloom = 0; bloom < Math.min(el.count, 4); bloom++) {
        circ(ctx, el.x + Math.sin(bloom * 2.1 + el.variant) * el.w * 0.34,
          base - el.h * (0.66 + (bloom % 2) * 0.16), 5.4);
        fillStroke(ctx, el.c, scene.ink, 1.4);
      }
    },
    pot: function (ctx, el, scene) { PROPS.plant(ctx, el, scene); },
    sign: function (ctx, el, scene) {
      var base = el.y + el.h / 2, top = el.y - el.h / 2;
      line(ctx, el.x - el.w * 0.3, base, el.x - el.w * 0.3, top, scene.ink, 5);
      var dir = el.flip ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(el.x - el.w * 0.3, top + 4);
      ctx.lineTo(el.x + dir * el.w * 0.62, top + 4);
      ctx.lineTo(el.x + dir * el.w * 0.82, top + 17);
      ctx.lineTo(el.x + dir * el.w * 0.62, top + 30);
      ctx.lineTo(el.x - el.w * 0.3, top + 30);
      ctx.closePath();
      fillStroke(ctx, el.c, scene.ink, 2.6);
      starPath(ctx, el.x + dir * el.w * 0.22, top + 17, 8);
      ctx.fillStyle = '#fdf6e3'; ctx.fill();
      rr(ctx, el.x - el.w * 0.3, base - 8, el.w * 0.6, 8, 3);
      fillStroke(ctx, scene.ink, scene.ink, 1.6);
    },
    boat: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      ctx.save(); ctx.translate(el.x, el.y); if (el.flip) ctx.scale(-1, 1);
      ctx.beginPath();
      ctx.moveTo(-el.w / 2, el.h * 0.18);
      ctx.lineTo(el.w / 2, el.h * 0.18);
      ctx.lineTo(el.w * 0.34, el.h / 2);
      ctx.lineTo(-el.w * 0.34, el.h / 2);
      ctx.closePath();
      fillStroke(ctx, el.c, scene.ink, 2.8);
      line(ctx, -el.w / 2, el.h * 0.18, el.w / 2, el.h * 0.18, '#f4d58d', 4);
      line(ctx, 0, el.h * 0.18, 0, -el.h / 2, scene.ink, 4.4);
      tri(ctx, 3, -el.h / 2 + 4, 3, el.h * 0.1, el.w * 0.4, el.h * 0.1);
      fillStroke(ctx, '#fdf6e3', scene.ink, 2.4);
      tri(ctx, -3, -el.h / 2 + 12, -3, el.h * 0.1, -el.w * 0.3, el.h * 0.1);
      fillStroke(ctx, el.c2, scene.ink, 2.2);
      tri(ctx, 0, -el.h / 2, 22, -el.h / 2 + 6, 0, -el.h / 2 + 12);
      fillStroke(ctx, '#c0392b', scene.ink, 1.6);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(el.x - el.w / 2, base + 6);
      ctx.quadraticCurveTo(el.x, base + 13, el.x + el.w / 2, base + 6);
      ctx.stroke();
    },
    cat: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      ctx.save(); ctx.translate(el.x, base); if (el.flip) ctx.scale(-1, 1);
      ell(ctx, 0, -el.h * 0.32, el.w * 0.42, el.h * 0.34);
      fillStroke(ctx, el.c, scene.ink, 2.6);
      circ(ctx, el.w * 0.34, -el.h * 0.72, el.w * 0.24);
      fillStroke(ctx, el.c, scene.ink, 2.6);
      tri(ctx, el.w * 0.18, -el.h * 0.9, el.w * 0.26, -el.h * 1.12, el.w * 0.36, -el.h * 0.92);
      fillStroke(ctx, el.c, scene.ink, 2);
      tri(ctx, el.w * 0.4, -el.h * 0.94, el.w * 0.54, -el.h * 1.1, el.w * 0.56, -el.h * 0.86);
      fillStroke(ctx, el.c, scene.ink, 2);
      ctx.beginPath();
      ctx.moveTo(-el.w * 0.4, -el.h * 0.3);
      ctx.quadraticCurveTo(-el.w * 0.72, -el.h * 0.72, -el.w * 0.5, -el.h * 1.02);
      ctx.strokeStyle = el.c; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
      circ(ctx, el.w * 0.42, -el.h * 0.74, 2.6); fillStroke(ctx, scene.ink, null);
      line(ctx, -el.w * 0.1, -el.h * 0.58, -el.w * 0.02, -el.h * 0.3, 'rgba(0,0,0,0.25)', 3.4);
      line(ctx, el.w * 0.08, -el.h * 0.6, el.w * 0.16, -el.h * 0.32, 'rgba(0,0,0,0.25)', 3.4);
      ctx.restore();
    },
    sheep: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      ctx.save(); ctx.translate(el.x, base); if (el.flip) ctx.scale(-1, 1);
      line(ctx, -el.w * 0.28, -el.h * 0.3, -el.w * 0.28, 0, scene.ink, 5);
      line(ctx, el.w * 0.24, -el.h * 0.3, el.w * 0.24, 0, scene.ink, 5);
      for (var puff = 0; puff < 6; puff++) {
        circ(ctx, -el.w * 0.36 + puff * el.w * 0.15, -el.h * (0.52 + (puff % 2) * 0.16), el.w * 0.17);
        fillStroke(ctx, '#fdf6e3', scene.ink, 2.2);
      }
      ell(ctx, el.w * 0.5, -el.h * 0.62, el.w * 0.17, el.h * 0.2);
      fillStroke(ctx, '#5d4a3a', scene.ink, 2.4);
      circ(ctx, el.w * 0.56, -el.h * 0.66, 2.6); fillStroke(ctx, '#ffffff', null);
      ctx.restore();
    },
    bird: function (ctx, el, scene) {
      ctx.save(); ctx.translate(el.x, el.y); if (el.flip) ctx.scale(-1, 1);
      ell(ctx, 0, 0, el.w * 0.36, el.h * 0.34);
      fillStroke(ctx, el.c, scene.ink, 2.4);
      circ(ctx, el.w * 0.34, -el.h * 0.24, el.w * 0.18);
      fillStroke(ctx, el.c, scene.ink, 2.4);
      tri(ctx, el.w * 0.48, -el.h * 0.24, el.w * 0.72, -el.h * 0.14, el.w * 0.48, -el.h * 0.06);
      fillStroke(ctx, '#e8a13a', scene.ink, 1.8);
      ctx.beginPath();
      ctx.moveTo(-el.w * 0.18, -el.h * 0.08);
      ctx.quadraticCurveTo(el.w * 0.05, -el.h * 0.62, el.w * 0.3, -el.h * 0.1);
      ctx.quadraticCurveTo(el.w * 0.02, el.h * 0.12, -el.w * 0.18, -el.h * 0.08);
      fillStroke(ctx, el.c2, scene.ink, 2);
      tri(ctx, -el.w * 0.34, 0, -el.w * 0.62, -el.h * 0.22, -el.w * 0.58, el.h * 0.18);
      fillStroke(ctx, el.c2, scene.ink, 2);
      circ(ctx, el.w * 0.4, -el.h * 0.28, 2.6); fillStroke(ctx, scene.ink, null);
      ctx.restore();
    },
    cloud: function (ctx, el, scene) {
      var fill = scene.night ? 'rgba(220,226,240,0.85)' : 'rgba(255,255,255,0.92)';
      [[-0.3, 0.12, 0.3], [0, -0.12, 0.4], [0.32, 0.1, 0.3], [0, 0.18, 0.42]].forEach(function (blob) {
        circ(ctx, el.x + blob[0] * el.w, el.y + blob[1] * el.h, blob[2] * el.w);
        fillStroke(ctx, fill, null);
      });
      ell(ctx, el.x, el.y + el.h * 0.22, el.w * 0.48, el.h * 0.24);
      fillStroke(ctx, fill, null);
    },
    star: function (ctx, el, scene) {
      starPath(ctx, el.x, el.y, Math.max(9, el.w * 0.42));
      fillStroke(ctx, '#ffe9a8', 'rgba(120,90,30,0.65)', 1.6);
      circ(ctx, el.x, el.y, 2.6); fillStroke(ctx, '#fff7d6', null);
    },
    rock: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      ctx.beginPath();
      ctx.moveTo(el.x - el.w / 2, base);
      ctx.lineTo(el.x - el.w * 0.28, el.y - el.h * 0.34);
      ctx.lineTo(el.x + el.w * 0.12, el.y - el.h / 2);
      ctx.lineTo(el.x + el.w / 2, base - el.h * 0.2);
      ctx.lineTo(el.x + el.w * 0.36, base);
      ctx.closePath();
      fillStroke(ctx, '#9a958c', scene.ink, 2.4);
      line(ctx, el.x - el.w * 0.28, el.y - el.h * 0.34, el.x + el.w * 0.1, base, 'rgba(0,0,0,0.22)', 2.4);
    },
    fence: function (ctx, el, scene) {
      var base = el.y + el.h / 2, top = el.y - el.h / 2;
      line(ctx, el.x - el.w / 2, top + 12, el.x + el.w / 2, top + 12, '#8a6d4f', 5);
      line(ctx, el.x - el.w / 2, base - 12, el.x + el.w / 2, base - 12, '#8a6d4f', 5);
      for (var i = 0; i < 6; i++) {
        var x = el.x - el.w / 2 + 6 + i * ((el.w - 12) / 5);
        rr(ctx, x - 4, top, 9, el.h, 3);
        fillStroke(ctx, '#a8794f', scene.ink, 2);
      }
    },
    balloon: function (ctx, el, scene) {
      ctx.save(); ctx.translate(el.x, el.y); if (el.flip) ctx.scale(-1, 1);
      ell(ctx, 0, -el.h * 0.18, el.w * 0.46, el.h * 0.36);
      fillStroke(ctx, el.c, scene.ink, 2.6);
      ctx.beginPath();
      ctx.moveTo(0, -el.h * 0.54);
      ctx.quadraticCurveTo(el.w * 0.22, -el.h * 0.18, 0, el.h * 0.18);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 5; ctx.stroke();
      line(ctx, -8, el.h * 0.16, -9, el.h * 0.34, scene.ink, 2);
      line(ctx, 8, el.h * 0.16, 9, el.h * 0.34, scene.ink, 2);
      rr(ctx, -11, el.h * 0.34, 22, 16, 3);
      fillStroke(ctx, '#a8794f', scene.ink, 2.2);
      ctx.restore();
    },
    flag: function (ctx, el, scene) {
      var base = el.y + el.h / 2, top = el.y - el.h / 2;
      line(ctx, el.x - el.w * 0.36, base, el.x - el.w * 0.36, top, scene.ink, 4);
      var dir = el.flip ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(el.x - el.w * 0.36, top);
      ctx.quadraticCurveTo(el.x + dir * el.w * 0.1, top - 7, el.x + dir * el.w * 0.58, top + 5);
      ctx.quadraticCurveTo(el.x + dir * el.w * 0.1, top + 16, el.x - el.w * 0.36, top + 24);
      ctx.closePath();
      fillStroke(ctx, el.c, scene.ink, 2.4);
    },
    bunting: function (ctx, el, scene) {
      var x0 = el.x - el.w / 2, x1 = el.x + el.w / 2, y = el.y - el.h / 2;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.quadraticCurveTo(el.x, y + el.h * 0.9, x1, y);
      ctx.strokeStyle = scene.ink; ctx.lineWidth = 2.4; ctx.stroke();
      var flags = 5 + el.count;
      for (var i = 0; i < flags; i++) {
        var t = (i + 0.5) / flags;
        var fx = x0 + (x1 - x0) * t;
        var fy = y + el.h * 0.9 * 2 * t * (1 - t);
        tri(ctx, fx - 9, fy, fx + 9, fy, fx, fy + 20);
        fillStroke(ctx, Twin.scenes.PROP_COLORS[(i + el.variant) % 10], scene.ink, 1.6);
      }
    },
    bookstack: function (ctx, el, scene) {
      var base = el.y + el.h / 2;
      var books = 2 + el.count;
      for (var i = 0; i < books; i++) {
        var bw = el.w - i * 5, bh = el.h / books;
        var offset = (i % 2 ? 4 : -3);
        rr(ctx, el.x - bw / 2 + offset, base - bh * (i + 1), bw, bh - 2, 3);
        fillStroke(ctx, Twin.scenes.PROP_COLORS[(i + el.variant) % 10], scene.ink, 2);
        line(ctx, el.x - bw / 2 + offset + 8, base - bh * (i + 1) + 3,
          el.x - bw / 2 + offset + 8, base - bh * i - 5, 'rgba(255,255,255,0.7)', 3);
      }
    },
    fish: function (ctx, el, scene) {
      paintFish(ctx, el.x, el.y, el.w, el.c, scene.ink, !el.flip);
    }
  };

  function paintElement(ctx, el, scene) {
    var painter = STRUCTURES[el.kind] || PROPS[el.kind];
    if (!painter) return;
    // Soft ground shadow for things that stand on the floor.
    if (el.layer >= 2) {
      ell(ctx, el.x, el.y + el.h / 2 + 4, el.w * 0.46, 7);
      ctx.fillStyle = 'rgba(40,28,18,0.18)'; ctx.fill();
    }
    painter(ctx, el, scene);
  }

  function paintPainting(ctx, scene, elements, x, y, w, h) {
    ctx.save();
    rr(ctx, x, y, w, h, 6);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(w / 560, h / 500);
    paintBackdrop(ctx, scene);
    elements.forEach(function (el) { paintElement(ctx, el, scene); });
    // Gentle vignette so the painting feels varnished, not flat.
    var vg = ctx.createRadialGradient(280, 240, 190, 280, 250, 430);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(43,28,16,0.20)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 560, 500);
    ctx.restore();
  }

  Twin.art = {
    rr: rr, circ: circ, ell: ell, tri: tri, line: line,
    fillStroke: fillStroke, starPath: starPath,
    paintBackdrop: paintBackdrop,
    paintElement: paintElement,
    paintPainting: paintPainting,
    paintFish: paintFish
  };
})();
