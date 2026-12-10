/*
 * Map view: renders EdipoMap as SVG and plays scenes with GSAP.
 * A scene is { focus, routes, travel, active, card, numbers, dim }.
 * Every show() kills the previous timeline, so a new step always wins.
 */
(function (root) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var SCREEN_PAD = 10;
  var MIN_BOX = { w: 340, h: 240 };
  var CAMERA_SECONDS = 0.9;
  var MASK_PAD = 90;
  var CAPTION_CHARS = 'Pide el destierro'.length;

  function svgEl(tag, attributes, children) {
    var el = root.document.createElementNS(NS, tag);
    Object.keys(attributes || {}).forEach(function (name) {
      if (attributes[name] !== null && attributes[name] !== undefined) el.setAttribute(name, attributes[name]);
    });
    (children || []).forEach(function (child) {
      if (child) el.appendChild(child);
    });
    return el;
  }

  function create(options) {
    var data = options.data;
    var host = options.host;
    var cardEl = options.card;
    var leader = options.leader;
    var getLayout = options.layout;
    var gsap = root.gsap;
    var reduced = root.matchMedia('(prefers-reduced-motion: reduce)');
    gsap.registerPlugin(root.MotionPathPlugin, root.DrawSVGPlugin);
    /* Keep the wall clock: a slow first paint must not postpone the card. */
    gsap.ticker.lagSmoothing(0);

    var cam = { x: 0, y: 0, w: data.WORLD.width, h: data.WORLD.height };
    var current = null;
    var shownCard = null;
    var playing = null;
    var cardImage = cardEl.querySelector('img');
    var cardCaption = cardEl.querySelector('figcaption');
    var leaderLine = leader.querySelector('line');
    var leaderDot = leader.querySelector('circle');

    var svg = svgEl('svg', {
      class: 'map-svg',
      viewBox: '0 0 ' + data.WORLD.width + ' ' + data.WORLD.height,
      preserveAspectRatio: 'xMidYMid slice',
      focusable: 'false',
      'aria-hidden': 'true',
    });
    var defs = svgEl('defs', null, [
      svgEl(
        'pattern',
        { id: 'land-hatch', patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(35)' },
        [svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 9, class: 'hatch-line' })]
      ),
      arrowMarker('arrow-edipo'),
      arrowMarker('arrow-other'),
    ]);
    svg.appendChild(defs);
    svg.appendChild(svgEl('rect', { class: 'sea', x: -3000, y: -3000, width: 7600, height: 6900 }));

    var landLayer = svgEl('g', { class: 'land-layer' });
    Object.keys(data.land).forEach(function (name) {
      var d = data.smoothPath(data.land[name], true);
      landLayer.appendChild(svgEl('path', { class: 'coast-glow', d: d }));
      landLayer.appendChild(svgEl('path', { class: 'land', d: d }));
      landLayer.appendChild(svgEl('path', { class: 'land-texture', d: d }));
    });
    svg.appendChild(landLayer);

    var labelLayer = svgEl('g', { class: 'label-layer' });
    data.labels.forEach(function (label) {
      var xy = data.project(label.at);
      labelLayer.appendChild(
        svgEl('g', { transform: 'translate(' + xy[0] + ' ' + xy[1] + ')' }, [
          svgEl('g', { class: 'scaled' }, [
            textEl((label.kind === 'mountain' ? '▲ ' : '') + label.text, { class: 'map-label map-label--' + label.kind }),
          ]),
        ])
      );
    });
    svg.appendChild(labelLayer);

    var routeLayer = svgEl('g', { class: 'route-layer' });
    var routeEls = {};
    Object.keys(data.routes).forEach(function (id) {
      var route = data.routes[id];
      var d = data.smoothPath(data.routePoints(id));
      var reveal = svgEl('path', { class: 'route-reveal', d: d });
      var mask = svgEl('mask', { id: 'reveal-' + id, maskUnits: 'userSpaceOnUse' }, [reveal]);
      defs.appendChild(mask);
      var line = svgEl('path', { class: 'route-line', d: d, mask: 'url(#reveal-' + id + ')' });
      var group = svgEl('g', {
        class: 'route',
        'data-route': id,
        'data-tone': route.tone,
        'data-kind': route.kind,
        'data-state': 'hidden',
      }, [line]);
      routeLayer.appendChild(group);
      routeEls[id] = { group: group, line: line, reveal: reveal, mask: mask };
    });
    svg.appendChild(routeLayer);

    var badgeLayer = svgEl('g', { class: 'badge-layer' });
    var pinLayer = svgEl('g', { class: 'pin-layer' });
    var pinEls = {};
    Object.keys(data.places).forEach(function (id) {
      var place = data.places[id];
      var xy = data.project(place.at);
      var mark =
        place.kind === 'mountain'
          ? svgEl('path', { class: 'pin-mark pin-mark--mountain', d: 'M-10 7L0 -10L10 7Z' })
          : svgEl('circle', { class: 'pin-mark', r: 7 });
      var group = svgEl('g', { class: 'pin', 'data-place': id, 'data-state': 'hidden', transform: 'translate(' + xy[0] + ' ' + xy[1] + ')' }, [
        svgEl('g', { class: 'scaled' }, [svgEl('circle', { class: 'pin-pulse', r: 16 }), mark, pinLabel(place)]),
      ]);
      pinLayer.appendChild(group);
      pinEls[id] = group;
    });
    svg.appendChild(badgeLayer);
    svg.appendChild(pinLayer);

    var tokenLabel = textEl('', { class: 'token-label', y: -22, 'text-anchor': 'middle' });
    var token = svgEl('g', { class: 'token', 'data-state': 'hidden' }, [
      svgEl('g', { class: 'scaled' }, [svgEl('circle', { class: 'token-halo', r: 15 }), svgEl('circle', { class: 'token-dot', r: 8 }), tokenLabel]),
    ]);
    svg.appendChild(token);
    host.appendChild(svg);

    /* Badges and route captions need the rendered paths to find their points. */
    var badgeEls = {};
    var badgeText = {};
    Object.keys(data.routes).forEach(function (id) {
      var route = data.routes[id];
      var line = routeEls[id].line;
      var length = line.getTotalLength();
      /* A tight mask region keeps the offscreen mask surface small. */
      var box = line.getBBox();
      var mask = routeEls[id].mask;
      mask.setAttribute('x', box.x - MASK_PAD);
      mask.setAttribute('y', box.y - MASK_PAD);
      mask.setAttribute('width', box.width + MASK_PAD * 2);
      mask.setAttribute('height', box.height + MASK_PAD * 2);
      var inNumbering = data.numbering.chronology[id] || data.numbering.discovery[id];
      if (inNumbering) {
        var mid = line.getPointAtLength(length * 0.5);
        var text = textEl('', { class: 'badge-text', y: 5, 'text-anchor': 'middle' });
        var badge = svgEl('g', { class: 'badge', 'data-state': 'hidden', transform: 'translate(' + mid.x + ' ' + mid.y + ')' }, [
          svgEl('g', { class: 'scaled' }, [svgEl('circle', { class: 'badge-disc', r: 14 }), text]),
        ]);
        badgeLayer.appendChild(badge);
        badgeEls[id] = badge;
        badgeText[id] = text;
      }
      var caption = route.kind === 'sight' ? 'Atenas mira a Tebas' : route.kind === 'request' ? 'Pide el destierro' : null;
      if (caption) {
        var at = line.getPointAtLength(route.kind === 'request' ? length : length * 0.5);
        routeEls[id].group.appendChild(
          svgEl('g', { transform: 'translate(' + at.x + ' ' + at.y + ')' }, [
            svgEl('g', { class: 'scaled' }, [
              textEl(caption, { class: 'route-caption', x: route.kind === 'request' ? 10 : 0, y: route.kind === 'request' ? 5 : -12 }),
            ]),
          ])
        );
      }
    });

    function arrowMarker(id) {
      return svgEl(
        'marker',
        { id: id, viewBox: '0 0 10 10', refX: 17, refY: 5, markerWidth: 3.4, markerHeight: 3.4, orient: 'auto-start-reverse' },
        [svgEl('path', { class: id, d: 'M0 1L9 5L0 9Z' })]
      );
    }

    function textEl(content, attributes) {
      var el = svgEl('text', attributes);
      el.textContent = content;
      return el;
    }

    function pinLabel(place) {
      var spot = {
        right: { x: 16, y: 6, anchor: 'start' },
        left: { x: -16, y: 6, anchor: 'end' },
        below: { x: 0, y: 30, anchor: 'middle' },
        above: { x: 0, y: -18, anchor: 'middle' },
      }[place.label || 'right'];
      return textEl(place.short || place.name, { class: 'pin-label', x: spot.x, y: spot.y, 'text-anchor': spot.anchor });
    }

    /* ---------- camera ---------- */

    function size() {
      return { w: Math.max(1, host.clientWidth), h: Math.max(1, host.clientHeight) };
    }

    function cardWidth(layout) {
      return Math.round(Math.min(400, Math.max(220, layout.width * 0.2)));
    }

    function cameraFor(scene, layout) {
      var view = size();
      var right = layout.right;
      if (scene.card && !layout.compact) right -= cardWidth(layout) + layout.gap;
      var areaW = Math.max(160, right - layout.left);
      var areaH = Math.max(160, layout.bottom - layout.top);
      var ids = scene.focus.length ? scene.focus : Object.keys(data.places);
      /* Fit the places and their labels: labels keep a constant screen size,
         so their world size depends on the scale; three passes converge. */
      var marks = ids.map(function (id) {
        var place = data.places[id];
        var xy = data.project(place.at);
        var side = place.label || 'right';
        var wide = SCREEN_PAD + 18 + (place.short || place.name).length * (scene.active.indexOf(id) >= 0 ? 12.5 : 10.5);
        var half = wide / 2;
        return {
          x: xy[0],
          y: xy[1],
          l: side === 'left' ? wide : side === 'right' ? SCREEN_PAD : half,
          r: side === 'right' ? wide : side === 'left' ? SCREEN_PAD : half,
          t: SCREEN_PAD + (side === 'above' ? 30 : 12),
          b: SCREEN_PAD + (side === 'below' ? 36 : 12),
        };
      });
      /* Travelled routes must stay in frame, including the exile caption. */
      scene.travel.forEach(function (id) {
        var points = data.routePoints(id);
        points.forEach(function (point, i) {
          var xy = data.project(point);
          var last = i === points.length - 1;
          var caption = last && data.routes[id].kind === 'request' ? 30 + CAPTION_CHARS * 9.5 : 0;
          marks.push({ x: xy[0], y: xy[1], l: SCREEN_PAD, r: SCREEN_PAD + caption, t: SCREEN_PAD + 12, b: SCREEN_PAD + 12 });
        });
      });
      var s = 1;
      var x0, x1, y0, y1;
      for (var pass = 0; pass < 3; pass += 1) {
        x0 = Infinity;
        x1 = -Infinity;
        y0 = Infinity;
        y1 = -Infinity;
        marks.forEach(function (m) {
          x0 = Math.min(x0, m.x - m.l / s);
          x1 = Math.max(x1, m.x + m.r / s);
          y0 = Math.min(y0, m.y - m.t / s);
          y1 = Math.max(y1, m.y + m.b / s);
        });
        s = Math.min(areaW / Math.max(x1 - x0, MIN_BOX.w), areaH / Math.max(y1 - y0, MIN_BOX.h));
      }
      var cx = (x0 + x1) / 2;
      var cy = (y0 + y1) / 2;
      var ax = (layout.left + right) / 2;
      var ay = (layout.top + layout.bottom) / 2;
      return { x: cx - ax / s, y: cy - ay / s, w: view.w / s, h: view.h / s };
    }

    function applyCamera() {
      var view = size();
      svg.setAttribute('viewBox', [cam.x, cam.y, cam.w, cam.h].join(' '));
      svg.style.setProperty('--k', String(cam.w / view.w));
    }

    function toScreen(point, camera) {
      var view = size();
      var xy = data.project(point);
      return { x: ((xy[0] - camera.x) * view.w) / camera.w, y: ((xy[1] - camera.y) * view.h) / camera.h };
    }

    /* ---------- states ---------- */

    function visiblePlaces(scene) {
      var set = {};
      scene.focus.concat(scene.active).forEach(function (id) {
        set[id] = true;
      });
      scene.routes.forEach(function (id) {
        var route = data.routes[id];
        set[route.from] = true;
        if (route.to) set[route.to] = true;
      });
      if (scene.card && scene.card.at) set[scene.card.at] = true;
      return set;
    }

    function applyStates(scene) {
      var visible = visiblePlaces(scene);
      Object.keys(pinEls).forEach(function (id) {
        var state = scene.active.indexOf(id) >= 0 ? 'active' : visible[id] ? 'idle' : 'hidden';
        pinEls[id].setAttribute('data-state', state);
      });
      Object.keys(badgeEls).forEach(function (id) {
        var number = scene.numbers ? data.numbering[scene.numbers][id] : null;
        var show = Boolean(number) && scene.routes.indexOf(id) >= 0;
        badgeEls[id].setAttribute('data-state', show ? 'shown' : 'hidden');
        badgeText[id].textContent = show ? String(number) : '';
      });
      host.classList.toggle('is-dim', scene.dim);
      host.setAttribute('aria-label', describe(scene));
    }

    function describe(scene) {
      var names = scene.active.map(function (id) {
        return data.places[id].name;
      });
      var trips = scene.routes.map(function (id) {
        var route = data.routes[id];
        if (route.kind === 'sight') return 'Atenas mira a Tebas';
        if (route.kind === 'request') return 'Edipo pide el destierro, que la obra no ejecuta';
        var who = route.who ? route.who + ': ' : '';
        return who + 'de ' + data.places[route.from].name + ' a ' + data.places[route.to].name;
      });
      var text = 'Mapa ilustrativo de Grecia central.';
      if (names.length) text += ' Destacado: ' + names.join(', ') + '.';
      if (trips.length) text += ' Recorridos: ' + trips.join('; ') + '.';
      if (scene.numbers) text += scene.numbers === 'chronology' ? ' Numerados en el orden de los hechos.' : ' Numerados en el orden en que se descubren.';
      return text;
    }

    /* ---------- card ---------- */

    function sameCard(a, b) {
      return Boolean(a && b && a.image === b.image && a.at === b.at && a.caption === b.caption);
    }

    function fillCard(card) {
      cardEl.classList.remove('is-missing');
      if (cardImage.getAttribute('src') !== card.image) cardImage.setAttribute('src', card.image);
      cardImage.setAttribute('alt', card.alt);
      cardEl.querySelector('.map-card-fallback').textContent = card.alt;
      cardCaption.textContent = card.caption || data.places[card.at].name;
    }

    function placeCard(card, camera, layout, glide) {
      if (layout.compact) {
        cardEl.style.left = '';
        cardEl.style.top = '';
        cardEl.style.width = '';
        leader.setAttribute('data-state', 'hidden');
        return;
      }
      var width = cardWidth(layout);
      cardEl.style.width = width + 'px';
      var height = cardEl.offsetHeight;
      var left = layout.right - width;
      var anchor = card.at ? toScreen(data.places[card.at].at, camera) : null;
      var centerY = anchor ? anchor.y : (layout.top + layout.bottom) / 2;
      var top = Math.min(Math.max(centerY - height / 2, layout.top), layout.bottom - height);
      if (glide) {
        gsap.to(cardEl, { left: left, top: top, duration: 0.35, ease: 'power2.out' });
      } else {
        cardEl.style.left = left + 'px';
        cardEl.style.top = top + 'px';
      }
      if (!anchor) {
        leader.setAttribute('data-state', 'hidden');
        return;
      }
      var joinY = Math.min(Math.max(anchor.y, top + 18), top + height - 18);
      leaderLine.setAttribute('x1', anchor.x + 12);
      leaderLine.setAttribute('y1', anchor.y);
      leaderLine.setAttribute('x2', left);
      leaderLine.setAttribute('y2', joinY);
      leaderDot.setAttribute('cx', left);
      leaderDot.setAttribute('cy', joinY);
    }

    function hideCard(animate) {
      shownCard = null;
      leader.setAttribute('data-state', 'hidden');
      if (cardEl.hidden) return;
      if (!animate) {
        cardEl.hidden = true;
        return;
      }
      gsap.to(cardEl, {
        autoAlpha: 0,
        duration: 0.15,
        onComplete: function () {
          cardEl.hidden = true;
        },
      });
    }

    function revealCard(card, camera, layout, animate) {
      fillCard(card);
      cardEl.hidden = false;
      placeCard(card, camera, layout);
      shownCard = card;
      if (card.at && !layout.compact) leader.setAttribute('data-state', 'shown');
      gsap.fromTo(cardEl, { autoAlpha: 0, y: animate ? 14 : 0 }, { autoAlpha: 1, y: 0, duration: animate ? 0.35 : 0, ease: 'power2.out' });
    }

    /* ---------- scenes ---------- */

    function travelSeconds(id, camera) {
      var length = routeEls[id].line.getTotalLength();
      var pixels = (length * size().w) / camera.w;
      return Math.min(1.9, Math.max(0.8, pixels / 360));
    }

    function show(scene, opts) {
      var animate = Boolean(opts && opts.animate) && !reduced.matches;
      if (playing) playing.kill();
      gsap.killTweensOf(cam);
      gsap.killTweensOf(cardEl);
      current = scene;

      var layout = getLayout();
      var target = cameraFor(scene, layout);
      var keepCard = sameCard(shownCard, scene.card);
      if (!keepCard) hideCard(animate);
      leader.setAttribute('data-state', 'hidden');
      applyStates(scene);

      var travel = scene.travel.filter(function (id) {
        return routeEls[id];
      });
      Object.keys(routeEls).forEach(function (id) {
        var el = routeEls[id];
        var visible = scene.routes.indexOf(id) >= 0;
        el.group.setAttribute('data-state', visible ? 'shown' : 'hidden');
        if (visible && travel.indexOf(id) < 0) gsap.set(el.reveal, { drawSVG: '100%' });
        if (!visible) gsap.set(el.reveal, { drawSVG: '0%' });
      });
      travel.forEach(function (id) {
        gsap.set(routeEls[id].reveal, { drawSVG: '0%' });
      });
      token.setAttribute('data-state', 'hidden');

      var tl = gsap.timeline({ defaults: { overwrite: 'auto' } });
      playing = tl;
      tl.to(cam, {
        x: target.x,
        y: target.y,
        w: target.w,
        h: target.h,
        duration: animate ? CAMERA_SECONDS : 0,
        ease: 'power2.inOut',
        onUpdate: applyCamera,
        onComplete: applyCamera,
      });
      travel.forEach(function (id) {
        var route = data.routes[id];
        var seconds = animate ? travelSeconds(id, target) : 0;
        var label = tl.recent() ? '>-0.1' : 0;
        tl.to(routeEls[id].reveal, { drawSVG: '100%', duration: seconds, ease: 'power1.inOut' }, label);
        if (route.who) {
          tl.call(
            function () {
              tokenLabel.textContent = route.who;
              token.setAttribute('data-state', 'shown');
            },
            null,
            '<'
          );
          tl.to(token, { motionPath: { path: routeEls[id].line }, duration: seconds, ease: 'power1.inOut' }, '<');
        }
      });
      if (scene.card) {
        if (keepCard) {
          tl.call(function () {
            placeCard(scene.card, target, getLayout(), animate);
          });
          tl.call(
            function () {
              if (scene.card.at && !layout.compact) leader.setAttribute('data-state', 'shown');
            },
            null,
            animate ? '+=0.35' : '>'
          );
        } else {
          tl.call(function () {
            revealCard(scene.card, target, getLayout(), animate);
          });
        }
      }
      if (travel.length) {
        tl.call(
          function () {
            token.setAttribute('data-state', 'hidden');
          },
          null,
          animate ? '+=0.8' : '>'
        );
      }
      if (!animate) tl.progress(1);
    }

    function relayout() {
      if (!current) return;
      var layout = getLayout();
      var target = cameraFor(current, layout);
      if (playing && playing.isActive()) {
        show(current, { animate: false });
        return;
      }
      cam.x = target.x;
      cam.y = target.y;
      cam.w = target.w;
      cam.h = target.h;
      applyCamera();
      if (shownCard) placeCard(shownCard, target, layout);
    }

    cardImage.addEventListener('error', function () {
      cardEl.classList.add('is-missing');
    });

    applyCamera();
    return { show: show, relayout: relayout };
  }

  root.EdipoMapView = { create: create };
})(this);
