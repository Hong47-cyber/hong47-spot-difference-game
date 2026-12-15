// The twelve gallery paintings: palettes, motifs and deterministic
// element lists. Every scene is built from the same element vocabulary,
// so a difference can hide on any object the painter knows how to draw.
(function () {
  'use strict';
  var Twin = window.TwinCanvas = window.TwinCanvas || {};
  var SCENE_W = 560, SCENE_H = 500;

  // name, place, backdrop kind, palette, structure kinds, prop kinds,
  // foreground kinds, sky props, seconds, differences, one-line brief.
  var SCENES = [
    { name: 'Harbor Dawn', place: 'Painting I · the working quay', backdrop: 'sea',
      sky: ['#f7c873', '#fdeecb'], far: '#7fa3a1', ground: '#3e7d86', ground2: '#2f6570',
      ink: '#26343a', accent: '#c7502e', sun: '#fff3c4', night: false,
      walls: ['#f2e3c6', '#e8b4a0', '#b7cdb8', '#f4d58d', '#d9e2ec'],
      roofs: ['#b5502f', '#7a4a35', '#486581', '#a03d2d', '#5d7a52'],
      structures: ['house', 'house', 'tower', 'house', 'shop'],
      props: ['boat', 'lamp', 'crate', 'barrel', 'boat', 'sign', 'cat'],
      fore: ['crate', 'barrel', 'rock', 'plant', 'crate', 'rock'],
      skyProps: ['cloud', 'bird', 'cloud', 'bird', 'flag'],
      seconds: 150, diffs: 7, brief: 'Gulls, masts and morning crates on the quay.' },
    { name: 'Bakery Lane', place: 'Painting II · shutters opening', backdrop: 'town',
      sky: ['#a8d3e6', '#fdf3d8'], far: '#9db8a4', ground: '#cbb59a', ground2: '#b39a7c',
      ink: '#3a2e28', accent: '#c7502e', sun: '#fff7d6', night: false,
      walls: ['#f6e7ce', '#f0c9a8', '#dfe8d5', '#f7dcc4', '#e5d3e8'],
      roofs: ['#a8542f', '#7c5a3a', '#93503a', '#5f7052', '#845ec2'],
      structures: ['shop', 'house', 'shop', 'shop', 'house'],
      props: ['plant', 'sign', 'cat', 'crate', 'lamp', 'plant', 'barrel'],
      fore: ['pot', 'crate', 'plant', 'pot', 'rock', 'crate'],
      skyProps: ['cloud', 'bird', 'bunting', 'cloud', 'bird'],
      seconds: 150, diffs: 7, brief: 'Awnings, loaves and one very patient cat.' },
    { name: 'Observatory Hill', place: 'Painting III · first stars', backdrop: 'hill',
      sky: ['#2e4468', '#7d8fb0'], far: '#43536e', ground: '#4c6448', ground2: '#3a4f39',
      ink: '#1d2733', accent: '#e0a458', sun: '#f4ead2', night: true,
      walls: ['#e8e2d2', '#cfd8e4', '#e2d5bd', '#d8e0d0', '#e8d8c8'],
      roofs: ['#5a6d8a', '#46586e', '#6d7f5e', '#7a5a44', '#546a7a'],
      structures: ['dome', 'house', 'dome', 'tower', 'house'],
      props: ['tree', 'lamp', 'sign', 'fence', 'tree', 'crate', 'cat'],
      fore: ['rock', 'plant', 'fence', 'rock', 'pot', 'plant'],
      skyProps: ['star', 'star', 'cloud', 'star', 'bird'],
      seconds: 145, diffs: 8, brief: 'Brass domes under a sky filling with stars.' },
    { name: 'Market Morning', place: 'Painting IV · first customers', backdrop: 'town',
      sky: ['#f9d976', '#fff3d6'], far: '#a8b89a', ground: '#d9bd93', ground2: '#c2a478',
      ink: '#40342a', accent: '#b5502f', sun: '#fff7d6', night: false,
      walls: ['#f4e3c2', '#ecc9a3', '#d8e4c8', '#f2d5b8', '#e8dcc0'],
      roofs: ['#c05a34', '#7d9b57', '#d9a441', '#a03d2d', '#4f7d8a'],
      structures: ['stall', 'stall', 'house', 'stall', 'stall'],
      props: ['crate', 'barrel', 'plant', 'sign', 'crate', 'lamp', 'cat'],
      fore: ['crate', 'pot', 'barrel', 'crate', 'plant', 'crate'],
      skyProps: ['bunting', 'cloud', 'bird', 'bunting', 'cloud'],
      seconds: 145, diffs: 8, brief: 'Striped canopies and crates stacked high.' },
    { name: 'Station Platform', place: 'Painting V · the 8:10 to the coast', backdrop: 'station',
      sky: ['#b8d4e8', '#f2ead8'], far: '#8fa3b0', ground: '#9a9186', ground2: '#7e766c',
      ink: '#2c3438', accent: '#a03d2d', sun: '#fff7d6', night: false,
      walls: ['#e8ddc8', '#d8c8a8', '#c8d4dc', '#e4d4b8', '#dccabc'],
      roofs: ['#5a6d7a', '#7a4a35', '#486581', '#6d5a44', '#546a5e'],
      structures: ['carriage', 'tower', 'carriage', 'house', 'carriage'],
      props: ['lamp', 'sign', 'crate', 'barrel', 'lamp', 'cat', 'plant'],
      fore: ['crate', 'barrel', 'crate', 'rock', 'crate', 'pot'],
      skyProps: ['cloud', 'bird', 'cloud', 'flag', 'bird'],
      seconds: 140, diffs: 8, brief: 'Carriages, clocks and luggage for the coast.' },
    { name: 'The Conservatory', place: 'Painting VI · glass and green', backdrop: 'garden',
      sky: ['#cfe8d8', '#f4f7e2'], far: '#7fa88a', ground: '#7d9b57', ground2: '#64804a',
      ink: '#2e4034', accent: '#c7502e', sun: '#fff7d6', night: false,
      walls: ['#eef2e2', '#dcead8', '#f2ecd8', '#e2eedd', '#e8f0e0'],
      roofs: ['#5d8a6a', '#4f7d6a', '#7a9b57', '#5d7a52', '#6a8a7a'],
      structures: ['glasshouse', 'glasshouse', 'house', 'glasshouse', 'glasshouse'],
      props: ['tree', 'plant', 'pot', 'bird', 'plant', 'sign', 'cat'],
      fore: ['pot', 'plant', 'pot', 'rock', 'plant', 'pot'],
      skyProps: ['cloud', 'bird', 'cloud', 'bird', 'bunting'],
      seconds: 140, diffs: 8, brief: 'Palms under glass, pots in strict rows.' },
    { name: 'Lighthouse Cove', place: 'Painting VII · tide going out', backdrop: 'sea',
      sky: ['#f2a65a', '#fde3c0'], far: '#6d8a94', ground: '#4a7d8a', ground2: '#38626e',
      ink: '#26343a', accent: '#c0392b', sun: '#ffe9b8', night: false,
      walls: ['#f4ead8', '#e8dcc8', '#d8e2e8', '#f0e0c8', '#e2d8c4'],
      roofs: ['#a03d2d', '#546a7a', '#7a4a35', '#486581', '#93503a'],
      structures: ['house', 'lighthouse', 'house', 'house', 'shop'],
      props: ['boat', 'rock', 'lamp', 'crate', 'boat', 'sign', 'barrel'],
      fore: ['rock', 'crate', 'rock', 'barrel', 'rock', 'plant'],
      skyProps: ['bird', 'cloud', 'bird', 'cloud', 'flag'],
      seconds: 135, diffs: 9, brief: 'One striped tower watching over the cove.' },
    { name: 'Forest Camp', place: 'Painting VIII · supper on the fire', backdrop: 'forest',
      sky: ['#e8a86a', '#f7e0bc'], far: '#4c6448', ground: '#5d7a4a', ground2: '#49623c',
      ink: '#2c3626', accent: '#d97b36', sun: '#ffe9b8', night: false,
      walls: ['#e8dcc0', '#dcc8a8', '#e2d4b8', '#d8c4a0', '#e8d8b8'],
      roofs: ['#a8542f', '#7d9b57', '#93503a', '#5f7052', '#c07a3a'],
      structures: ['tent', 'tent', 'house', 'tent', 'tent'],
      props: ['tree', 'lantern', 'sign', 'crate', 'tree', 'cat', 'barrel'],
      fore: ['rock', 'plant', 'crate', 'rock', 'pot', 'plant'],
      skyProps: ['bird', 'cloud', 'bunting', 'bird', 'cloud'],
      seconds: 135, diffs: 9, brief: 'Canvas, lanterns and pines in every direction.' },
    { name: 'Aquarium Hall', place: 'Painting IX · behind the glass', backdrop: 'hall',
      sky: ['#9fd4d8', '#d8f0ec'], far: '#5d8a94', ground: '#c8bfa8', ground2: '#a89e86',
      ink: '#22383e', accent: '#d97b36', sun: '#eafaf4', night: false,
      walls: ['#d8ecec', '#c8e2e8', '#e2f0e8', '#d0e8dc', '#e8f0dc'],
      roofs: ['#3e7d86', '#2f6570', '#4a8a7a', '#38626e', '#5d8a6a'],
      structures: ['tank', 'tank', 'tank', 'tank', 'tank'],
      props: ['plant', 'lamp', 'sign', 'pot', 'plant', 'crate', 'cat'],
      fore: ['pot', 'plant', 'rock', 'pot', 'plant', 'crate'],
      skyProps: ['fish', 'fish', 'bunting', 'fish', 'bird'],
      seconds: 130, diffs: 9, brief: 'Tanks of slow fish and swaying weed.' },
    { name: 'The Old Library', place: 'Painting X · closing time', backdrop: 'library',
      sky: ['#e8dcc0', '#f7efdc'], far: '#a88f6d', ground: '#8a6d4f', ground2: '#725a40',
      ink: '#382c20', accent: '#a03d2d', sun: '#fff3d6', night: false,
      walls: ['#f0e6d2', '#e8dcc4', '#e2d4b8', '#ece0c8', '#e6d8bc'],
      roofs: ['#7a4a35', '#5d4a35', '#93503a', '#6d5a44', '#845a3a'],
      structures: ['shelf', 'shelf', 'shelf', 'shelf', 'shelf'],
      props: ['lamp', 'bookstack', 'sign', 'cat', 'lamp', 'plant', 'bookstack'],
      fore: ['bookstack', 'crate', 'bookstack', 'pot', 'bookstack', 'rock'],
      skyProps: ['bunting', 'cloud', 'bird', 'bunting', 'star'],
      seconds: 130, diffs: 9, brief: 'Ten thousand spines, and a cat asleep on one.' },
    { name: 'Farm Fair', place: 'Painting XI · prize vegetables', backdrop: 'farm',
      sky: ['#a8d8e8', '#fdf3d8'], far: '#8ab07a', ground: '#8ab05e', ground2: '#729650',
      ink: '#34402a', accent: '#c0392b', sun: '#fff7d6', night: false,
      walls: ['#c0503c', '#e8dcc0', '#d8c8a8', '#c86a4a', '#e2d4b8'],
      roofs: ['#7a4a35', '#a8542f', '#5f7052', '#93503a', '#6d5a44'],
      structures: ['barn', 'house', 'barn', 'stall', 'barn'],
      props: ['fence', 'sheep', 'tree', 'sign', 'crate', 'sheep', 'barrel'],
      fore: ['crate', 'plant', 'rock', 'pot', 'crate', 'plant'],
      skyProps: ['cloud', 'bird', 'bunting', 'cloud', 'balloon'],
      seconds: 125, diffs: 10, brief: 'Barns, bunting and sheep with opinions.' },
    { name: 'Night Market', place: 'Painting XII · the forger\'s favourite', backdrop: 'night',
      sky: ['#26324e', '#54627e'], far: '#36425c', ground: '#6d5a4a', ground2: '#57473b',
      ink: '#1c2430', accent: '#e8a13a', sun: '#f4ead2', night: true,
      walls: ['#e8dcc8', '#dcc4a8', '#e2d0b4', '#d8c8b0', '#e8d8bc'],
      roofs: ['#c05a34', '#d9a441', '#a03d2d', '#7d9b57', '#4f7d8a'],
      structures: ['stall', 'stall', 'house', 'stall', 'stall'],
      props: ['lantern', 'crate', 'sign', 'lantern', 'cat', 'barrel', 'plant'],
      fore: ['crate', 'pot', 'lantern', 'crate', 'barrel', 'pot'],
      skyProps: ['star', 'lantern', 'bunting', 'star', 'lantern'],
      seconds: 120, diffs: 10, brief: 'Lantern light, last stalls, sharpest eyes.' }
  ];

  var PROP_COLORS = ['#c7502e', '#d9a441', '#4f7d8a', '#7d9b57', '#a03d2d',
    '#e07a4a', '#5d8a6a', '#c98a3a', '#7a5a8a', '#486581'];
  var LABELS = {
    house: 'cottage', shop: 'shopfront', stall: 'market stall', dome: 'observatory dome',
    tower: 'clock tower', carriage: 'railway carriage', glasshouse: 'glasshouse',
    lighthouse: 'lighthouse', tent: 'canvas tent', tank: 'fish tank', shelf: 'bookcase',
    barn: 'barn', tree: 'tree', lamp: 'street lamp', crate: 'crate', barrel: 'barrel',
    plant: 'potted plant', sign: 'hanging sign', boat: 'fishing boat', cat: 'cat',
    bird: 'bird', cloud: 'cloud', star: 'bright star', lantern: 'lantern', pot: 'flower pot',
    bookstack: 'stack of books', fish: 'fish', sheep: 'sheep', rock: 'rock',
    fence: 'fence', balloon: 'balloon', flag: 'flag', bunting: 'bunting string'
  };

  function makeElement(id, kind, x, y, w, h, rng, palette, layer) {
    return {
      id: id, kind: kind, x: x, y: y, w: w, h: h,
      c: rng.pick(palette), c2: rng.pick(PROP_COLORS),
      flip: rng.chance(0.5), count: rng.int(2, 5),
      variant: rng.int(0, 3), label: LABELS[kind] || kind, layer: layer
    };
  }

  // Build one painting's element list. Same seed -> same painting, always.
  function buildSceneElements(sceneIndex, seedText) {
    var scene = SCENES[sceneIndex];
    var rng = Twin.rng.makeRng(seedText || ('scene-' + sceneIndex));
    var els = [];
    var id = 0;

    // Sky props: clouds, birds, stars, bunting across the top.
    scene.skyProps.forEach(function (kind, i) {
      var x = 55 + i * 112 + rng.range(-16, 16);
      var y = kind === 'bunting' ? 52 : rng.range(48, 118);
      var w = kind === 'bunting' ? 150 : rng.range(44, 76);
      var h = kind === 'bunting' ? 34 : rng.range(26, 44);
      if (kind === 'star') { w = 30; h = 30; }
      if (kind === 'balloon') { w = 46; h = 62; y = 92; }
      els.push(makeElement('e' + (id++), kind, x, y, w, h, rng,
        scene.night ? ['#f4ead2', '#e8dcc0', '#ffffff'] : ['#ffffff', '#fdf6e3', '#f2e8d8'], 0));
    });

    // Structure row: five buildings / stalls / shelves along the horizon.
    var slots = [66, 172, 280, 388, 494];
    scene.structures.forEach(function (kind, i) {
      var tall = kind === 'lighthouse' || kind === 'tower';
      var w = tall ? rng.range(58, 70) : rng.range(88, 104);
      var h = tall ? rng.range(210, 240) : rng.range(128, 168);
      var el = makeElement('e' + (id++), kind, slots[i] + rng.range(-6, 6),
        338 - h / 2, w, h, rng, scene.walls, 1);
      el.c2 = scene.roofs[i % scene.roofs.length];
      el.count = rng.int(2, 4);
      els.push(el);
    });

    // Prop row in front of the structures.
    var propX = [40, 108, 176, 244, 316, 384, 452, 520];
    scene.props.forEach(function (kind, i) {
      var x = propX[i % propX.length] + rng.range(-10, 10);
      var sizes = {
        boat: [104, 62], tree: [66, 118], lamp: [30, 104], sign: [54, 76],
        cat: [52, 40], sheep: [72, 52], fence: [96, 44], lantern: [34, 84]
      };
      var s = sizes[kind] || [rng.range(44, 62), rng.range(48, 72)];
      var base = kind === 'boat' ? 402 : 428;
      els.push(makeElement('e' + (id++), kind, x, base - s[1] / 2, s[0], s[1], rng, PROP_COLORS, 2));
    });

    // Foreground clutter along the bottom edge.
    var foreX = [36, 122, 208, 294, 380, 466, 532];
    scene.fore.forEach(function (kind, i) {
      var w = rng.range(40, 62), h = rng.range(34, 56);
      els.push(makeElement('e' + (id++), kind, foreX[i % foreX.length] + rng.range(-8, 8),
        486 - h / 2, w, h, rng, PROP_COLORS, 3));
    });

    // Scattered small details: flowers, stones, shells, sparks of colour.
    for (var k = 0; k < (scene.night ? 15 : 26); k++) {
      var kind2 = scene.night ? 'star' : (rng.chance(0.55) ? 'plant' : 'rock');
      var el2 = makeElement('e' + (id++), kind2, rng.range(24, 536),
        scene.night ? rng.range(30, 190) : rng.range(398, 482),
        scene.night ? rng.range(11, 19) : rng.range(16, 28),
        scene.night ? rng.range(11, 19) : rng.range(14, 26),
        rng, PROP_COLORS, scene.night ? 0 : 3);
      el2.small = true;
      els.push(el2);
    }

    els.sort(function (a, b) { return a.layer - b.layer || a.y - b.y; });
    return els;
  }

  // Candidate objects that exist only in the forged copy ("extra" diffs).
  function buildExtraCandidates(sceneIndex, seedText) {
    var rng = Twin.rng.makeRng((seedText || ('scene-' + sceneIndex)) + '-extra');
    var kinds = ['lantern', 'cat', 'bird', 'crate', 'plant', 'balloon', 'sign', 'barrel'];
    var spots = [[92, 392], [468, 392], [280, 448], [150, 150], [412, 150], [280, 96]];
    return spots.map(function (spot, i) {
      var kind = kinds[(i + sceneIndex) % kinds.length];
      var sizes = { lantern: [34, 84], cat: [52, 40], bird: [48, 34], crate: [52, 48],
        plant: [48, 60], balloon: [46, 62], sign: [54, 76], barrel: [46, 58] };
      var s = sizes[kind];
      var el = makeElement('extra' + i, kind, spot[0] + rng.range(-14, 14), spot[1], s[0], s[1], rng, PROP_COLORS, 4);
      return el;
    });
  }

  Twin.scenes = {
    SCENE_W: SCENE_W,
    SCENE_H: SCENE_H,
    SCENES: SCENES,
    PROP_COLORS: PROP_COLORS,
    LABELS: LABELS,
    buildSceneElements: buildSceneElements,
    buildExtraCandidates: buildExtraCandidates,
    totalDifferences: function () {
      return SCENES.reduce(function (sum, s) { return sum + s.diffs; }, 0);
    }
  };
})();
