// Deterministic screenshot states: real gameplay, arranged mid-hunt.
// ?shot=1 cover, 2 lens, 3 gallery map, 4 verdict. The clock is frozen
// so every render of a shot is the same frame.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};
  var state = null;

  function bindState(s) { state = s; }

  function findFirst(count, panel) {
    var found = 0;
    for (var i = 0; i < state.differences.length && found < count; i++) {
      var d = state.differences[i];
      if (!d.found) {
        Twin.game.registerFind(d, panel == null ? found % 2 : panel);
        d.foundAt = state.now - 2; // rings settled, no pop mid-frame
        found++;
      }
    }
    state.floaters.length = 0;
  }

  function setupShot(n) {
    state.frozen = true;
    state.save.muted = true;
    Twin.audio.setMuted(true);
    if (n === 1) {
      // Cover: Lighthouse Cove, four rings up, five still hiding.
      Twin.game.startScene(6);
      findFirst(4);
      state.streak = 4;
      state.bestStreak = 4;
      state.score = 850;
      state.timeLeft = 94;
      state.elapsed = 56;
      state.hintsLeft = 2;
      Twin.game.setMessage('Four found. Five forgeries still hide around the lighthouse.', 999);
    } else if (n === 2) {
      // Night Market with the synced lens over a crowded stall row.
      Twin.game.startScene(11);
      findFirst(3);
      state.streak = 3;
      state.score = 625;
      state.timeLeft = 71;
      state.elapsed = 49;
      state.hintsLeft = 3;
      state.lensOn = true;
      state.lensX = 388;
      state.lensY = 268;
      Twin.game.setMessage('The lens shows the same spot on both twins at once.', 999);
    } else if (n === 3) {
      // Gallery map with honest progress on the wall.
      state.save.unlocked = 7;
      state.save.stars = [3, 3, 2, 3, 2, 1, 0, 0, 0, 0, 0, 0];
      state.save.best = [1740, 1685, 1510, 1620, 1495, 1380, 0, 0, 0, 0, 0, 0];
      state.save.foundTotal = 49;
      state.mode = 'map';
    } else if (n === 4) {
      // Verdict: Observatory Hill cleared with two stars.
      Twin.game.startScene(2);
      state.mistakes = 1;
      state.hintsUsed = 1;
      state.hintsLeft = 2;
      state.elapsed = 88;
      state.timeLeft = 57;
      findFirst(state.differences.length);
      state.result.timeUsed = 88;
      state.result.accuracy = 89;
      Twin.game.setMessage('', 0);
    }
    state.now += 0.001;
    return state.mode;
  }

  Twin.shots = { bindState: bindState, setupShot: setupShot };
})();
