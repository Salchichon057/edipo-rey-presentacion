'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { createDeck, parseHash, keyAction, sceneFor, NAV_GUARD_MS } = require('../app.js');
const { slides } = require('../slides.js');

function setup(options) {
  let time = 1000;
  const clock = {
    now: () => time,
    advance: (ms) => {
      time += ms;
    },
  };
  const deck = createDeck(slides, Object.assign({ now: clock.now }, options));
  return { deck, clock };
}

function element(tagName, attributes) {
  return {
    tagName,
    isContentEditable: false,
    getAttribute: (name) => (attributes && name in attributes ? attributes[name] : null),
  };
}

test('starts on the cover at the first step', () => {
  const { deck } = setup();
  assert.deepEqual(deck.state(), { slideId: 'portada', index: 0, step: 0, total: slides.length });
});

test('starts on a known slide and falls back to the cover for unknown ids', () => {
  assert.equal(setup({ startId: 'cruce' }).deck.state().slideId, 'cruce');
  assert.equal(setup({ startId: 'no-existe' }).deck.state().slideId, 'portada');
});

test('next and previous walk every slide both ways and stop at the ends', () => {
  const { deck, clock } = setup();
  const forward = [deck.state().slideId];
  for (let i = 1; i < slides.length; i += 1) {
    clock.advance(NAV_GUARD_MS);
    assert.equal(deck.next(), true);
    forward.push(deck.state().slideId);
  }
  assert.deepEqual(forward, slides.map((slide) => slide.id));
  clock.advance(NAV_GUARD_MS);
  assert.equal(deck.next(), false);

  const backward = [deck.state().slideId];
  for (let i = 1; i < slides.length; i += 1) {
    clock.advance(NAV_GUARD_MS);
    assert.equal(deck.prev(), true);
    backward.push(deck.state().slideId);
  }
  assert.deepEqual(backward, slides.map((slide) => slide.id).reverse());
  clock.advance(NAV_GUARD_MS);
  assert.equal(deck.prev(), false);
});

test('a fast double click advances only once', () => {
  const { deck, clock } = setup();
  deck.next();
  clock.advance(80);
  assert.equal(deck.next(), false);
  assert.equal(deck.state().index, 1);
  clock.advance(NAV_GUARD_MS);
  assert.equal(deck.next(), true);
  assert.equal(deck.state().index, 2);
});

test('index jumps are immediate and land on the first step', () => {
  const { deck } = setup({ startId: 'contexto' });
  deck.setStep(1);
  assert.equal(deck.goTo('lecturas'), true);
  assert.deepEqual([deck.state().slideId, deck.state().step], ['lecturas', 0]);
  assert.equal(deck.goTo('testigos'), true);
  assert.deepEqual([deck.state().slideId, deck.state().step], ['testigos', 0]);
  assert.equal(deck.goTo('no-existe'), false);
  assert.equal(deck.state().slideId, 'testigos');
});

test('choosing the current slide in the index keeps its step', () => {
  const { deck } = setup({ startId: 'testigos' });
  deck.setStep(2);
  assert.equal(deck.goTo('testigos'), false);
  assert.equal(deck.state().step, 2);
});

test('reveal buttons set an exact step and never change the slide', () => {
  const { deck } = setup({ startId: 'testigos' });
  assert.equal(deck.setStep(1), true);
  assert.equal(deck.setStep(1), false);
  assert.equal(deck.setStep(3), true);
  assert.equal(deck.setStep(4), false);
  assert.equal(deck.setStep(-1), false);
  assert.deepEqual([deck.state().slideId, deck.state().step], ['testigos', 3]);
  assert.equal(deck.setStep(1), true);
  assert.equal(deck.state().step, 1);

  deck.goTo('contexto');
  assert.equal(deck.setStep(1), true);
  assert.equal(deck.setStep(2), false);
  deck.goTo('portada');
  assert.equal(deck.setStep(1), false);
});

test('re-entering a slide starts at its first step', () => {
  const { deck, clock } = setup({ startId: 'testigos' });
  deck.setStep(3);
  deck.next();
  clock.advance(NAV_GUARD_MS);
  deck.prev();
  assert.deepEqual([deck.state().slideId, deck.state().step], ['testigos', 0]);
});

test('first and last go to the cover and the sources', () => {
  const { deck } = setup({ startId: 'cruce' });
  assert.equal(deck.last(), true);
  assert.equal(deck.state().slideId, 'fuentes');
  assert.equal(deck.last(), false);
  assert.equal(deck.first(), true);
  assert.equal(deck.state().slideId, 'portada');
});

test('subscribers hear each change once and no-ops stay silent', () => {
  const { deck, clock } = setup();
  const heard = [];
  const stop = deck.subscribe((state, change) => heard.push(`${state.slideId}:${state.step}:${change}`));
  deck.next();
  deck.next();
  clock.advance(NAV_GUARD_MS);
  deck.prev();
  deck.goTo('testigos');
  deck.setStep(2);
  deck.setStep(2);
  stop();
  deck.next();
  assert.deepEqual(heard, ['contexto:0:slide', 'portada:0:slide', 'testigos:0:slide', 'testigos:2:step']);
});

test('parseHash reads #slide=id and rejects anything else', () => {
  assert.equal(parseHash('#slide=cruce'), 'cruce');
  assert.equal(parseHash(''), null);
  assert.equal(parseHash('#otra=cruce'), null);
  assert.equal(parseHash('#slide=%'), null);
  assert.equal(parseHash('#slide=Cruce!'), null);
});

test('keyAction maps presenter keys and respects focused controls', () => {
  const body = element('BODY');
  const press = (key, target, extra) => keyAction(Object.assign({ key, target }, extra));
  assert.equal(press('ArrowRight', body), 'next');
  assert.equal(press('PageDown', body), 'next');
  assert.equal(press('ArrowLeft', body), 'prev');
  assert.equal(press('PageUp', body), 'prev');
  assert.equal(press('Home', body), 'first');
  assert.equal(press('End', body), 'last');
  assert.equal(press('Escape', body), 'close');
  assert.equal(press('ArrowRight', element('BUTTON')), 'next');
  assert.equal(press('a', body), null);

  assert.equal(press('ArrowRight', element('BUTTON', { role: 'tab' })), null);
  assert.equal(press('Home', element('BUTTON', { role: 'tab' })), null);
  assert.equal(press('ArrowLeft', element('INPUT')), null);
  assert.equal(press('ArrowLeft', element('TEXTAREA')), null);
  assert.equal(press('ArrowLeft', element('SELECT')), null);
  assert.equal(press('ArrowLeft', Object.assign(element('DIV'), { isContentEditable: true })), null);
  assert.equal(press('ArrowLeft', body, { altKey: true }), null);
  assert.equal(press('ArrowRight', body, { ctrlKey: true }), null);
  assert.equal(press('ArrowRight', body, { metaKey: true }), null);
  assert.equal(press('Escape', element('BUTTON', { role: 'tab' })), 'close');
});

function slide(id) {
  return slides.find((candidate) => candidate.id === id);
}

test('sceneFor accumulates revealed steps and travels only the newest one', () => {
  const witnesses = slide('testigos');
  const start = sceneFor(witnesses, 0);
  assert.deepEqual(start.travel, []);
  assert.ok(!start.routes.includes('mensajero'));

  const messenger = sceneFor(witnesses, 1);
  assert.deepEqual(messenger.travel, ['mensajero']);
  assert.equal(messenger.card.image, witnesses.interaction.items[0].map.card.image);

  const ending = sceneFor(witnesses, 3);
  assert.deepEqual(ending.travel, []);
  ['mensajero', 'pastor', 'layo', 'llegada'].forEach((id) => assert.ok(ending.routes.includes(id), id));
  assert.equal(new Set(ending.routes).size, ending.routes.length);
});

test('sceneFor shows only the selected tab and keeps the slide base', () => {
  const readings = slide('lecturas');
  const colonus = sceneFor(readings, 1);
  assert.deepEqual(colonus.travel, ['colono']);
  const calderon = sceneFor(readings, 2);
  assert.deepEqual(calderon.travel, []);
  assert.ok(!calderon.routes.includes('colono'));
  assert.equal(calderon.card.at, undefined);
});

test('sceneFor marks the cover and the closing screens as dimmed backdrops', () => {
  assert.equal(sceneFor(slide('portada'), 0).dim, true);
  assert.equal(sceneFor(slide('fuentes'), 0).dim, true);
  assert.equal(sceneFor(slide('cruce'), 0).dim, false);
});

test('sceneFor lets a step lift the dimmed backdrop', () => {
  const closing = slide('actualidad');
  assert.equal(sceneFor(closing, 0).dim, true);
  assert.equal(sceneFor(closing, 1).dim, false);
  assert.deepEqual(sceneFor(closing, 2).travel, ['salida']);
});
