// Choosing and applying the forger's changes. Six difference types,
// spread across the four quadrants so the hunt covers the whole painting.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};

  var TYPES = ['missing', 'colour', 'moved', 'extra', 'flipped', 'count'];
  var TYPE_NAMES = {
    missing: 'Missing', colour: 'Recoloured', moved: 'Moved',
    extra: 'Added', flipped: 'Turned round', count: 'Count changed'
  };
  var FLIPPABLE = { sign: 1, boat: 1, cat: 1, flag: 1, bird: 1, sheep: 1,
    carriage: 1, shop: 1, stall: 1, fish: 1, balloon: 1, barn: 1 };
  var COUNTABLE = { house: 1, shop: 1, stall: 1, shelf: 1, tank: 1, carriage: 1,
    glasshouse: 1, barn: 1, bunting: 1, bookstack: 1, lighthouse: 1, tower: 1, dome: 1 };
  // Colour swaps that stay inside the painting's world but read clearly.
  var COLOUR_SWAPS = {
    '#c7502e': '#2e7d86', '#d9a441': '#7a4a8a', '#4f7d8a': '#c7502e',
    '#7d9b57': '#b5502f', '#a03d2d': '#486581', '#e07a4a': '#3e7d5a',
    '#5d8a6a': '#c0392b', '#c98a3a': '#4f6d9b', '#7a5a8a': '#d9a441',
    '#486581': '#d97b36'
  };

  function cloneElements(els) {
    return els.map(function (el) {
      var copy = {};
      for (var k in el) copy[k] = el[k];
      return copy;
    });
  }

  function quadrantOf(el) {
    return (el.x >= 280 ? 1 : 0) + (el.y >= 250 ? 2 : 0);
  }

  function suitableFor(type, el) {
    if (el.small) return false;
    if (type === 'flipped') return !!FLIPPABLE[el.kind];
    if (type === 'count') return !!COUNTABLE[el.kind];
    if (type === 'colour') return el.layer >= 1;
    if (type === 'moved') return el.layer >= 2 && el.kind !== 'fence';
    if (type === 'missing') return el.layer >= 1;
    return true;
  }

  function describe(type, el) {
    switch (type) {
      case 'missing': return 'The ' + el.label + ' is missing from the copy';
      case 'colour': return 'The ' + el.label + ' changed colour';
      case 'moved': return 'The ' + el.label + ' has shifted place';
      case 'extra': return 'An extra ' + el.label + ' was painted in';
      case 'flipped': return 'The ' + el.label + ' faces the other way';
      case 'count': return 'The ' + el.label + ' has a different count';
      default: return 'A difference';
    }
  }

  // Build the forged twin: returns { elements, differences } where each
  // difference knows its centre (scene coords), radius and found flag.
  function forgeTwin(sceneIndex, baseElements, wantCount, seedText) {
    var scene = Twin.scenes.SCENES[sceneIndex];
    var rng = Twin.rng.makeRng(seedText || ('forge-' + sceneIndex));
    var forged = cloneElements(baseElements);
    var byId = {};
    forged.forEach(function (el) { byId[el.id] = el; });

    var typeOrder = rng.shuffle(TYPES.concat(TYPES)).slice(0, wantCount);
    // Guarantee variety: first six slots are always six different types.
    var head = rng.shuffle(TYPES);
    for (var i = 0; i < Math.min(6, wantCount); i++) typeOrder[i] = head[i];

    var used = {};
    var usedQuadrants = [0, 0, 0, 0];
    var differences = [];
    var extras = Twin.scenes.buildExtraCandidates(sceneIndex, seedText);
    var extraIndex = 0;

    function pickTarget(type) {
      var pool = baseElements.filter(function (el) {
        return !used[el.id] && suitableFor(type, el);
      });
      if (!pool.length) return null;
      // Prefer the least-used quadrant, then a random member of it.
      pool.sort(function (a, b) {
        return usedQuadrants[quadrantOf(a)] - usedQuadrants[quadrantOf(b)];
      });
      var bestQ = usedQuadrants[quadrantOf(pool[0])];
      var front = pool.filter(function (el) { return usedQuadrants[quadrantOf(el)] === bestQ; });
      return rng.pick(front);
    }

    typeOrder.forEach(function (type) {
      if (type === 'extra') {
        var extra = extras[extraIndex++ % extras.length];
        var added = {};
        for (var k in extra) added[k] = extra[k];
        added.id = 'extra-' + differences.length;
        forged.push(added);
        usedQuadrants[quadrantOf(added)]++;
        differences.push({
          id: differences.length, type: type, x: added.x, y: added.y,
          radius: Math.max(34, Math.max(added.w, added.h) * 0.62),
          label: describe(type, added), found: false, elementId: added.id
        });
        return;
      }
      var target = pickTarget(type);
      if (!target) return;
      used[target.id] = true;
      usedQuadrants[quadrantOf(target)]++;
      var twin = byId[target.id];
      var cx = target.x, cy = target.y;
      if (type === 'missing') {
        forged = forged.filter(function (el) { return el.id !== target.id; });
      } else if (type === 'colour') {
        var swap = COLOUR_SWAPS[twin.c] || COLOUR_SWAPS[twin.c2];
        if (swap && COLOUR_SWAPS[twin.c]) twin.c = swap;
        else twin.c2 = swap || '#c0392b';
        if (twin.layer === 1) { var old = twin.c; twin.c = twin.c2; twin.c2 = old; }
      } else if (type === 'moved') {
        var dx = (target.x < 280 ? 1 : -1) * rng.range(38, 56);
        var dy = rng.range(-14, 18);
        twin.x += dx; twin.y += dy;
        cx = target.x + dx / 2; cy = target.y + dy / 2;
      } else if (type === 'flipped') {
        twin.flip = !twin.flip;
      } else if (type === 'count') {
        twin.count = Math.max(1, twin.count + (rng.chance(0.5) ? 2 : -1));
        if (twin.count === target.count) twin.count = target.count + 2;
      }
      differences.push({
        id: differences.length, type: type, x: cx, y: cy,
        altX: twin && type === 'moved' ? twin.x : cx,
        altY: twin && type === 'moved' ? twin.y : cy,
        radius: Math.max(32, Math.min(60, Math.max(target.w, target.h) * 0.6)),
        label: describe(type, target), found: false, elementId: target.id
      });
    });

    forged.sort(function (a, b) { return a.layer - b.layer || a.y - b.y; });
    return { elements: forged, differences: differences, sceneName: scene.name };
  }

  // Hit test in scene coordinates; returns the nearest unfound difference.
  function differenceAt(differences, x, y, radiusScale) {
    var best = null, bestD = Infinity;
    differences.forEach(function (d) {
      if (d.found) return;
      var r = d.radius * (radiusScale || 1);
      var d1 = Twin.rng.dist2(x, y, d.x, d.y);
      var d2 = Twin.rng.dist2(x, y, d.altX != null ? d.altX : d.x, d.altY != null ? d.altY : d.y);
      var near = Math.min(d1, d2);
      if (near <= r * r && near < bestD) { best = d; bestD = near; }
    });
    return best;
  }

  Twin.differences = {
    TYPES: TYPES,
    TYPE_NAMES: TYPE_NAMES,
    cloneElements: cloneElements,
    forgeTwin: forgeTwin,
    differenceAt: differenceAt,
    describe: describe
  };
})();
