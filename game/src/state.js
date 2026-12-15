// Game state, scoring, persistence and the rules of one inspection.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};
  var SAVE_KEY = 'forgers-twins-save-v1';

  function defaultSave() {
    return {
      unlocked: 1,
      stars: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      best: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      muted: false,
      inspections: 0,
      foundTotal: 0
    };
  }
  function loadSave() {
    try {
      var raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      var parsed = JSON.parse(raw);
      var save = defaultSave();
      for (var k in save) if (parsed[k] != null) save[k] = parsed[k];
      return save;
    } catch (e) { return defaultSave(); }
  }
  function storeSave(save) {
    try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ }
  }

  var state = {
    mode: 'title',           // title | map | playing | paused | help | complete | timeup | campaign
    returnMode: 'title',
    save: loadSave(),
    sceneIndex: 0,
    remix: false,
    remixSeed: '',
    baseElements: [],
    twinElements: [],
    differences: [],
    foundCount: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    timeLeft: 0,
    timeTotal: 0,
    elapsed: 0,
    message: '',
    messageUntil: 0,
    hintQuadrant: -1,
    hintUntil: 0,
    lensOn: false,
    lensX: 280,
    lensY: 250,
    mouseX: 640,
    mouseY: 360,
    mousePanel: -1,
    cursorPanel: 0,
    cursorX: 280,
    cursorY: 250,
    cursorVisible: false,
    markers: [],             // {x,y,born,type} find celebrations
    wrongMarks: [],          // {x,y,panel,born}
    floaters: [],            // {x,y,text,born,colour}
    shakeUntil: 0,
    lastTickSecond: -1,
    result: null,
    now: 0,
    frozen: false,           // screenshot states hold the clock still
    buttons: []
  };
  Twin.audio.setMuted(state.save.muted);

  function remaining() { return state.differences.length - state.foundCount; }

  function startScene(sceneIndex, options) {
    options = options || {};
    var scene = Twin.scenes.SCENES[sceneIndex];
    state.sceneIndex = sceneIndex;
    state.remix = !!options.remix;
    state.remixSeed = options.seed || '';
    var seedBase = state.remix
      ? 'remix-' + state.remixSeed + '-' + sceneIndex
      : 'gallery-' + sceneIndex;
    state.baseElements = Twin.scenes.buildSceneElements(sceneIndex, seedBase);
    var forged = Twin.differences.forgeTwin(sceneIndex, state.baseElements, scene.diffs, seedBase + '-forge');
    state.twinElements = forged.elements;
    state.differences = forged.differences;
    state.foundCount = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.mistakes = 0;
    state.hintsLeft = 3;
    state.hintsUsed = 0;
    state.timeTotal = scene.seconds;
    state.timeLeft = scene.seconds;
    state.elapsed = 0;
    state.hintQuadrant = -1;
    state.lensOn = false;
    state.markers = [];
    state.wrongMarks = [];
    state.floaters = [];
    state.result = null;
    state.lastTickSecond = -1;
    state.mode = 'playing';
    setMessage(scene.brief + ' Find ' + state.differences.length + ' differences.', 4.2);
    return state;
  }

  function setMessage(text, seconds) {
    state.message = text;
    state.messageUntil = state.now + (seconds || 3);
  }

  // Register a find: score grows with the streak, marker rings both panels.
  function registerFind(diff, panel) {
    diff.found = true;
    diff.foundAt = state.now;
    state.foundCount++;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    var gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.markers.push({ x: diff.x, y: diff.y, born: state.now, type: diff.type });
    state.floaters.push({
      x: diff.x, y: diff.y - 34, panel: panel,
      text: '+' + gained + (state.streak > 1 ? '  streak x' + state.streak : ''),
      born: state.now, colour: '#2e7d4f'
    });
    Twin.audio.playFind(state.streak);
    setMessage(diff.label + '.', 3.4);
    if (remaining() === 0) finishScene(true);
    return gained;
  }

  function registerMistake(x, y, panel) {
    state.mistakes++;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 40);
    state.wrongMarks.push({ x: x, y: y, panel: panel, born: state.now });
    state.floaters.push({ x: x, y: y - 26, panel: panel, text: '-5s', born: state.now, colour: '#b03a2e' });
    state.shakeUntil = state.now + 0.32;
    Twin.audio.playWrong();
    setMessage('No difference there. The clock takes five seconds.', 2.6);
    if (state.timeLeft <= 0) finishScene(false);
  }

  function useHint() {
    if (state.mode !== 'playing' || state.hintsLeft <= 0) return false;
    var open = state.differences.filter(function (d) { return !d.found; });
    if (!open.length) return false;
    var pick = open[Math.floor(Math.random() * open.length)];
    state.hintsLeft--;
    state.hintsUsed++;
    state.score = Math.max(0, state.score - 75);
    state.hintQuadrant = (pick.x >= 280 ? 1 : 0) + (pick.y >= 250 ? 2 : 0);
    state.hintUntil = state.now + 2.6;
    Twin.audio.playHint();
    var names = ['upper left', 'upper right', 'lower left', 'lower right'];
    setMessage('The curator glances at the ' + names[state.hintQuadrant] + ' quarter…', 2.6);
    return true;
  }

  function starsFor() {
    if (state.mistakes === 0 && state.hintsUsed === 0) return 3;
    if (state.mistakes <= 2 && state.hintsUsed <= 1) return 2;
    return 1;
  }

  function finishScene(won) {
    var scene = Twin.scenes.SCENES[state.sceneIndex];
    var timeBonus = won ? Math.round(state.timeLeft) * 10 : 0;
    var accuracy = state.foundCount + state.mistakes === 0 ? 100
      : Math.round(100 * state.foundCount / (state.foundCount + state.mistakes));
    state.score += timeBonus;
    var stars = won ? starsFor() : 0;
    state.result = {
      won: won, stars: stars, timeBonus: timeBonus, accuracy: accuracy,
      timeUsed: state.elapsed, found: state.foundCount,
      total: state.differences.length, mistakes: state.mistakes,
      hintsUsed: state.hintsUsed, bestStreak: state.bestStreak,
      score: state.score, sceneName: scene.name
    };
    state.save.inspections++;
    state.save.foundTotal += state.foundCount;
    if (won && !state.remix) {
      if (stars > state.save.stars[state.sceneIndex]) state.save.stars[state.sceneIndex] = stars;
      if (state.score > state.save.best[state.sceneIndex]) state.save.best[state.sceneIndex] = state.score;
      state.save.unlocked = Math.max(state.save.unlocked,
        Math.min(12, state.sceneIndex + 2));
    }
    storeSave(state.save);
    state.mode = won ? 'complete' : 'timeup';
    if (won) Twin.audio.playComplete(stars); else Twin.audio.playTimeUp();
  }

  function update(dt) {
    state.now += dt;
    if (state.mode !== 'playing' || state.frozen) return;
    state.elapsed += dt;
    state.timeLeft -= dt;
    var whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      Twin.audio.playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishScene(false);
    }
  }

  function toggleMute() {
    state.save.muted = !state.save.muted;
    Twin.audio.setMuted(state.save.muted);
    storeSave(state.save);
    return state.save.muted;
  }

  function campaignTotals() {
    var stars = state.save.stars.reduce(function (a, b) { return a + b; }, 0);
    var best = state.save.best.reduce(function (a, b) { return a + b; }, 0);
    var cleared = state.save.stars.filter(function (s) { return s > 0; }).length;
    return { stars: stars, best: best, cleared: cleared };
  }

  Twin.state = state;
  Twin.game = {
    startScene: startScene,
    remaining: remaining,
    registerFind: registerFind,
    registerMistake: registerMistake,
    useHint: useHint,
    finishScene: finishScene,
    setMessage: setMessage,
    update: update,
    toggleMute: toggleMute,
    campaignTotals: campaignTotals,
    storeSave: function () { storeSave(state.save); }
  };
})();
