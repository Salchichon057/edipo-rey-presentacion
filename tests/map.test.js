'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const map = require('../map.js');

test('every place projects inside the world and lies on land', () => {
  Object.keys(map.places).forEach((id) => {
    const [x, y] = map.project(map.places[id].at);
    assert.ok(x > 0 && x < map.WORLD.width, `${id} x=${x}`);
    assert.ok(y > 0 && y < map.WORLD.height, `${id} y=${y}`);
    assert.ok(map.onLand(map.places[id].at), `${id} is in the sea`);
  });
});

test('sea labels sit on water and region labels on land', () => {
  map.labels.forEach((label) => {
    if (label.kind === 'sea') assert.equal(map.onLand(label.at), false, `${label.text} is on land`);
    else assert.equal(map.onLand(label.at), true, `${label.text} is in the sea`);
  });
});

test('land routes stay on land and the sea crossing stays at sea', () => {
  Object.keys(map.routes).forEach((id) => {
    const route = map.routes[id];
    assert.ok(map.places[route.from], `${id} starts nowhere`);
    assert.ok(route.to ? map.places[route.to] : route.end, `${id} ends nowhere`);
    if (route.kind === 'land') {
      map.routePoints(id).forEach((point) => assert.ok(map.onLand(point), `${id} leaves land at ${point}`));
    }
    if (route.kind === 'sea') {
      route.via.forEach((point) => assert.equal(map.onLand(point), false, `${id} crosses land at ${point}`));
    }
  });
});

test('Oedipus journey closes a loop that starts and ends in Thebes', () => {
  const stops = map.loop.map((id) => [map.routes[id].from, map.routes[id].to]);
  assert.equal(stops[0][0], 'tebas');
  assert.equal(stops[stops.length - 1][1], 'tebas');
  for (let i = 1; i < stops.length; i += 1) assert.equal(stops[i][0], stops[i - 1][1]);
});

test('the discovery order runs the journey backwards', () => {
  const { chronology, discovery } = map.numbering;
  const loopByTime = map.loop.slice().sort((a, b) => chronology[a] - chronology[b]);
  const loopByDiscovery = map.loop.slice().sort((a, b) => discovery[a] - discovery[b]);
  assert.deepEqual(loopByTime, map.loop);
  assert.equal(loopByDiscovery[0], 'llegada');
  assert.equal(loopByDiscovery[loopByDiscovery.length - 1], 'pastor');
});

test('smoothPath draws a cubic path through the projected points', () => {
  const d = map.smoothPath(map.routePoints('huida'));
  const start = map.project(map.places.delfos.at);
  const end = map.project(map.places.cruce.at);
  assert.ok(d.startsWith(`M${start[0]} ${start[1]}`));
  assert.ok(d.endsWith(`${end[0]} ${end[1]}`));
  assert.equal((d.match(/C/g) || []).length, map.routePoints('huida').length - 1);
  assert.ok(map.smoothPath(map.land.salamis, true).endsWith('Z'));
});
