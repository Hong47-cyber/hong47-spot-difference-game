// Title, gallery map, pause, help and the inspector's verdict screens.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};
  var art = Twin.art;
  var R = Twin.render;
  var state = null;

  function bindState(s) { state = s; }
  function text(ctx, str, x, y, font, colour, align) { R.text(ctx, str, x, y, font, colour, align); }

  function drawStars(ctx, x, y, earned, size) {
    for (var i = 0; i < 3; i++) {
      art.starPath(ctx, x + (i - 1) * size * 2.3, y, size);
      art.fillStroke(ctx, i < earned ? '#e8a13a' : 'rgba(247,236,212,0.18)',
        i < earned ? '#8a5f16' : 'rgba(201,177,140,0.6)', 1.8);
    }
  }

  function drawTitle(ctx) {
    R.drawWall(ctx);
    var totals = Twin.game.campaignTotals();
    text(ctx, 'THE GALLERY OF TWIN PAINTINGS', 640, 66,
      'bold 19px Georgia, serif', '#c9b18c', 'center');
    text(ctx, "THE FORGER'S TWINS", 640, 122,
      'bold 72px Georgia, serif', R.CREAM, 'center');
    text(ctx, 'Two twin paintings, one forger. You are the inspector: click every',
      640, 172, 'italic 21px Georgia, serif', '#f0dcb4', 'center');
    text(ctx, 'difference before the gallery clock runs out — on either painting.',
      640, 200, 'italic 21px Georgia, serif', '#f0dcb4', 'center');

    // A real pair of mini twins, mid-inspection, as the shop window.
    var scene = Twin.scenes.SCENES[0];
    var base = Twin.scenes.buildSceneElements(0, 'gallery-0');
    var forged = Twin.differences.forgeTwin(0, base, scene.diffs, 'gallery-0-forge');
    [[196, base, 'THE ORIGINAL'], [684, forged.elements, 'THE COPY ?']].forEach(function (pair) {
      art.rr(ctx, pair[0] - 10, 226, 420, 320, 10);
      art.fillStroke(ctx, '#5d4630', R.INK, 3);
      art.rr(ctx, pair[0] - 4, 232, 408, 308, 7);
      art.fillStroke(ctx, R.BRASS, R.INK, 2);
      art.paintPainting(ctx, scene, pair[1], pair[0], 236, 400, 300);
      art.rr(ctx, pair[0] + 102, 500, 196, 28, 6);
      art.fillStroke(ctx, 'rgba(44,33,24,0.88)', R.BRASS, 1.8);
      text(ctx, pair[2], pair[0] + 200, 515, 'bold 16px Georgia, serif', '#f4d58d', 'center');
    });
    // Two rings already found, to teach the eye in one glance.
    forged.differences.slice(0, 2).forEach(function (d) {
      [196, 684].forEach(function (px) {
        var cx = px + (d.x / 560) * 400, cy = 236 + (d.y / 500) * 300;
        art.circ(ctx, cx, cy, 30);
        ctx.strokeStyle = 'rgba(255,248,232,0.95)'; ctx.lineWidth = 6; ctx.stroke();
        art.circ(ctx, cx, cy, 30);
        ctx.strokeStyle = R.GREEN; ctx.lineWidth = 3.8; ctx.stroke();
      });
    });
    text(ctx, '12 paintings · ' + Twin.scenes.totalDifferences() +
      ' differences · 6 kinds of forgery · synced lens · daily remix',
      640, 566, 'bold 18px Georgia, serif', '#c9b18c', 'center');

    var nextScene = Math.min(11, Math.max(0, state.save.unlocked - 1));
    R.registerButton(340, 592, 280, 58,
      totals.cleared > 0 ? 'CONTINUE · PAINTING ' + (nextScene + 1) : 'START INSPECTING',
      'continue', 'green');
    R.registerButton(640, 592, 170, 58, 'GALLERY MAP', 'map', 'brass');
    R.registerButton(830, 592, 150, 58, 'REMIX', 'remix', 'dark');
    R.registerButton(1000, 592, 110, 58, 'HELP', 'help', 'dark');
    text(ctx, totals.cleared + ' of 12 paintings cleared · ' + totals.stars +
      ' of 36 stars · best total ' + Twin.rng.formatScore(totals.best),
      640, 682, '16px Georgia, serif', '#c9b18c', 'center');
    R.drawButtons(ctx);
  }

  function drawMap(ctx) {
    R.drawWall(ctx);
    var totals = Twin.game.campaignTotals();
    text(ctx, 'THE GALLERY MAP', 640, 48, 'bold 44px Georgia, serif', R.CREAM, 'center');
    text(ctx, 'Twelve paintings hang in a row. Clear one to unlock the next; ' +
      'three stars means no mistakes and no hints.',
      640, 86, 'italic 17px Georgia, serif', '#f0dcb4', 'center');
    text(ctx, totals.stars + ' / 36 stars · ' + totals.cleared + ' / 12 cleared · ' +
      state.save.foundTotal + ' differences found all time',
      640, 114, 'bold 16px Georgia, serif', '#c9b18c', 'center');

    Twin.scenes.SCENES.forEach(function (scene, i) {
      var col = i % 4, row = Math.floor(i / 4);
      var x = 36 + col * 308, y = 136 + row * 168, w = 292, h = 154;
      var unlocked = i < state.save.unlocked;
      art.rr(ctx, x, y, w, h, 12);
      art.fillStroke(ctx, unlocked ? '#42352b' : 'rgba(66,53,43,0.55)', R.BRASS, 2.2);
      // Miniature of the actual painting.
      var elements = Twin.scenes.buildSceneElements(i, 'gallery-' + i);
      ctx.save();
      if (!unlocked) ctx.globalAlpha = 0.35;
      art.paintPainting(ctx, scene, elements, x + 10, y + 10, 132, 134);
      ctx.restore();
      art.rr(ctx, x + 10, y + 10, 132, 134, 6);
      ctx.strokeStyle = R.INK; ctx.lineWidth = 2; ctx.stroke();
      var shortName = scene.name.replace('The ', '').replace('Observatory', 'Observatory');
      text(ctx, (i + 1) + '. ' + shortName, x + 152, y + 30,
        'bold ' + (shortName.length > 13 ? 15 : 17) + 'px Georgia, serif',
        unlocked ? R.CREAM : '#8a7a62', 'left');
      text(ctx, scene.diffs + ' differences', x + 152, y + 58,
        '15px Georgia, serif', '#c9b18c', 'left');
      text(ctx, Twin.rng.formatClock(scene.seconds) + ' on the clock', x + 152, y + 80,
        '15px Georgia, serif', '#c9b18c', 'left');
      if (unlocked) {
        drawStars(ctx, x + 204, y + 108, state.save.stars[i], 12);
        text(ctx, state.save.best[i] ? 'best ' + Twin.rng.formatScore(state.save.best[i]) : 'not cleared yet',
          x + 152, y + 134, 'italic 14px Georgia, serif', '#c9b18c', 'left');
        R.registerButton(x, y, w, h, '', 'scene:' + i, 'ghost');
        // Invisible hit area: undo the ghost fill by redrawing the border.
        art.rr(ctx, x, y, w, h, 12);
        ctx.strokeStyle = 'rgba(201,151,63,0.0)'; ctx.stroke();
      } else {
        // Padlock drawn, not typed.
        art.rr(ctx, x + 184, y + 96, 40, 32, 6);
        art.fillStroke(ctx, '#8a7a62', R.INK, 2);
        ctx.beginPath();
        ctx.arc(x + 204, y + 98, 13, Math.PI, 0);
        ctx.strokeStyle = '#8a7a62'; ctx.lineWidth = 6; ctx.stroke();
        circ(ctx, x + 204, y + 112, 5);
        text(ctx, 'locked', x + 152, y + 140, 'italic 14px Georgia, serif', '#8a7a62', 'left');
      }
    });
    function circ(c, x, y, r) { art.circ(c, x, y, r); art.fillStroke(c, R.INK, null); }

    R.registerButton(36, 652, 170, 50, 'TITLE', 'title', 'dark');
    R.registerButton(226, 652, 300, 50, 'REMIX · SEEDED FORGERY', 'remix', 'brass');
    text(ctx, 'Same seed, same forgery — race a friend.',
      905, 678, 'italic 16px Georgia, serif', '#c9b18c', 'center');
    // Draw only the two footer buttons (card hit-areas stay invisible).
    state.buttons.slice(-2).forEach(function (b) { R.drawButton(ctx, b); });
  }

  function overlayPanel(ctx, w, h) {
    ctx.fillStyle = 'rgba(24,17,12,0.62)';
    ctx.fillRect(0, 0, 1280, 720);
    var x = 640 - w / 2, y = 360 - h / 2;
    art.rr(ctx, x, y, w, h, 18);
    art.fillStroke(ctx, '#42352b', R.BRASS, 3);
    art.rr(ctx, x + 10, y + 10, w - 20, h - 20, 13);
    ctx.strokeStyle = 'rgba(201,151,63,0.45)'; ctx.lineWidth = 1.8; ctx.stroke();
    return { x: x, y: y, w: w, h: h };
  }

  function drawPause(ctx) {
    R.drawPlayfield(ctx);
    state.buttons.length = 0;
    var p = overlayPanel(ctx, 520, 400);
    text(ctx, 'PAUSED', 640, p.y + 66, 'bold 48px Georgia, serif', R.CREAM, 'center');
    text(ctx, 'The paintings wait. The clock is stopped.', 640, p.y + 112,
      'italic 18px Georgia, serif', '#f0dcb4', 'center');
    text(ctx, Twin.game.remaining() + ' differences left · score ' +
      Twin.rng.formatScore(state.score) + ' · ' + Twin.rng.formatClock(state.timeLeft) + ' left',
      640, p.y + 152, 'bold 18px Georgia, serif', '#c9b18c', 'center');
    R.registerButton(490, p.y + 186, 300, 54, 'RESUME', 'resume', 'green');
    R.registerButton(490, p.y + 254, 300, 50, 'RESTART PAINTING', 'restart', 'dark');
    R.registerButton(490, p.y + 316, 144, 50, 'MAP', 'map', 'dark');
    R.registerButton(646, p.y + 316, 144, 50, state.save.muted ? 'UNMUTE' : 'MUTE', 'mute', 'dark');
    R.drawButtons(ctx);
  }

  function drawHelp(ctx) {
    if (state.returnMode === 'playing' || state.returnMode === 'paused') R.drawPlayfield(ctx);
    else R.drawWall(ctx);
    state.buttons.length = 0;
    var p = overlayPanel(ctx, 780, 560);
    text(ctx, "THE INSPECTOR'S HANDBOOK", 640, p.y + 54,
      'bold 36px Georgia, serif', R.CREAM, 'center');
    var lines = [
      ['The job', 'One painting is the original, one is the forger\'s copy.'],
      ['', 'Click each difference on EITHER painting. A ring marks both.'],
      ['Six forgeries', 'Missing · Recoloured · Moved · Added · Turned round · Count changed.'],
      ['The clock', 'Each painting has its own time. A wrong click costs 5 seconds'],
      ['', 'and breaks your streak. Finds in a row pay +25 more each.'],
      ['Hints', 'Three per painting. The curator glances at one quarter of'],
      ['', 'the painting — never the exact spot. Each hint costs 75 points.'],
      ['The lens', 'Press L or LENS: the same spot is magnified on both twins'],
      ['', 'at once, so your eyes stop travelling. Move the mouse to aim.'],
      ['Keyboard', 'Arrows move the red ring, Tab swaps painting, Enter marks.'],
      ['', 'H hint · L lens · P pause · M mute.'],
      ['Stars', 'Three stars: no mistakes, no hints. Clear a painting to'],
      ['', 'unlock the next. Remix re-forges from a seed code.']
    ];
    lines.forEach(function (row, i) {
      var y = p.y + 104 + i * 30;
      if (row[0]) text(ctx, row[0], p.x + 52, y, 'bold 18px Georgia, serif', '#f4d58d', 'left');
      text(ctx, row[1], p.x + 216, y, '17px Georgia, serif', R.CREAM, 'left');
    });
    R.registerButton(530, p.y + 492, 220, 50, 'BACK', 'back', 'green');
    R.drawButtons(ctx);
  }

  function drawComplete(ctx) {
    R.drawPlayfield(ctx);
    state.buttons.length = 0;
    var r = state.result;
    var p = overlayPanel(ctx, 640, 500);
    text(ctx, 'FORGERY EXPOSED', 640, p.y + 58, 'bold 46px Georgia, serif', R.CREAM, 'center');
    text(ctx, r.sceneName + ' — every difference found', 640, p.y + 98,
      'italic 19px Georgia, serif', '#f0dcb4', 'center');
    drawStars(ctx, 640, p.y + 152, r.stars, 30);
    var rows = [
      ['Differences', r.found + ' of ' + r.total],
      ['Time used', Twin.rng.formatClock(r.timeUsed) + '  (clock bonus +' + r.timeBonus + ')'],
      ['Accuracy', r.accuracy + '%  ·  ' + r.mistakes + (r.mistakes === 1 ? ' wrong click' : ' wrong clicks')],
      ['Hints used', String(r.hintsUsed) + '  ·  best streak x' + Math.max(1, r.bestStreak)],
      ['Score', Twin.rng.formatScore(r.score)]
    ];
    rows.forEach(function (row, i) {
      var y = p.y + 206 + i * 38;
      text(ctx, row[0], p.x + 90, y, 'bold 19px Georgia, serif', '#c9b18c', 'left');
      text(ctx, row[1], p.x + p.w - 90, y, 'bold 20px Georgia, serif', R.CREAM, 'right');
    });
    var last = state.sceneIndex >= 11 && !state.remix;
    R.registerButton(400, p.y + 412, 230, 56, last ? 'SEE THE VERDICT' : 'NEXT PAINTING', 'next', 'green');
    R.registerButton(646, p.y + 412, 150, 56, 'REPLAY', 'restart', 'dark');
    R.registerButton(812, p.y + 412, 110, 56, 'MAP', 'map', 'dark');
    // Buttons were placed in absolute coords; shift into the panel.
    R.drawButtons(ctx);
  }

  function drawTimeUp(ctx) {
    R.drawPlayfield(ctx);
    // Reveal what escaped, dashed, behind the verdict.
    [0, 1].forEach(function (panel) {
      state.differences.forEach(function (d) {
        if (d.found) return;
        var pt = R.sceneToPanel(panel, d.x, d.y);
        ctx.save();
        art.circ(ctx, pt.x, pt.y, Math.max(26, d.radius * 0.82));
        ctx.strokeStyle = R.RED; ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]); ctx.stroke();
        ctx.restore();
      });
    });
    state.buttons.length = 0;
    var r = state.result;
    var p = overlayPanel(ctx, 600, 420);
    text(ctx, 'THE CLOCK WINS', 640, p.y + 62, 'bold 46px Georgia, serif', R.CREAM, 'center');
    text(ctx, r.found + ' of ' + r.total + ' found in ' + r.sceneName +
      ' — the dashed rings show what escaped.',
      640, p.y + 108, 'italic 18px Georgia, serif', '#f0dcb4', 'center');
    text(ctx, 'Score ' + Twin.rng.formatScore(r.score) + ' · accuracy ' + r.accuracy +
      '% · best streak x' + Math.max(1, r.bestStreak),
      640, p.y + 152, 'bold 19px Georgia, serif', '#c9b18c', 'center');
    text(ctx, 'Tip: sweep quarter by quarter, and save the lens for the crowded rows.',
      640, p.y + 196, '16px Georgia, serif', R.CREAM, 'center');
    R.registerButton(430, p.y + 240, 240, 56, 'TRY AGAIN', 'restart', 'green');
    R.registerButton(686, p.y + 240, 164, 56, 'MAP', 'map', 'dark');
    R.registerButton(530, p.y + 312, 220, 50, 'TITLE', 'title', 'dark');
    R.drawButtons(ctx);
  }

  function drawCampaign(ctx) {
    R.drawWall(ctx);
    var totals = Twin.game.campaignTotals();
    text(ctx, 'THE GALLERY IS CLEAN', 640, 110, 'bold 58px Georgia, serif', R.CREAM, 'center');
    text(ctx, 'All twelve twins inspected. The forger has left the building —',
      640, 162, 'italic 21px Georgia, serif', '#f0dcb4', 'center');
    text(ctx, 'probably to paint a thirteenth. Remix seeds keep the hunt alive.',
      640, 192, 'italic 21px Georgia, serif', '#f0dcb4', 'center');
    drawStars(ctx, 640, 262, Math.min(3, Math.round(totals.stars / 12)), 34);
    text(ctx, totals.stars + ' of 36 stars · best total ' + Twin.rng.formatScore(totals.best) +
      ' · ' + state.save.foundTotal + ' differences found',
      640, 322, 'bold 22px Georgia, serif', '#c9b18c', 'center');
    Twin.scenes.SCENES.forEach(function (scene, i) {
      var col = i % 6, row = Math.floor(i / 6);
      var x = 140 + col * 172, y = 372 + row * 118;
      var elements = Twin.scenes.buildSceneElements(i, 'gallery-' + i);
      art.paintPainting(ctx, scene, elements, x, y, 150, 84);
      art.rr(ctx, x, y, 150, 84, 6);
      ctx.strokeStyle = R.BRASS; ctx.lineWidth = 2; ctx.stroke();
      drawStars(ctx, x + 75, y + 102, state.save.stars[i], 9);
    });
    R.registerButton(390, 632, 240, 54, 'REMIX HUNT', 'remix', 'green');
    R.registerButton(646, 632, 180, 54, 'MAP', 'map', 'brass');
    R.registerButton(842, 632, 140, 54, 'TITLE', 'title', 'dark');
    R.drawButtons(ctx);
  }

  Twin.screens = {
    bindState: bindState,
    drawTitle: drawTitle,
    drawMap: drawMap,
    drawPause: drawPause,
    drawHelp: drawHelp,
    drawComplete: drawComplete,
    drawTimeUp: drawTimeUp,
    drawCampaign: drawCampaign,
    drawStars: drawStars
  };
})();
