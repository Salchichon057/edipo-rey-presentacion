'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

/* md5 of the unchanged dist files of the npm package gsap@3.15.1. */
const VENDORED = {
  'gsap.min.js': 'ff86cb553ce59ae0ba7ece604333b233',
  'MotionPathPlugin.min.js': '795bd2295d5a466c5ea9bc15944d9f81',
  'DrawSVGPlugin.min.js': '4d2fe25ca32c71ec75df3004d04f90d9',
};

test('vendored GSAP files are the unchanged 3.15.1 builds', () => {
  Object.entries(VENDORED).forEach(([file, md5]) => {
    const bytes = fs.readFileSync(path.join(root, 'vendor', 'gsap', file));
    assert.equal(crypto.createHash('md5').update(bytes).digest('hex'), md5, file);
  });
});

test('index.html loads GSAP locally and before the deck scripts', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map((match) => match[1]);
  assert.deepEqual(scripts, [
    'vendor/gsap/gsap.min.js',
    'vendor/gsap/MotionPathPlugin.min.js',
    'vendor/gsap/DrawSVGPlugin.min.js',
    'slides.js',
    'map.js',
    'map-view.js',
    'app.js',
  ]);
});
