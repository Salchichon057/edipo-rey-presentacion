'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const content = require('../slides.js');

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

function imagesOf(slide) {
  const images = [];
  if (slide.image) images.push({ src: slide.image, alt: slide.alt });
  itemsOf(slide).forEach((item) => {
    if (item.image) images.push({ src: item.image, alt: item.alt });
  });
  return images;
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
