// Boot, input and the frame loop. One click from title to inspecting.
(function () {
  'use strict';
  var Twin = window.TwinCanvas;
  var state = Twin.state;
  var canvas = document.getElementById('gameCanvas');
  var ctx = canvas.getContext('2d');
  Twin.render.bindState(state);
  Twin.screens.bindState(state);
  Twin.shots.bindState(state);

  function dailySeed() {
    var d = new Date();
    var stamp = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    var rng = Twin.rng.makeRng('remix-day-' + stamp);
    var letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    var code = '';
    for (var i = 0; i < 5; i++) code += letters[Math.floor(rng.next() * letters.length)];
    return code;
  }

  function startRemix() {
    var seed = dailySeed();
    var rng = Twin.rng.makeRng('remix-pick-' + seed);
    var sceneIndex = Math.floor(rng.next() * 12);
    Twin.game.startScene(sceneIndex, { remix: true, seed: seed });
  }

  function handleAction(action) {
    Twin.audio.unlock();
    if (action.indexOf('scene:') === 0) {
      Twin.audio.playClick();
      Twin.game.startScene(parseInt(action.slice(6), 10));
      return;
    }
    switch (action) {
      case 'continue': {
        Twin.audio.playClick();
        var next = Math.min(11, Math.max(0, state.save.unlocked - 1));
        Twin.game.startScene(next);
        break;
      }
      case 'map': Twin.audio.playClick(); state.mode = 'map'; break;
      case 'title': Twin.audio.playClick(); state.mode = 'title'; break;
      case 'remix': Twin.audio.playClick(); startRemix(); break;
      case 'help':
        Twin.audio.playClick();
        state.returnMode = state.mode === 'help' ? 'title' : state.mode;
        state.mode = 'help';
        break;
      case 'back':
        Twin.audio.playClick();
        state.mode = state.returnMode === 'paused' ? 'paused' : state.returnMode;
        if (state.mode === 'help') state.mode = 'title';
        break;
      case 'pause':
        if (state.mode === 'playing') { Twin.audio.playClick(); state.mode = 'paused'; }
        break;
      case 'resume':
        Twin.audio.playClick();
        state.mode = 'playing';
        break;
      case 'restart':
        Twin.audio.playClick();
        Twin.game.startScene(state.sceneIndex, { remix: state.remix, seed: state.remixSeed });
        break;
      case 'next':
        Twin.audio.playClick();
        if (state.remix) startRemix();
        else if (state.sceneIndex >= 11) state.mode = 'campaign';
        else Twin.game.startScene(state.sceneIndex + 1);
        break;
      case 'hint':
        if (state.mode === 'playing') Twin.game.useHint();
        break;
      case 'lens':
        if (state.mode === 'playing') {
          state.lensOn = !state.lensOn;
          Twin.audio.playClick();
          if (state.lensOn) Twin.game.setMessage('Lens on: move the mouse, both twins magnify together.', 2.6);
        }
        break;
      case 'mute':
        Twin.game.toggleMute();
        if (!state.save.muted) Twin.audio.playClick();
        break;
      default: break;
    }
  }

  function markAt(panel, sceneX, sceneY) {
    if (state.mode !== 'playing') return;
    var difficultyScale = 1 - state.sceneIndex * 0.012;
    var diff = Twin.differences.differenceAt(state.differences, sceneX, sceneY, difficultyScale);
    if (diff) Twin.game.registerFind(diff, panel);
    else Twin.game.registerMistake(sceneX, sceneY, panel);
  }

  function canvasPoint(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (1280 / rect.width),
      y: (event.clientY - rect.top) * (720 / rect.height)
    };
  }

  canvas.addEventListener('pointermove', function (event) {
    var p = canvasPoint(event);
    state.mouseX = p.x;
    state.mouseY = p.y;
    var panel = Twin.render.panelAt(p.x, p.y);
    state.mousePanel = panel;
    if (panel >= 0 && state.mode === 'playing') {
      var s = Twin.render.panelToScene(panel, p.x, p.y);
      state.lensX = Twin.rng.clamp(s.x, 0, 560);
      state.lensY = Twin.rng.clamp(s.y, 0, 500);
    }
  });

  canvas.addEventListener('pointerdown', function (event) {
    Twin.audio.unlock();
    var p = canvasPoint(event);
    state.mouseX = p.x;
    state.mouseY = p.y;
    // Buttons first, topmost (last registered) wins.
    for (var i = state.buttons.length - 1; i >= 0; i--) {
      var b = state.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        handleAction(b.action);
        return;
      }
    }
    if (state.mode === 'playing') {
      var panel = Twin.render.panelAt(p.x, p.y);
      if (panel >= 0) {
        var s = Twin.render.panelToScene(panel, p.x, p.y);
        state.cursorVisible = false;
        markAt(panel, s.x, s.y);
      }
    }
  });

  window.addEventListener('keydown', function (event) {
    var key = event.key;
    if (key === 'm' || key === 'M') { handleAction('mute'); return; }
    if (state.mode === 'title' && (key === 'Enter' || key === ' ')) {
      event.preventDefault(); handleAction('continue'); return;
    }
    if (key === 'p' || key === 'P' || key === 'Escape') {
      if (state.mode === 'playing') handleAction('pause');
      else if (state.mode === 'paused') handleAction('resume');
      else if (state.mode === 'help') handleAction('back');
      return;
    }
    if (state.mode !== 'playing') return;
    var step = event.shiftKey ? 6 : 18;
    if (key.indexOf('Arrow') === 0) {
      event.preventDefault();
      state.cursorVisible = true;
      if (key === 'ArrowLeft') state.cursorX -= step;
      if (key === 'ArrowRight') state.cursorX += step;
      if (key === 'ArrowUp') state.cursorY -= step;
      if (key === 'ArrowDown') state.cursorY += step;
      state.cursorX = Twin.rng.clamp(state.cursorX, 8, 552);
      state.cursorY = Twin.rng.clamp(state.cursorY, 8, 492);
      state.lensX = state.cursorX;
      state.lensY = state.cursorY;
    } else if (key === 'Tab') {
      event.preventDefault();
      state.cursorVisible = true;
      state.cursorPanel = state.cursorPanel === 0 ? 1 : 0;
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      state.cursorVisible = true;
      markAt(state.cursorPanel, state.cursorX, state.cursorY);
    } else if (key === 'h' || key === 'H') {
      Twin.game.useHint();
    } else if (key === 'l' || key === 'L') {
      handleAction('lens');
    }
  });

  function draw() {
    state.buttons.length = 0;
    switch (state.mode) {
      case 'title': Twin.screens.drawTitle(ctx); break;
      case 'map': Twin.screens.drawMap(ctx); break;
      case 'playing': Twin.render.drawPlayfield(ctx); break;
      case 'paused': Twin.screens.drawPause(ctx); break;
      case 'help': Twin.screens.drawHelp(ctx); break;
      case 'complete': Twin.screens.drawComplete(ctx); break;
      case 'timeup': Twin.screens.drawTimeUp(ctx); break;
      case 'campaign': Twin.screens.drawCampaign(ctx); break;
      default: Twin.screens.drawTitle(ctx); break;
    }
    // Tool column buttons sit between the frames; draw them last.
    if (state.mode === 'playing') {
      state.buttons.forEach(function (b) { Twin.render.drawButton(ctx, b); });
    }
  }

  var last = performance.now();
  function frame(nowMs) {
    var dt = Math.min(0.05, (nowMs - last) / 1000);
    last = nowMs;
    Twin.game.update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  // Screenshot states and a tiny probe hook for the autopilot playtest.
  var params = new URLSearchParams(window.location.search);
  var shot = parseInt(params.get('shot') || '0', 10);
  if (shot >= 1 && shot <= 4) Twin.shots.setupShot(shot);

  window.__forgersTwins = {
    state: function () {
      return {
        mode: state.mode,
        sceneIndex: state.sceneIndex,
        found: state.foundCount,
        total: state.differences.length,
        remaining: Twin.game.remaining(),
        score: state.score,
        streak: state.streak,
        mistakes: state.mistakes,
        hintsLeft: state.hintsLeft,
        timeLeft: Math.round(state.timeLeft),
        lensOn: state.lensOn,
        differences: state.differences.map(function (d) {
          return { x: d.x, y: d.y, type: d.type, found: d.found, label: d.label };
        })
      };
    },
    panelPoint: function (panel, sceneX, sceneY) {
      return Twin.render.sceneToPanel(panel, sceneX, sceneY);
    }
  };

  requestAnimationFrame(frame);
})();
