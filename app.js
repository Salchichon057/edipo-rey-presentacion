/*
 * Deck controller and view. The pure part (createDeck, parseHash, keyAction)
 * is exported for node tests; the DOM part runs only in the browser.
 * One controller owns { slideId, step }; every view is derived from it.
 */
(function (root) {
  'use strict';

  var NAV_GUARD_MS = 250;
  var FADE_MS = 180;
  var HASH_PATTERN = /^#slide=([a-z0-9-]+)$/;
  var KEY_ACTIONS = {
    ArrowRight: 'next',
    PageDown: 'next',
    ArrowLeft: 'prev',
    PageUp: 'prev',
    Home: 'first',
    End: 'last',
  };
  var EDITABLE_TAGS = { INPUT: true, TEXTAREA: true, SELECT: true };

  function maxStep(slide) {
    var interaction = slide.interaction;
    if (!interaction) return 0;
    return interaction.type === 'tabs' ? interaction.items.length - 1 : interaction.items.length;
  }

  function createDeck(slides, options) {
    var opts = options || {};
    var now = opts.now || Date.now;
    var listeners = [];
    var index = Math.max(0, indexOf(opts.startId));
    var step = 0;
    var lastMoveAt = -Infinity;

    function indexOf(id) {
      for (var i = 0; i < slides.length; i += 1) {
        if (slides[i].id === id) return i;
      }
      return -1;
    }

    function state() {
      return { slideId: slides[index].id, index: index, step: step, total: slides.length };
    }

    function emit(change) {
      var snapshot = state();
      listeners.slice().forEach(function (listener) {
        listener(snapshot, change);
      });
    }

    function moveTo(target) {
      if (target < 0 || target >= slides.length || target === index) return false;
      index = target;
      step = 0;
      lastMoveAt = now();
      emit('slide');
      return true;
    }

    function guardedMove(target) {
      if (now() - lastMoveAt < NAV_GUARD_MS) return false;
      return moveTo(target);
    }

    return {
      state: state,
      next: function () {
        return guardedMove(index + 1);
      },
      prev: function () {
        return guardedMove(index - 1);
      },
      first: function () {
        return moveTo(0);
      },
      last: function () {
        return moveTo(slides.length - 1);
      },
      goTo: function (id) {
        var target = indexOf(id);
        return target < 0 ? false : moveTo(target);
      },
      setStep: function (value) {
        var valid = typeof value === 'number' && value % 1 === 0 && value >= 0 && value <= maxStep(slides[index]);
        if (!valid || value === step) return false;
        step = value;
        emit('step');
        return true;
      },
      subscribe: function (listener) {
        listeners.push(listener);
        return function () {
          listeners = listeners.filter(function (other) {
            return other !== listener;
          });
        };
      },
    };
  }

  function parseHash(hash) {
    var match = HASH_PATTERN.exec(hash || '');
    return match ? match[1] : null;
  }

  function keyAction(event) {
    if (event.key === 'Escape') return 'close';
    var action = KEY_ACTIONS[event.key];
    if (!action || event.altKey || event.ctrlKey || event.metaKey) return null;
    var target = event.target;
    if (target) {
      if (EDITABLE_TAGS[String(target.tagName).toUpperCase()] || target.isContentEditable) return null;
      if (target.getAttribute && target.getAttribute('role') === 'tab') return null;
    }
    return action;
  }

  var api = {
    createDeck: createDeck,
    maxStep: maxStep,
    parseHash: parseHash,
    keyAction: keyAction,
    NAV_GUARD_MS: NAV_GUARD_MS,
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
    return;
  }
  root.EdipoDeck = api;
  if (root.document && root.EdipoContent) start(root.document, root.EdipoContent);

  /* ------------------------------------------------------------------ */
  /* Browser view                                                        */
  /* ------------------------------------------------------------------ */

  function start(doc, content) {
    var win = doc.defaultView;
    var slides = content.slides;
    var aspects = {};
    content.aspects.forEach(function (aspect) {
      aspects[aspect.id] = aspect;
    });
    var ui = {
      app: byId('app'),
      stage: byId('stage'),
      track: byId('aspect-track'),
      progress: byId('progress-bar'),
      counter: byId('counter'),
      prev: byId('btn-prev'),
      next: byId('btn-next'),
      indexButton: byId('btn-index'),
      notesButton: byId('btn-notes'),
      fullscreenButton: byId('btn-fullscreen'),
      notes: byId('notes-panel'),
      notesBody: byId('notes-body'),
      notesClose: byId('notes-close'),
      dialog: byId('index-dialog'),
      indexList: byId('index-list'),
      indexClose: byId('index-close'),
      printDeck: byId('print-deck'),
    };
    var reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
    var deck = createDeck(slides, { startId: parseHash(win.location.hash) });
    var view = null;
    var fadeTimer = null;
    var jumpedFromIndex = false;
    var endTimes = cumulativeEndTimes();

    function byId(id) {
      return doc.getElementById(id);
    }

    function h(tag, attributes, children) {
      var el = doc.createElement(tag);
      Object.keys(attributes || {}).forEach(function (name) {
        var value = attributes[name];
        if (value === null || value === undefined || value === false) return;
        if (name === 'class') el.className = value;
        else if (name === 'text') el.textContent = value;
        else el.setAttribute(name, value === true ? '' : value);
      });
      (children || []).forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        el.appendChild(typeof child === 'string' ? doc.createTextNode(child) : child);
      });
      return el;
    }

    function cumulativeEndTimes() {
      var total = 0;
      return slides.map(function (slide) {
        total += slide.notes.minutes;
        return total;
      });
    }

    function formatMinutes(minutes) {
      var seconds = Math.round(minutes * 60);
      var m = Math.floor(seconds / 60);
      var s = seconds % 60;
      return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function items(slide) {
      return slide.interaction ? slide.interaction.items : [];
    }

    function mediaFor(slide, step) {
      var list = items(slide);
      if (slide.interaction && slide.interaction.type === 'tabs') {
        var selected = list[step];
        if (selected.image) return { image: selected.image, alt: selected.alt };
        if (selected.plate) return { plate: selected.plate };
      } else {
        for (var i = Math.min(step, list.length) - 1; i >= 0; i -= 1) {
          if (list[i].image) return { image: list[i].image, alt: list[i].alt };
        }
      }
      return slide.image ? { image: slide.image, alt: slide.alt, caption: slide.caption } : null;
    }

    function hasMedia(slide) {
      if (slide.layout === 'text' || slide.layout === 'sources') return false;
      if (slide.image) return true;
      return items(slide).some(function (item) {
        return item.image || item.plate;
      });
    }

    /* ---------- media ---------- */

    function mediaKey(media) {
      if (!media) return '';
      return media.image ? media.image : 'plate:' + media.plate.title;
    }

    function buildMediaContent(media) {
      if (media.plate) {
        return h('div', { class: 'plate', role: 'img', 'aria-label': media.plate.title + '. ' + media.plate.meta }, [
          h('p', { class: 'plate-title', text: media.plate.title }),
          h('p', { class: 'plate-meta', text: media.plate.meta }),
        ]);
      }
      var frame = h('div', { class: 'media-frame' });
      var img = h('img', { src: media.image, alt: media.alt, decoding: 'async' });
      img.addEventListener('error', function () {
        frame.classList.add('is-missing');
        frame.appendChild(h('p', { class: 'media-fallback', text: media.alt }));
      });
      frame.appendChild(img);
      if (media.caption) frame.appendChild(h('p', { class: 'media-caption', text: media.caption }));
      return frame;
    }

    function createMedia(slide) {
      var figure = h('figure', { class: 'slide-media' });
      var currentKey = null;
      return {
        el: figure,
        update: function (step, animate) {
          var media = mediaFor(slide, step);
          var key = mediaKey(media);
          if (key === currentKey) return;
          currentKey = key;
          figure.replaceChildren();
          if (!media) return;
          var node = buildMediaContent(media);
          if (animate) node.classList.add('is-entering');
          figure.appendChild(node);
        },
      };
    }

    /* ---------- interactions ---------- */

    function createTabs(slide) {
      var interaction = slide.interaction;
      var panelId = 'panel-' + slide.id;
      var tabs = [];
      var tablist = h('div', { class: 'choices', role: 'tablist', 'aria-label': interaction.label });
      interaction.items.forEach(function (item, i) {
        var tab = h('button', {
          class: 'choice',
          type: 'button',
          role: 'tab',
          id: 'tab-' + slide.id + '-' + i,
          'aria-controls': panelId,
          text: item.label,
        });
        tab.addEventListener('click', function () {
          deck.setStep(i);
        });
        tabs.push(tab);
        tablist.appendChild(tab);
      });
      tablist.addEventListener('keydown', function (event) {
        var current = tabs.indexOf(doc.activeElement);
        if (current < 0) return;
        var target = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (current + 1) % tabs.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (current - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = tabs.length - 1;
        if (target === null) return;
        event.preventDefault();
        tabs[target].focus();
        deck.setStep(target);
      });
      var heading = h('p', { class: 'panel-heading' });
      var text = h('p', { class: 'panel-text' });
      var panel = h('div', { class: 'panel', role: 'tabpanel', id: panelId, tabindex: '0' }, [heading, text]);
      var el = h('div', { class: 'interaction interaction--tabs' }, [tablist, panel]);
      return {
        el: el,
        update: function (step, animate) {
          var item = interaction.items[step];
          tabs.forEach(function (tab, i) {
            var selected = i === step;
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
          });
          panel.setAttribute('aria-labelledby', tabs[step].id);
          heading.textContent = item.heading || '';
          heading.hidden = !item.heading;
          text.textContent = item.text;
          if (animate) restartAnimation(panel);
        },
      };
    }

    function createSteps(slide) {
      var interaction = slide.interaction;
      var buttons = [];
      var reveals = [];
      var group = h('div', { class: 'choices', role: 'group', 'aria-label': interaction.label });
      var list = h('ol', { class: 'reveals' });
      interaction.items.forEach(function (item, i) {
        var mark = h('span', { class: 'choice-mark', 'aria-hidden': 'true' });
        var button = h('button', { class: 'choice', type: 'button' }, [mark, item.label]);
        button.addEventListener('click', function () {
          deck.setStep(i + 1);
        });
        buttons.push({ button: button, mark: mark });
        group.appendChild(button);
        var reveal = h('li', { class: 'reveal', hidden: true }, [
          item.heading ? h('p', { class: 'reveal-heading', text: item.heading }) : null,
          h('p', { class: 'reveal-text', text: item.text }),
        ]);
        reveals.push(reveal);
        list.appendChild(reveal);
      });
      var live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
      var el = h('div', { class: 'interaction interaction--steps' }, [group, list, live]);
      var shown = 0;
      return {
        el: el,
        update: function (step, animate) {
          buttons.forEach(function (entry, i) {
            var revealed = i < step;
            entry.button.setAttribute('aria-pressed', String(revealed));
            entry.mark.textContent = revealed ? '✓' : String(i + 1);
          });
          reveals.forEach(function (reveal, i) {
            var visible = i < step;
            var isNew = visible && i >= shown;
            reveal.hidden = !visible;
            if (animate && isNew) restartAnimation(reveal);
          });
          if (step > shown && animate) live.textContent = interaction.items[step - 1].text;
          shown = step;
        },
      };
    }

    function restartAnimation(el) {
      if (reducedMotion.matches) return;
      el.classList.remove('is-entering');
      void el.offsetWidth;
      el.classList.add('is-entering');
    }

    /* ---------- slide ---------- */

    function buildSources(slide) {
      var list = h('ol', { class: 'sources' });
      content.sources.forEach(function (source) {
        list.appendChild(
          h('li', null, [
            h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, [
              source.author + '. ',
              h('cite', { text: source.title }),
            ]),
            h('span', { class: 'source-note', text: ' — ' + source.note }),
          ])
        );
      });
      var back = h('button', { class: 'choice', type: 'button', text: 'Volver al cierre' });
      back.addEventListener('click', function () {
        deck.goTo(slide.backTo);
      });
      return [list, h('div', { class: 'sources-foot' }, [h('p', { class: 'credit', text: slide.credit }), back])];
    }

    function buildSlide(slide) {
      var aspect = aspects[slide.aspect];
      var layout = slide.layout || 'split';
      var media = hasMedia(slide) ? createMedia(slide) : null;
      var interaction = null;
      if (slide.interaction) {
        interaction = slide.interaction.type === 'tabs' ? createTabs(slide) : createSteps(slide);
      }
      var text = h('div', { class: 'slide-text' }, [
        layout === 'cover' || aspect.label === slide.title ? null : h('p', { class: 'slide-kicker', text: aspect.label }),
        h('h1', { class: 'slide-title', id: 'slide-title', tabindex: '-1', text: slide.title }),
        slide.subtitle ? h('p', { class: 'slide-subtitle', text: slide.subtitle }) : null,
        slide.lead ? h('p', { class: 'slide-lead', text: slide.lead }) : null,
        slide.points
          ? h(
              'ul',
              { class: 'slide-points' },
              slide.points.map(function (point) {
                return h('li', { text: point });
              })
            )
          : null,
        slide.sequence
          ? h(
              'ol',
              { class: 'slide-sequence', 'aria-label': 'Estructura de la obra' },
              slide.sequence.map(function (part) {
                return h('li', { text: part });
              })
            )
          : null,
        slide.question ? h('p', { class: 'slide-question', text: slide.question }) : null,
        interaction ? interaction.el : null,
      ]);
      if (layout === 'sources') buildSources(slide).forEach(function (node) {
        text.appendChild(node);
      });
      var el = h(
        'article',
        { class: 'slide slide--' + layout + (media ? ' has-media' : ''), 'aria-labelledby': 'slide-title' },
        [text, media ? media.el : null]
      );
      return {
        el: el,
        update: function (step, animate) {
          if (interaction) interaction.update(step, animate);
          if (media) media.update(step, animate);
        },
      };
    }

    /* ---------- chrome: track, counter, notes, index ---------- */

    function buildTrack() {
      content.aspects.forEach(function (aspect) {
        if (!aspect.track) return;
        ui.track.appendChild(h('li', { 'data-aspect': aspect.id, text: aspect.label }));
      });
    }

    function updateChrome(state) {
      var slide = slides[state.index];
      ui.counter.replaceChildren(
        h('span', { class: 'sr-only', text: 'Pantalla ' }),
        String(state.index + 1),
        h('span', { 'aria-hidden': 'true', text: ' / ' }),
        h('span', { class: 'sr-only', text: ' de ' }),
        String(state.total)
      );
      ui.progress.style.transform = 'scaleX(' + (state.index + 1) / state.total + ')';
      ui.prev.disabled = state.index === 0;
      ui.next.disabled = state.index === state.total - 1;
      Array.prototype.forEach.call(ui.track.children, function (li) {
        if (li.getAttribute('data-aspect') === slide.aspect) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
      });
      renderNotes(state.index);
    }

    function notesContent(slide, index, forPrint) {
      var notes = slide.notes;
      var nodes = [
        h('p', { class: 'notes-time' }, [
          'Tiempo: ≈ ' + formatMinutes(notes.minutes) + ' min',
          ' · Al terminar: ' + formatMinutes(endTimes[index]),
        ]),
        h(
          'ul',
          { class: 'notes-say' },
          notes.say.map(function (line) {
            return h('li', { text: line });
          })
        ),
      ];
      if (notes.ask) nodes.push(h('p', { class: 'notes-ask' }, [h('strong', { text: 'Pregunta al público: ' }), notes.ask]));
      if (notes.bridge) nodes.push(h('p', { class: 'notes-bridge' }, [h('strong', { text: 'Para pasar: ' }), notes.bridge]));
      if (!forPrint && slide.refs && slide.refs.length) {
        nodes.push(h('p', { class: 'notes-refs', text: 'Fuentes: ' + slide.refs.join(', ') }));
      }
      return nodes;
    }

    function renderNotes(index) {
      var slide = slides[index];
      ui.notesBody.replaceChildren.apply(
        ui.notesBody,
        [h('p', { class: 'notes-slide', text: index + 1 + '. ' + slide.title })].concat(notesContent(slide, index))
      );
    }

    function setNotesOpen(open, restoreFocus) {
      ui.notes.hidden = !open;
      ui.notesButton.setAttribute('aria-expanded', String(open));
      ui.app.classList.toggle('notes-open', open);
      if (open) ui.notesClose.focus();
      else if (restoreFocus) ui.notesButton.focus();
    }

    function buildIndex() {
      slides.forEach(function (slide, i) {
        var button = h('button', { class: 'index-item', type: 'button', 'data-id': slide.id }, [
          h('span', { class: 'index-number', text: String(i + 1) }),
          h('span', { class: 'index-title', text: slide.title }),
          h('span', { class: 'index-aspect', text: aspects[slide.aspect].label }),
        ]);
        button.addEventListener('click', function () {
          jumpedFromIndex = deck.goTo(slide.id);
          ui.dialog.close();
        });
        ui.indexList.appendChild(h('li', null, [button]));
      });
    }

    function openIndex() {
      var currentId = deck.state().slideId;
      var current = null;
      Array.prototype.forEach.call(ui.indexList.querySelectorAll('.index-item'), function (button) {
        var isCurrent = button.getAttribute('data-id') === currentId;
        if (isCurrent) {
          button.setAttribute('aria-current', 'page');
          current = button;
        } else {
          button.removeAttribute('aria-current');
        }
      });
      jumpedFromIndex = false;
      ui.indexButton.setAttribute('aria-expanded', 'true');
      ui.dialog.showModal();
      if (current) current.focus();
    }

    function onIndexClosed() {
      ui.indexButton.setAttribute('aria-expanded', 'false');
      if (jumpedFromIndex) focusTitle();
      else ui.indexButton.focus();
      jumpedFromIndex = false;
    }

    function focusTitle() {
      var title = byId('slide-title');
      if (title) title.focus({ preventScroll: true });
      ui.stage.scrollTop = 0;
    }

    /* ---------- print guide ---------- */

    function buildPrintGuide() {
      var total = endTimes[endTimes.length - 1];
      ui.printDeck.appendChild(
        h('header', { class: 'print-cover' }, [
          h('p', { class: 'print-kicker', text: 'Guía del expositor' }),
          h('h1', { text: 'Edipo rey · Sófocles' }),
          h('p', {
            text:
              slides.length +
              ' pantallas · duración estimada ' +
              formatMinutes(total) +
              ' min. Flechas o Av Pág / Re Pág para avanzar; cada botón de la pantalla revela un paso y nunca avanza solo.',
          }),
        ])
      );
      slides.forEach(function (slide, index) {
        var media = mediaFor(slide, 0);
        var stateLines = items(slide).map(function (item) {
          return h('li', null, [h('strong', { text: item.label + ': ' }), (item.heading ? item.heading + '. ' : '') + item.text]);
        });
        var screen = [slide.subtitle, slide.lead]
          .concat(slide.points || [])
          .concat(slide.sequence ? [slide.sequence.join(' → ')] : [])
          .concat(slide.question ? [slide.question] : [])
          .filter(Boolean)
          .map(function (line) {
            return h('li', { text: line });
          });
        ui.printDeck.appendChild(
          h('section', { class: 'print-slide' }, [
            h('p', { class: 'print-kicker', text: index + 1 + ' · ' + aspects[slide.aspect].label }),
            h('h2', { text: slide.title }),
            media && media.image ? h('img', { class: 'print-image', src: media.image, alt: media.alt }) : null,
            screen.length ? h('h3', { text: 'En pantalla' }) : null,
            screen.length ? h('ul', null, screen) : null,
            stateLines.length ? h('h3', { text: 'Botones' }) : null,
            stateLines.length ? h('ul', null, stateLines) : null,
            h('h3', { text: 'Qué decir' }),
            h('div', { class: 'print-notes' }, notesContent(slide, index, true)),
          ])
        );
      });
    }

    /* ---------- render ---------- */

    function render(change) {
      var state = deck.state();
      var slide = slides[state.index];
      var animate = change !== 'init' && !reducedMotion.matches;
      if (change === 'step' && view) {
        view.update(state.step, animate);
        return;
      }
      win.clearTimeout(fadeTimer);
      view = buildSlide(slide);
      view.update(state.step, false);
      ui.stage.replaceChildren(view.el);
      if (animate) {
        view.el.classList.add('is-entering');
        var entering = view.el;
        fadeTimer = win.setTimeout(function () {
          entering.classList.remove('is-entering');
        }, FADE_MS);
      }
      updateChrome(state);
      if (change !== 'init' && !ui.dialog.open) focusTitle();
      try {
        win.history.replaceState(null, '', '#slide=' + slide.id);
      } catch (error) {
        /* file:// in some browsers refuses replaceState; the deck still works. */
      }
    }

    /* ---------- wiring ---------- */

    function setupFullscreen() {
      if (!doc.fullscreenEnabled) {
        ui.fullscreenButton.hidden = true;
        return;
      }
      ui.fullscreenButton.addEventListener('click', function () {
        if (doc.fullscreenElement) doc.exitFullscreen();
        else doc.documentElement.requestFullscreen();
      });
      doc.addEventListener('fullscreenchange', function () {
        var active = Boolean(doc.fullscreenElement);
        ui.fullscreenButton.textContent = active ? 'Salir de pantalla completa' : 'Pantalla completa';
        ui.fullscreenButton.setAttribute('aria-pressed', String(active));
      });
    }

    ui.prev.addEventListener('click', function () {
      deck.prev();
    });
    ui.next.addEventListener('click', function () {
      deck.next();
    });
    ui.notesButton.addEventListener('click', function () {
      setNotesOpen(ui.notes.hidden, true);
    });
    ui.notesClose.addEventListener('click', function () {
      setNotesOpen(false, true);
    });
    ui.indexButton.addEventListener('click', openIndex);
    ui.indexClose.addEventListener('click', function () {
      ui.dialog.close();
    });
    ui.dialog.addEventListener('close', onIndexClosed);
    ui.dialog.addEventListener('click', function (event) {
      if (event.target === ui.dialog) ui.dialog.close();
    });

    doc.addEventListener('keydown', function (event) {
      if (ui.dialog.open) return;
      var action = keyAction(event);
      if (!action) return;
      if (action === 'close') {
        if (!ui.notes.hidden) {
          event.preventDefault();
          setNotesOpen(false, true);
        }
        return;
      }
      event.preventDefault();
      deck[action]();
    });

    win.addEventListener('hashchange', function () {
      var id = parseHash(win.location.hash);
      if (id) deck.goTo(id);
    });

    deck.subscribe(function (state, change) {
      render(change);
    });

    buildTrack();
    buildIndex();
    buildPrintGuide();
    setupFullscreen();
    render('init');
    ui.app.classList.add('is-ready');
  }
})(this);
