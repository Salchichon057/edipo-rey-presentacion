'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const content = require('../slides.js');
const map = require('../map.js');

const ROOT = path.join(__dirname, '..');
const CONSIGNA = ['contexto', 'autor', 'resena', 'analisis', 'intertextualidad'];

function itemsOf(slide) {
  return slide.interaction ? slide.interaction.items : [];
}

function visibleTexts(slide) {
  const texts = [slide.title, slide.subtitle, slide.lead, slide.question, slide.caption]
    .concat(slide.points || [], slide.sequence || []);
  itemsOf(slide).forEach((item) => {
    texts.push(item.label, item.heading, item.text);
    if (item.plate) texts.push(item.plate.title, item.plate.meta);
  });
  return texts.filter(Boolean);
}

function noteTexts(slide) {
  return [].concat(slide.notes.say, slide.notes.ask || [], slide.notes.bridge || []);
}

function words(text) {
  return text.trim().split(/\s+/).length;
}

function scenesOf(slide) {
  return [slide.map].concat(itemsOf(slide).map((item) => item.map)).filter(Boolean);
}

function imagesOf(slide) {
  return scenesOf(slide)
    .map((scene) => scene.card)
    .filter(Boolean)
    .map((card) => ({ src: card.image, alt: card.alt }));
}

test('slides have unique, stable, lowercase ids', () => {
  const ids = content.slides.map((slide) => slide.id);
  assert.equal(new Set(ids).size, ids.length);
  ids.forEach((id) => assert.match(id, /^[a-z0-9-]+$/));
  assert.equal(ids[0], 'portada');
  assert.equal(ids[ids.length - 1], 'fuentes');
});

test('the five consigna aspects are covered in order', () => {
  const order = content.aspects.map((aspect) => aspect.id);
  const positions = content.slides.map((slide) => order.indexOf(slide.aspect));
  positions.forEach((position, i) => {
    assert.ok(position >= 0, `unknown aspect on ${content.slides[i].id}`);
    if (i > 0) assert.ok(position >= positions[i - 1], `aspect order breaks at ${content.slides[i].id}`);
  });
  CONSIGNA.forEach((aspect) => {
    assert.ok(content.slides.some((slide) => slide.aspect === aspect), `${aspect} has no slide`);
  });
});

test('every image exists in assets and has alt text', () => {
  content.slides.forEach((slide) => {
    imagesOf(slide).forEach((image) => {
      assert.match(image.src, /^assets\/[a-z0-9-]+\.webp$/);
      assert.ok(fs.existsSync(path.join(ROOT, image.src)), `${image.src} is missing`);
      assert.ok(image.alt && image.alt.length > 10, `${image.src} needs alt text on ${slide.id}`);
    });
  });
});

test('interactions declare one button per state with its own text', () => {
  content.slides.forEach((slide) => {
    if (!slide.interaction) return;
    const { type, label, items } = slide.interaction;
    assert.ok(['tabs', 'steps'].includes(type), `${slide.id} has type ${type}`);
    assert.ok(label, `${slide.id} interaction needs an accessible label`);
    assert.ok(items.length >= (type === 'tabs' ? 2 : 1), `${slide.id} has too few items`);
    items.forEach((item) => {
      assert.ok(item.label && item.text, `${slide.id} item needs label and text`);
    });
  });
  const witnesses = content.slides.find((slide) => slide.id === 'testigos');
  assert.equal(witnesses.interaction.type, 'steps');
  assert.equal(witnesses.interaction.items.length, 3);
});

test('presenter notes cover every slide and add up to a 10-15 minute talk', () => {
  let minutes = 0;
  content.slides.forEach((slide) => {
    assert.ok(slide.notes && slide.notes.say.length > 0, `${slide.id} has no notes`);
    assert.ok(slide.notes.minutes > 0, `${slide.id} has no time`);
    minutes += slide.notes.minutes;
  });
  assert.ok(minutes >= 10 && minutes <= 15, `total is ${minutes} minutes`);
});

test('references point to declared https sources', () => {
  const numbers = content.sources.map((source) => source.n);
  content.sources.forEach((source) => {
    assert.match(source.url, /^https:\/\//);
    assert.ok(source.title && source.author, `source ${source.n} needs author and title`);
  });
  content.slides.forEach((slide) => {
    (slide.refs || []).forEach((ref) => {
      assert.ok(numbers.includes(ref), `${slide.id} cites unknown source ${ref}`);
    });
  });
});

test('on-screen text stays short enough to project', () => {
  content.slides.forEach((slide) => {
    if (slide.lead) assert.ok(words(slide.lead) <= 25, `${slide.id} lead is too long`);
    (slide.points || []).forEach((point) => assert.ok(words(point) <= 9, `${slide.id} point: ${point}`));
    itemsOf(slide).forEach((item) => {
      assert.ok(words(item.label) <= 4, `${slide.id} button: ${item.label}`);
      assert.ok(words(item.text) <= 25, `${slide.id} item: ${item.text}`);
    });
  });
});

test('the ending separates asking for exile from carrying it out', () => {
  const screen = content.slides.flatMap(visibleTexts).join(' ');
  assert.match(screen, /pide el destierro/);
  assert.doesNotMatch(screen, /(fue|es) desterrado|lo destierran|parte al destierro/);
});

test('no exact premiere date is presented as a fact', () => {
  content.slides.forEach((slide) => {
    visibleTexts(slide).concat(noteTexts(slide)).forEach((text) => {
      assert.doesNotMatch(text, /\b429\b/, `${slide.id}: ${text}`);
    });
  });
});

test('map scenes only use known places, routes and timeline events', () => {
  const events = content.timeline.events.map((event) => event.id);
  content.slides.forEach((slide) => {
    assert.ok(slide.map, `${slide.id} has no map scene`);
    scenesOf(slide).forEach((scene) => {
      (scene.focus || []).concat(scene.active || []).forEach((id) => assert.ok(map.places[id], `${slide.id}: place ${id}`));
      (scene.routes || []).concat(scene.travel || []).forEach((id) => assert.ok(map.routes[id], `${slide.id}: route ${id}`));
      if (scene.card && scene.card.at) assert.ok(map.places[scene.card.at], `${slide.id}: card at ${scene.card.at}`);
      if (scene.card && !scene.card.at) assert.ok(scene.card.caption, `${slide.id}: off-map card needs a caption`);
      if (scene.numbers) assert.ok(['chronology', 'discovery'].includes(scene.numbers));
    });
    (slide.timeline || []).forEach((id) => assert.ok(events.includes(id), `${slide.id}: timeline ${id}`));
  });
});

test('the witnesses retrace the journey backwards, step by step', () => {
  const travels = (id) => content.slides.find((slide) => slide.id === id).interaction.items.map((item) => (item.map && item.map.travel) || []);
  assert.deepEqual(travels('cruce'), [['layo'], ['oraculo', 'huida']]);
  assert.deepEqual(travels('testigos'), [['mensajero'], ['pastor'], []]);
});

test('the exile is drawn as a request that goes nowhere', () => {
  const ending = content.slides.find((slide) => slide.id === 'actualidad').interaction.items[1];
  assert.deepEqual(ending.map.travel, ['salida']);
  assert.equal(map.routes.salida.to, undefined);
  assert.equal(map.routes.salida.kind, 'request');
});

test('the play band ends no later than the death of Sophocles', () => {
  const events = Object.fromEntries(content.timeline.events.map((event) => [event.id, event]));
  assert.ok(events.obra.to >= events.muere.year, 'Edipo rey cannot be dated after 406 BC');
});
