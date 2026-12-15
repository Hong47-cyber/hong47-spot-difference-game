// Rendering the gallery wall: framed twin panels, the big remaining
// counter, timer bar, markers on both paintings and the synced lens.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};
  var art = Twin.art;
  var state = null; // bound in main via Twin.state

  var LAYOUT = {
    W: 1280, H: 720,
    panelY: 116, panelW: 592, panelH: 528,
    leftX: 24, rightX: 664,
    hudH: 104, stripY: 656
  };
  var INK = '#2c2118';
  var CREAM = '#f7ecd4';
  var BRASS = '#c9973f';
  var RED = '#b03a2e';
  var GREEN = '#2e7d4f';

  function panelRect(panel) {
    return {
      x: panel === 0 ? LAYOUT.leftX : LAYOUT.rightX,
      y: LAYOUT.panelY, w: LAYOUT.panelW, h: LAYOUT.panelH
    };
  }
  function sceneToPanel(panel, sx, sy) {
    var r = panelRect(panel);
    return { x: r.x + (sx / 560) * r.w, y: r.y + (sy / 500) * r.h };
  }
  function panelToScene(panel, px, py) {
    var r = panelRect(panel);
    return { x: ((px - r.x) / r.w) * 560, y: ((py - r.y) / r.h) * 500 };
  }
  function panelAt(px, py) {
    for (var p = 0; p < 2; p++) {
      var r = panelRect(p);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return p;
    }
    return -1;
  }

  function text(ctx, str, x, y, font, colour, align) {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function registerButton(x, y, w, h, label, action, style) {
    state.buttons.push({ x: x, y: y, w: w, h: h, label: label, action: action, style: style || 'brass' });
  }

  function drawButton(ctx, b) {
    var hover = state.mouseX >= b.x && state.mouseX <= b.x + b.w &&
      state.mouseY >= b.y && state.mouseY <= b.y + b.h;
    var fills = {
      brass: hover ? '#dcb05a' : BRASS,
      dark: hover ? '#57473b' : '#42352b',
      red: hover ? '#c44a3a' : RED,
      green: hover ? '#3a9463' : GREEN,
      ghost: hover ? 'rgba(247,236,212,0.22)' : 'rgba(247,236,212,0.08)'
    };
    art.rr(ctx, b.x, b.y, b.w, b.h, 9);
    art.fillStroke(ctx, fills[b.style] || fills.brass, INK, 2.2);
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1,
      'bold ' + (b.w < 60 ? 11 : 17) + 'px Georgia, serif',
      b.style === 'ghost' ? CREAM : '#fff8e8', 'center');
  }
  function drawButtons(ctx) { state.buttons.forEach(function (b) { drawButton(ctx, b); }); }

  function drawWall(ctx, withLights) {
    var grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#3a2a1e');
    grad.addColorStop(0.72, '#2e2119');
    grad.addColorStop(1, '#241a14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);
    // Wallpaper damask dots, quiet behind the paintings.
    ctx.fillStyle = 'rgba(247,236,212,0.05)';
    for (var y = 24; y < 720; y += 46) {
      for (var x = 24 + ((y / 46) % 2) * 23; x < 1280; x += 46) {
        art.circ(ctx, x, y, 3.2); ctx.fill();
      }
    }
    // Picture lights above each frame (playfield only).
    if (!withLights) return;
    [LAYOUT.leftX, LAYOUT.rightX].forEach(function (x) {
      art.rr(ctx, x + 150, 100, 292, 10, 5);
      art.fillStroke(ctx, BRASS, INK, 1.8);
      var glow = ctx.createLinearGradient(0, 110, 0, 210);
      glow.addColorStop(0, 'rgba(255,226,160,0.20)');
      glow.addColorStop(1, 'rgba(255,226,160,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x + 40, 110, 512, 100);
    });
  }

  function drawFrame(ctx, panel, scene, elements, plaque) {
    var r = panelRect(panel);
    var shake = state.now < state.shakeUntil ? Math.sin(state.now * 90) * 3 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    // Wooden frame with a brass inner lip.
    art.rr(ctx, r.x - 12, r.y - 12, r.w + 24, r.h + 24, 10);
    art.fillStroke(ctx, '#5d4630', INK, 3);
    art.rr(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 7);
    art.fillStroke(ctx, BRASS, INK, 2);
    art.paintPainting(ctx, scene, elements, r.x, r.y, r.w, r.h);
    // Plaque naming each twin.
    var plaqueW = 196;
    art.rr(ctx, r.x + r.w / 2 - plaqueW / 2, r.y + r.h - 34, plaqueW, 28, 6);
    art.fillStroke(ctx, 'rgba(44,33,24,0.88)', BRASS, 1.8);
    text(ctx, plaque, r.x + r.w / 2, r.y + r.h - 19,
      'bold 16px Georgia, serif', '#f4d58d', 'center');
    ctx.restore();
  }

  function drawMarkerRing(ctx, panel, diff) {
    var p = sceneToPanel(panel, diff.x, diff.y);
    var age = state.now - (diff.foundAt || 0);
    var pop = age < 0.45 ? 1 + Math.sin(age / 0.45 * Math.PI) * 0.35 : 1;
    var radius = Math.max(24, diff.radius * (LAYOUT.panelW / 560) * 0.7) * pop;
    ctx.save();
    art.circ(ctx, p.x, p.y, radius);
    ctx.strokeStyle = 'rgba(255,248,232,0.95)';
    ctx.lineWidth = 7;
    ctx.stroke();
    art.circ(ctx, p.x, p.y, radius);
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 4.4;
    ctx.stroke();
    // Check tick at the ring's shoulder.
    var tx = p.x + radius * 0.72, ty = p.y - radius * 0.72;
    art.circ(ctx, tx, ty, 12);
    art.fillStroke(ctx, GREEN, '#fff8e8', 2.6);
    art.line(ctx, tx - 5.4, ty + 0.4, tx - 1.4, ty + 4.6, '#ffffff', 3);
    art.line(ctx, tx - 1.4, ty + 4.6, tx + 6, ty - 4.8, '#ffffff', 3);
    ctx.restore();
  }

  function drawHintQuadrant(ctx, panel) {
    if (state.hintQuadrant < 0 || state.now > state.hintUntil) return;
    var r = panelRect(panel);
    var qx = r.x + (state.hintQuadrant % 2) * r.w / 2;
    var qy = r.y + Math.floor(state.hintQuadrant / 2) * r.h / 2;
    var pulse = 0.16 + 0.1 * Math.sin(state.now * 7);
    ctx.save();
    art.rr(ctx, qx + 6, qy + 6, r.w / 2 - 12, r.h / 2 - 12, 12);
    ctx.fillStyle = 'rgba(232,161,58,' + pulse.toFixed(3) + ')';
    ctx.fill();
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([12, 8]);
    ctx.stroke();
    ctx.restore();
  }

  function drawWrongMarks(ctx, panel) {
    state.wrongMarks.forEach(function (mark) {
      if (mark.panel !== panel) return;
      var age = state.now - mark.born;
      if (age > 0.9) return;
      var p = sceneToPanel(panel, mark.x, mark.y);
      ctx.save();
      ctx.globalAlpha = 1 - age / 0.9;
      art.circ(ctx, p.x, p.y, 20);
      ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.stroke();
      art.line(ctx, p.x - 9, p.y - 9, p.x + 9, p.y + 9, RED, 4.4);
      art.line(ctx, p.x + 9, p.y - 9, p.x - 9, p.y + 9, RED, 4.4);
      ctx.restore();
    });
  }

  function drawFloaters(ctx, panel) {
    state.floaters.forEach(function (f) {
      if (f.panel !== panel) return;
      var age = state.now - f.born;
      if (age > 1.5) return;
      var p = sceneToPanel(panel, f.x, f.y - age * 30);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age / 1.5);
      ctx.font = 'bold 24px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,248,232,0.92)';
      ctx.strokeText(f.text, p.x, p.y);
      ctx.fillStyle = f.colour;
      ctx.fillText(f.text, p.x, p.y);
      ctx.restore();
    });
  }

  // The synced lens: the same spot magnified on BOTH twins at once.
  function drawLens(ctx, scene) {
    if (!state.lensOn || state.mode !== 'playing') return;
    var radius = 104, zoom = 2.1;
    [0, 1].forEach(function (panel) {
      var elements = panel === 0 ? state.baseElements : state.twinElements;
      var centre = sceneToPanel(panel, state.lensX, state.lensY);
      ctx.save();
      art.circ(ctx, centre.x, centre.y, radius);
      ctx.clip();
      ctx.translate(centre.x, centre.y);
      ctx.scale(zoom, zoom);
      ctx.translate(-centre.x, -centre.y);
      var r = panelRect(panel);
      art.paintPainting(ctx, scene, elements, r.x, r.y, r.w, r.h);
      ctx.restore();
      ctx.save();
      art.circ(ctx, centre.x, centre.y, radius);
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
      art.circ(ctx, centre.x, centre.y, radius);
      ctx.strokeStyle = BRASS; ctx.lineWidth = 3.4; ctx.stroke();
      art.line(ctx, centre.x - 13, centre.y, centre.x + 13, centre.y, 'rgba(176,58,46,0.9)', 2.4);
      art.line(ctx, centre.x, centre.y - 13, centre.x, centre.y + 13, 'rgba(176,58,46,0.9)', 2.4);
      // Handle angled down-right, like a curator's loupe.
      art.line(ctx, centre.x + radius * 0.7, centre.y + radius * 0.7,
        centre.x + radius * 0.7 + 34, centre.y + radius * 0.7 + 34, '#5d4630', 13);
      ctx.restore();
    });
  }

  function drawKeyboardCursor(ctx) {
    if (!state.cursorVisible || state.mode !== 'playing') return;
    var p = sceneToPanel(state.cursorPanel, state.cursorX, state.cursorY);
    ctx.save();
    art.circ(ctx, p.x, p.y, 21);
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 5; ctx.stroke();
    art.circ(ctx, p.x, p.y, 21);
    ctx.strokeStyle = RED; ctx.lineWidth = 2.8; ctx.stroke();
    art.line(ctx, p.x - 30, p.y, p.x - 12, p.y, RED, 3);
    art.line(ctx, p.x + 12, p.y, p.x + 30, p.y, RED, 3);
    art.line(ctx, p.x, p.y - 30, p.x, p.y - 12, RED, 3);
    art.line(ctx, p.x, p.y + 12, p.x, p.y + 30, RED, 3);
    ctx.restore();
  }

  function drawHud(ctx) {
    var scene = Twin.scenes.SCENES[state.sceneIndex];
    var remain = Twin.game.remaining();
    // Left: painting name and place.
    text(ctx, (state.remix ? 'REMIX ' + state.remixSeed + ' · ' : '') + scene.name.toUpperCase(),
      26, 34, 'bold 30px Georgia, serif', CREAM, 'left');
    text(ctx, scene.place + '  ·  painting ' + (state.sceneIndex + 1) + ' of 12',
      27, 66, 'italic 16px Georgia, serif', '#c9b18c', 'left');

    // Centre: the counter the whole game hangs on.
    var urgent = state.timeLeft <= 20 && state.mode === 'playing';
    art.rr(ctx, 492, 12, 296, 82, 14);
    art.fillStroke(ctx, urgent && Math.sin(state.now * 8) > 0 ? '#5a2a22' : '#42352b', BRASS, 2.6);
    text(ctx, String(remain), 574, 54, 'bold 62px Georgia, serif', '#f4d58d', 'center');
    text(ctx, remain === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT',
      688, 42, 'bold 19px Georgia, serif', CREAM, 'center');
    text(ctx, state.foundCount + ' found of ' + state.differences.length,
      688, 70, '16px Georgia, serif', '#c9b18c', 'center');

    // Right: score, streak, hints, clock.
    text(ctx, 'SCORE ' + Twin.rng.formatScore(state.score), 1254, 30,
      'bold 24px Georgia, serif', CREAM, 'right');
    var streakText = state.streak > 1 ? 'STREAK x' + state.streak : 'streak —';
    text(ctx, streakText, 1254, 58, 'bold 17px Georgia, serif',
      state.streak > 1 ? '#e8a13a' : '#c9b18c', 'right');
    // Hint lamps.
    for (var h = 0; h < 3; h++) {
      var hx = 1096 + h * 30;
      art.circ(ctx, hx, 84, 10);
      art.fillStroke(ctx, h < state.hintsLeft ? '#ffe9a8' : 'rgba(247,236,212,0.16)', BRASS, 2);
    }
    text(ctx, 'hints', 1036, 85, 'italic 15px Georgia, serif', '#c9b18c', 'right');

    // Timer bar across the top of the frames.
    var frac = Twin.rng.clamp(state.timeLeft / Math.max(1, state.timeTotal), 0, 1);
    art.rr(ctx, 492, 100, 296, 0.1, 1); // keeps layout honest; bar below
    var barX = 26, barW = 1228;
    art.rr(ctx, barX, 96, barW, 9, 4);
    art.fillStroke(ctx, 'rgba(247,236,212,0.14)', 'rgba(0,0,0,0.4)', 1.4);
    if (frac > 0) {
      art.rr(ctx, barX, 96, barW * frac, 9, 4);
      art.fillStroke(ctx, frac < 0.16 ? RED : (frac < 0.38 ? '#e8a13a' : GREEN), null);
    }
    text(ctx, Twin.rng.formatClock(state.timeLeft), 438, 54,
      'bold 34px Georgia, serif', urgent ? '#e88a7a' : CREAM, 'center');
    text(ctx, 'clock', 438, 82, 'italic 14px Georgia, serif', '#c9b18c', 'center');
  }

  function drawBottomStrip(ctx) {
    var y = LAYOUT.stripY;
    // Found-difference chips, one per difference, type named.
    var gap = 8;
    var chipW = Math.min(118, (1228 - (state.differences.length - 1) * gap) / state.differences.length);
    var totalW = state.differences.length * chipW + (state.differences.length - 1) * gap;
    var x0 = 640 - totalW / 2;
    state.differences.forEach(function (d, i) {
      var x = x0 + i * (chipW + gap);
      art.rr(ctx, x, y, chipW, 34, 8);
      art.fillStroke(ctx, d.found ? GREEN : 'rgba(247,236,212,0.10)', d.found ? '#bfe3cd' : 'rgba(201,177,140,0.55)', 1.8);
      var label = d.found ? Twin.differences.TYPE_NAMES[d.type] : '? ? ?';
      text(ctx, (d.found ? '✓ ' : '') + label, x + chipW / 2, y + 18,
        'bold ' + (label.length > 11 ? 13 : 15) + 'px Georgia, serif',
        d.found ? '#ffffff' : '#c9b18c', 'center');
    });
    // Curator's message line.
    if (state.now < state.messageUntil && state.message) {
      text(ctx, state.message, 640, y + 52, 'italic 18px Georgia, serif', '#f0dcb4', 'center');
    } else {
      text(ctx, 'Click a difference on either painting · L lens · H hint · P pause · arrows + Enter',
        640, y + 52, '15px Georgia, serif', 'rgba(201,177,140,0.75)', 'center');
    }
  }

  function drawPlayfield(ctx) {
    var scene = Twin.scenes.SCENES[state.sceneIndex];
    drawWall(ctx, true);
    drawHud(ctx);
    drawFrame(ctx, 0, scene, state.baseElements, 'THE ORIGINAL');
    drawFrame(ctx, 1, scene, state.twinElements, 'THE COPY ?');
    [0, 1].forEach(function (panel) {
      drawHintQuadrant(ctx, panel);
      state.differences.forEach(function (d) { if (d.found) drawMarkerRing(ctx, panel, d); });
      drawWrongMarks(ctx, panel);
    });
    drawLens(ctx, scene);
    drawKeyboardCursor(ctx);
    [0, 1].forEach(function (panel) { drawFloaters(ctx, panel); });
    drawBottomStrip(ctx);
    // Curator's tools in the column between the two frames.
    var tools = [
      ['HINT', 'hint', 'brass'], ['LENS', 'lens', state.lensOn ? 'green' : 'dark'],
      ['PAUSE', 'pause', 'dark'], ['HELP', 'help', 'dark'],
      [state.save.muted ? 'MUTED' : 'SOUND', 'mute', 'dark']
    ];
    tools.forEach(function (tool, i) {
      registerButton(617, 196 + i * 62, 46, 52, tool[0], tool[1], tool[2]);
    });
  }

  Twin.render = {
    LAYOUT: LAYOUT,
    INK: INK, CREAM: CREAM, BRASS: BRASS, RED: RED, GREEN: GREEN,
    bindState: function (s) { state = s; },
    panelRect: panelRect,
    sceneToPanel: sceneToPanel,
    panelToScene: panelToScene,
    panelAt: panelAt,
    text: text,
    registerButton: registerButton,
    drawButton: drawButton,
    drawButtons: drawButtons,
    drawWall: drawWall,
    drawPlayfield: drawPlayfield,
    drawMarkerRing: drawMarkerRing
  };
})();
