'use strict';
// Presenter guide (A4 PDF). On-screen text, buttons, timings and spoken notes come from
// slides.js; the story map comes from map.js. Background, map cues, cautions and optional
// anecdotes live in `guide` below. Print the output with headless Chrome (see README.md).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const { slides, sources, aspects, timeline } = require(path.join(root, 'slides.js'));
const geo = require(path.join(root, 'map.js'));

const SITE = 'https://salchichon057.github.io/edipo-rey-presentacion/';
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rich = (text) => esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
const clock = (minutes) => {
  const seconds = Math.round(minutes * 60);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
const period = (text) => (/[.?!]$/.test(text) ? text : `${text}.`);
const refList = (refs) => (refs && refs.length ? ` <span class="source">[${refs.join(', ')}]</span>` : '');

/* Per-slide material that is not on screen: [title, text, sources] and [anecdote, origin]. */
const guide = {
  portada: {
    map: 'De fondo, apagado, el círculo del viaje de Edipo, con Tebas resaltada.',
    understand: [
      ['La pregunta', 'Toda la exposición responde a esta pregunta: Edipo dirige la investigación del crimen de Layo y descubre que el culpable es él mismo.'],
      ['El círculo', 'El viaje de Edipo empieza y termina en Tebas: Tebas → Citerón → Corinto → Delfos → cruce de tres caminos → Tebas. La página «La historia en orden» lo cuenta paso a paso.'],
    ],
  },
  contexto: {
    map: 'Atenas y Tebas unidas por una línea de puntos: Atenas «mira» a Tebas. Abajo, la línea de tiempo. «Atenas» abre la tarjeta del teatro; «Tebas», la de la súplica ante el palacio.',
    understand: [
      ['La fecha', 'La obra se estrenó en Atenas en la segunda mitad del siglo V a. C. La fecha exacta es incierta y las propuestas varían incluso entre especialistas; por eso la línea de tiempo la muestra como una franja.', [2, 3]],
      ['El teatro', 'Las tragedias se representaban en las fiestas de Dioniso, ante buena parte de la ciudad: ir al teatro era un acto cívico.', [2, 3, 4]],
      ['La guerra y la epidemia', 'La guerra del Peloponeso empezó en el 431 a. C., y desde el 430 a. C. una epidemia golpeó Atenas. Es un contexto posible de cómo el público recibió la obra: la peste de Tebas pudo resonar entre los espectadores.', [1, 2, 3]],
    ],
    caution: 'No dar el año 429 a. C. ni una edición concreta del festival como datos seguros. Tampoco afirmar que la epidemia de Atenas inspiró la obra: no está demostrado.',
  },
  sofocles: {
    map: 'Colono, junto a Atenas, con la recreación de Sófocles. Abajo, la línea de tiempo de su vida.',
    understand: [
      ['Vida', 'Nació en Colono, junto a Atenas, hacia el 496 a. C., y murió hacia el 406 a. C. Además de dramaturgo, fue tesorero y estratega (jefe militar) durante la guerra de Samos, junto a Pericles.', [4, 5]],
      ['Obra', 'Se le atribuyen más de 120 obras, entre ellas dramas satíricos. Solo se conservan siete tragedias completas; *Edipo rey* es una de ellas.', [5]],
      ['Innovaciones', 'Aristóteles le atribuye el tercer actor y la pintura escénica (decorados pintados). La tradición le atribuye además el coro de quince miembros.', [5, 6]],
    ],
    tell: [['Colono, su pueblo natal, es también el lugar adonde llega Edipo en otra de sus tragedias, *Edipo en Colono* (pantalla 11).', 'Edipo en Colono']],
    caution: 'No decir que Sófocles inventó toda la escenografía del teatro griego ni que el coro se redujo de forma uniforme.',
  },
  peste: {
    map: 'Tebas y Delfos. «El encargo» dibuja el viaje de Creonte a Delfos y abre la tarjeta del oráculo; «La maldición» vuelve a Tebas, con Edipo frente a la Esfinge.',
    understand: [
      ['Delfos', 'Santuario del dios Apolo, famoso por su oráculo: allí se consultaba al dios sobre el futuro y sobre qué hacer.'],
      ['El encargo', 'Antes de que empiece la obra, Edipo envió a Creonte, su cuñado, a Delfos. Creonte vuelve con el mandato de purificar la ciudad castigando o expulsando al responsable de la muerte de Layo.', [1]],
      ['Por qué Edipo es rey', 'Edipo llegó a Tebas, liberó a la ciudad de la Esfinge resolviendo su enigma y por eso se convirtió en rey y se casó con Yocasta, la viuda de Layo.', [1]],
    ],
    tell: [['El enigma famoso («¿qué ser camina en cuatro patas por la mañana, en dos al mediodía y en tres por la tarde?») no aparece en la obra: viene de la tradición. Si se cuenta, aclararlo.', 'tradición']],
  },
  tiresias: {
    map: 'Tebas, con la tarjeta de Tiresias; queda marcado el viaje de Creonte. «Lo que concluye» ilumina Tebas y Delfos: Edipo une a los dos en su sospecha.',
    understand: [
      ['Tiresias', 'Adivino ciego de Tebas, servidor de Apolo. Edipo lo hizo llamar por consejo de Creonte.', [1]],
      ['La acusación', 'Tiresias se resiste a hablar. Presionado e insultado por Edipo, afirma que el asesino que el rey busca es el propio Edipo.', [1]],
      ['La sospecha', 'Edipo no lo cree: piensa que Creonte y Tiresias conspiran para quitarle el trono, aunque no tiene pruebas. Creonte pide ser oído y razona su defensa.', [1]],
    ],
    tell: [['Edipo se burla de la ceguera de Tiresias. El adivino le responde que él tiene vista y no ve la desgracia en la que está.', 'texto de la obra']],
  },
  cruce: {
    map: '«Recuerdo de Yocasta» dibuja a Layo saliendo de Tebas hacia el cruce. «Recuerdo de Edipo» dibuja su viaje de Corinto a Delfos y la huida hasta el cruce. Los dos caminos se encuentran en el mismo punto.',
    understand: [
      ['El argumento de Yocasta', 'Para calmar a Edipo, Yocasta quiere demostrar que los oráculos fallan: a Layo le habían anunciado que moriría a manos de su hijo, pero, según se contó, lo mataron unos asaltantes donde se cruzan tres caminos.', [1]],
      ['El lugar', 'El cruce está en la Fócide, donde se unen los caminos que vienen de Delfos y de Daulia.', [1]],
      ['El recuerdo de Edipo', 'Edipo dejó Corinto, consultó el oráculo de Delfos y, para que no se cumpliera lo que le anunció, no volvió. En un cruce así mató, tras una pelea, a un hombre mayor y, según cree, a todos sus acompañantes.', [1]],
      ['La última esperanza', 'El único sobreviviente habló de varios asaltantes. Si fue así, Edipo no es el culpable. Por eso manda llamar a ese testigo.', [1]],
    ],
    tell: [
      ['Edipo dejó Corinto porque, en un banquete, un hombre borracho le dijo que no era hijo de Pólibo.', 'texto de la obra'],
      ['Aquel sobreviviente, cuando volvió y vio a Edipo en el trono, pidió que lo mandaran lejos de la ciudad, a cuidar rebaños.', 'texto de la obra'],
    ],
  },
  testigos: {
    map: '«Mensajero»: el camino del Citerón a Corinto. «Pastor»: de Tebas al Citerón; el círculo se cierra. «Desenlace»: los broches en el palacio de Tebas.',
    understand: [
      ['El mensajero de Corinto', 'Trae lo que cree una buena noticia: Pólibo, el rey que Edipo creía su padre, murió de viejo, y Corinto quiere a Edipo como rey. Para quitarle el miedo a la profecía, le revela que Pólibo no era su padre biológico: él mismo recibió al bebé en el monte Citerón, de manos de un pastor de Layo.', [1]],
      ['El pastor', 'Es el mismo sobreviviente del cruce. No quiere hablar; amenazado, confirma que el niño venía de la casa de Layo y que Yocasta se lo entregó para abandonarlo.', [1]],
      ['Yocasta', 'Comprende antes que Edipo, intenta frenar las preguntas y entra al palacio.', [1]],
      ['El desenlace', 'Un servidor relata que Yocasta se quitó la vida y que Edipo se cegó con los broches del vestido de ella. Edipo pide el destierro; Creonte quiere consultar antes al dios.', [1]],
    ],
    tell: [['El nombre Edipo se suele explicar como «pie hinchado»: el mensajero recuerda que el bebé tenía los tobillos atravesados.', 'texto de la obra']],
    caution: 'El destierro no se ejecuta en escena: decir «pide el destierro», no «fue desterrado».',
  },
  estructura: {
    map: 'El círculo completo, numerado. «Antes del telón» ordena los números según los hechos; «En escena», según el orden en que se descubren, que es casi el inverso.',
    understand: [
      ['Las partes', 'Prólogo (presentación), párodos (entrada del coro), cuatro episodios, cada uno seguido de un estásimo (canto del coro), y éxodo (desenlace).', [1, 6, 7]],
      ['Estructura retrospectiva', 'Lo decisivo ocurrió antes de que empiece la obra. La acción en escena consiste en reconstruir esos hechos: la investigación recorre el viaje hacia atrás.', [1, 7]],
      ['El coro', 'En *Edipo rey*, el coro representa a los ancianos de Tebas: comenta la acción, reza a los dioses y reacciona ante lo que se descubre.', [1]],
    ],
  },
  personajes: {
    map: 'Cada pestaña marca en el mapa dónde actúa ese personaje.',
    understand: [
      ['El método', 'Cada rasgo se apoya en algo que el personaje hace en la obra. Así se evita poner etiquetas sin pruebas.'],
      ['Edipo', 'Su insistencia responde a un deber público, salvar la ciudad, y a la vez lo lleva a acusar sin pruebas.', [1]],
    ],
    caution: 'La «soberbia» de Edipo es una lectura posible y discutible: no explica por sí sola la tragedia. Decir que Yocasta quiere proteger la estabilidad política sería una inferencia nuestra, no algo que diga la obra.',
  },
  conceptos: {
    map: 'Cada concepto ilumina su escena: Tebas y Tiresias (ironía trágica), Corinto y el mensajero (peripecia), el círculo completo (anagnórisis).',
    understand: [
      ['Peripecia', 'Cambio de la acción en sentido contrario. Aristóteles da como ejemplo justamente al mensajero de Corinto, que llega a tranquilizar a Edipo y produce el efecto contrario.', [6]],
      ['Anagnórisis', 'Reconocimiento: el paso de la ignorancia al conocimiento. Para Aristóteles, la mejor es la que coincide con la peripecia, como en *Edipo rey*.', [6]],
      ['Ironía trágica', 'El público sabe o intuye más que el personaje. No es un término de Aristóteles: es posterior.'],
      ['Catarsis', 'Aristóteles relaciona la tragedia con la compasión, el temor y la catarsis. Qué significa exactamente la catarsis sigue en discusión.', [6]],
    ],
    tell: [['Tiresias es ciego y sabe la verdad; Edipo ve y no la comprende. Cuando por fin la sabe, se ciega.', 'texto de la obra']],
  },
  lecturas: {
    map: '«Antígona» se queda en Tebas. «Edipo en Colono» dibuja un viaje con línea de trazos: pertenece a otra obra. «La vida es sueño» y «Freud y Hamlet» quedan fuera del mapa.',
    understand: [
      ['Tres relaciones distintas', 'Parentesco: obras que comparten el mismo mito. Comparación: obras que se parecen sin depender una de otra. Recepción: cómo un lector posterior interpreta la obra desde sus propias ideas.'],
      ['Antígona y Edipo en Colono', 'Son tragedias de Sófocles del mismo ciclo mítico de Tebas, pero se compusieron por separado: no forman una trilogía. Pueden ordenarse según la historia que cuentan: *Edipo rey*, *Edipo en Colono*, *Antígona*.', [1, 5]],
      ['La vida es sueño', 'Obra de Calderón de la Barca (siglo XVII). El rey Basilio encierra a su hijo Segismundo por un pronóstico de los astros. A diferencia de Edipo, Segismundo puede elegir cómo actuar, y eso cambia el final.', [9]],
      ['Freud y Hamlet', 'En *La interpretación de los sueños* (1900), Freud relaciona expresamente *Edipo rey* y *Hamlet*. De esa lectura viene el nombre «complejo de Edipo».', [8]],
    ],
    tell: [['*Edipo en Colono* se estrenó después de la muerte de Sófocles.', 'tradición antigua']],
    caution: 'El complejo de Edipo pertenece a la lectura psicoanalítica moderna: no describe la intención de Sófocles ni es una ley psicológica demostrada. Que Hamlet y Edipo investiguen la muerte de un rey no prueba que una obra dependa de la otra.',
  },
  actualidad: {
    map: 'El mapa empieza apagado. «Volver a Tebas» lo enciende con los testigos; «El final» dibuja una flecha que sale de Tebas y se desvanece: el destierro se pide, no se cumple.',
    understand: [
      ['El caso', 'Es hipotético: no se refiere a ninguna institución real. Funciona como analogía de una crisis de liderazgo: quien investiga podría ser parte del problema.'],
      ['La relación con la obra', 'La insistencia de Edipo permite conocer la verdad, pero su poder también le permite intimidar a quienes deben contarla: acusa a Creonte y amenaza al pastor.', [1]],
    ],
    caution: 'Tiresias habla como adivino, no como especialista en salud: no usarlo como ejemplo de experto sanitario.',
  },
  fuentes: {
    map: 'El mapa queda apagado de fondo.',
  },
};

/* Cuts that bring the talk to about 11:30 when time is short: [slide id, what to do, seconds saved]. */
const shortcuts = [
  ['contexto', 'Una frase por pestaña.', 15],
  ['estructura', 'Mostrar solo «En escena».', 15],
  ['personajes', 'Mostrar solo Edipo, Creonte y Yocasta.', 30],
  ['conceptos', 'Saltar la pregunta al público.', 15],
  ['lecturas', 'Saltar «Edipo en Colono» y decir lo de Freud en una frase.', 30],
  ['actualidad', 'Pedir una sola respuesta.', 30],
];

const story = [
  ['Tebas → Citerón', 'Un oráculo anunció a Layo, rey de Tebas, que moriría a manos de su hijo. Cuando nace Edipo, Yocasta entrega al bebé a un pastor para que lo abandone en el monte Citerón. El pastor se compadece y se lo da a un pastor de Corinto.'],
  ['Citerón → Corinto', 'Ese pastor corintio, el futuro mensajero, lleva al niño a Corinto. Los reyes Pólibo y Mérope lo crían como a un hijo.'],
  ['Corinto → Delfos', 'Ya joven, un hombre borracho le dice que no es hijo de Pólibo. Edipo consulta el oráculo de Delfos, que le anuncia que matará a su padre y se casará con su madre.'],
  ['Delfos → cruce', 'Para que no se cumpla, no vuelve a Corinto. En un cruce de tres caminos mata a un hombre y a su comitiva tras una pelea: era Layo, que había salido de Tebas. Un acompañante escapa: el mismo pastor del paso 1.'],
  ['Cruce → Tebas', 'Edipo libera a Tebas de la Esfinge, se convierte en rey y se casa con Yocasta. Tienen hijos; una de ellas es Antígona.'],
];

const glossary = [
  ['Tragedia', 'Obra de teatro griega sobre un conflicto grave que termina en desgracia.'],
  ['Oráculo', 'Respuesta de un dios a una consulta, y también el lugar donde se consultaba, como Delfos.'],
  ['Adivino', 'Persona que interpreta la voluntad de los dioses, como Tiresias.'],
  ['Coro', 'Grupo que canta y comenta la acción; en esta obra, ancianos de Tebas.'],
  ['Prólogo · párodos · episodio · estásimo · éxodo', 'Presentación · entrada del coro · escena con diálogo · canto del coro · desenlace.'],
  ['Estructura retrospectiva', 'La acción reconstruye hechos ocurridos antes de que empiece la obra.'],
  ['Ironía trágica', 'El público sabe o intuye más que el personaje.'],
  ['Peripecia', 'Cambio de la acción en sentido contrario al esperado.'],
  ['Anagnórisis', 'Reconocimiento: paso de la ignorancia al conocimiento.'],
  ['Catarsis', 'Efecto que Aristóteles atribuye a la tragedia por la compasión y el temor; su sentido exacto se discute.'],
  ['Destierro', 'Expulsión de alguien de su ciudad. Edipo lo pide; la obra no lo muestra.'],
  ['Drama satírico', 'Obra breve y humorística que se representaba después de las tragedias.'],
  ['Intertextualidad', 'Relación de una obra con otras: mismo mito, parecido o lectura posterior.'],
  ['Recepción', 'Cómo lectores de otras épocas interpretan una obra.'],
];

const cast = [
  ['Edipo', 'Rey de Tebas. Investiga la muerte de Layo.'],
  ['Yocasta', 'Esposa de Edipo y viuda de Layo.'],
  ['Layo', 'Rey anterior de Tebas, asesinado en el cruce de tres caminos.'],
  ['Creonte', 'Hermano de Yocasta. Trae la respuesta de Delfos.'],
  ['Tiresias', 'Adivino ciego de Tebas.'],
  ['Pólibo y Mérope', 'Reyes de Corinto; criaron a Edipo.'],
  ['Mensajero', 'Llega de Corinto; de joven, como pastor, recibió al bebé en el Citerón.'],
  ['Pastor', 'Servidor de Layo; salvó al bebé y sobrevivió al cruce.'],
];

const total = slides.reduce((sum, slide) => sum + slide.notes.minutes, 0);
const indexOf = (id) => slides.findIndex((slide) => slide.id === id);
const aspectLabel = (id) => aspects.find((aspect) => aspect.id === id).label;
const eventsById = Object.fromEntries(timeline.events.map((event) => [event.id, event]));

slides.forEach((slide) => {
  if (!guide[slide.id]) throw new Error(`guide entry missing for slide ${slide.id}`);
});

function along(line, t) {
  const lengths = line.slice(1).map((point, i) => Math.hypot(point[0] - line[i][0], point[1] - line[i][1]));
  let left = t * lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < lengths.length; i += 1) {
    if (left <= lengths[i]) return line[i].map((value, axis) => value + ((line[i + 1][axis] - value) * left) / lengths[i]);
    left -= lengths[i];
  }
  return line[line.length - 1];
}

function storyMap() {
  const ids = ['tebas', 'delfos', 'cruce', 'citeron', 'corinto'];
  const routeIds = geo.loop.concat(['layo']);
  const points = ids.map((id) => geo.project(geo.places[id].at));
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const pad = 90;
  const box = [Math.min(...xs) - pad - 40, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad + 120, Math.max(...ys) - Math.min(...ys) + 2 * pad];
  const land = Object.values(geo.land).map((polygon) => `<path class="m-land" d="${geo.smoothPath(polygon, true)}"/>`).join('');
  const routes = routeIds.map((id) => {
    const route = geo.routes[id];
    const kind = route.tone === 'other' ? 'm-route m-route--other' : route.kind === 'sea' ? 'm-route m-route--sea' : 'm-route';
    const marker = route.tone === 'other' ? 'url(#m-arrow-other)' : 'url(#m-arrow)';
    return `<path class="${kind}" d="${geo.smoothPath(geo.routePoints(id))}" marker-end="${marker}"/>`;
  }).join('');
  /* Layo and the arrival share the road between the crossroads and Thebes: keep their badges apart. */
  const badgeAt = { layo: 0.7, llegada: 0.55 };
  const badges = routeIds.map((id) => {
    const mid = along(geo.routePoints(id).map(geo.project), badgeAt[id] || 0.5);
    const dark = geo.routes[id].tone === 'other' ? ' m-badge--other' : '';
    return `<g class="m-badge${dark}"><circle cx="${mid[0]}" cy="${mid[1]}" r="17"/><text x="${mid[0]}" y="${mid[1] + 6.5}">${geo.numbering.chronology[id]}</text></g>`;
  }).join('');
  const pins = ids.map((id) => {
    const place = geo.places[id];
    const [x, y] = geo.project(place.at);
    const side = place.label;
    const tx = side === 'right' ? x + 16 : side === 'left' ? x - 16 : x;
    const ty = side === 'below' ? y + 32 : y + 7;
    const anchor = side === 'right' ? 'start' : side === 'left' ? 'end' : 'middle';
    return `<circle class="m-pin" cx="${x}" cy="${y}" r="7"/><text class="m-label" x="${tx}" y="${ty}" text-anchor="${anchor}">${esc(place.name)}</text>`;
  }).join('');
  return `<svg class="story-map" viewBox="${box.join(' ')}" role="img" aria-label="Mapa del viaje de Edipo">
    <defs>
      <marker id="m-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#a4502f"/></marker>
      <marker id="m-arrow-other" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4a4440"/></marker>
    </defs>
    ${land}${routes}${pins}${badges}
  </svg>`;
}

function interactionRows(slide) {
  const interaction = slide.interaction;
  if (!interaction) return '';
  const kind = interaction.type === 'tabs' ? 'Pestañas: se elige una' : 'Pasos: se tocan en orden';
  const rows = interaction.items.map((item) => {
    const heading = item.heading ? ` <b>${esc(period(item.heading))}</b>` : '';
    return `<li><span class="cue">${esc(item.label)}</span>${heading} ${esc(item.text)}</li>`;
  }).join('');
  return `<p class="screen__kind">${kind}</p><ul class="screen__items">${rows}</ul>`;
}

function onScreen(slide) {
  const rows = [];
  if (slide.layout === 'cover') {
    rows.push(`<p class="screen__title">${esc(slide.title)}</p>`);
    rows.push(`<p class="screen__line">${esc(slide.subtitle)}</p>`);
  }
  if (slide.lead) rows.push(`<p class="screen__lead">${esc(slide.lead)}</p>`);
  if (slide.points) rows.push(`<ul class="screen__list">${slide.points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul>`);
  if (slide.sequence) rows.push(`<p class="screen__line">${slide.sequence.map(esc).join(' → ')}</p>`);
  if (slide.question) rows.push(`<p class="screen__line"><b>${esc(slide.question)}</b></p>`);
  if (slide.timeline) {
    const events = slide.timeline.map((id) => {
      const event = eventsById[id];
      const years = event.year ? `${event.year} a. C.` : `${event.from}–${event.to} a. C.`;
      return `${esc(event.label)} (${years})`;
    });
    rows.push(`<p class="screen__line"><span class="tag">Línea de tiempo</span>${events.join(' · ')}</p>`);
  }
  if (slide.layout === 'sources') rows.push(`<p class="screen__line">Las ${sources.length} fuentes con enlaces (ver la última página de esta guía) y el botón «Volver al cierre».</p>`);
  rows.push(interactionRows(slide));
  return `<section class="screen"><p class="label">En pantalla</p>${rows.join('')}</section>`;
}

/* A tab or step name that opens a cue («Atenas»: …) becomes the same button chip as on screen. */
function withCues(line, slide) {
  const labels = slide.interaction ? slide.interaction.items.map((item) => item.label) : [];
  return esc(line).replace(/«([^»]+)»(?=:| y «[^»]+»:)/g, (match, inner) => (labels.includes(inner) ? `<span class="cue">${inner}</span>` : match));
}

function page(slide, index) {
  const item = guide[slide.id];
  const notes = slide.notes;
  const understand = item.understand
    ? `<section><p class="label">Para entender</p>${item.understand.map(([title, text, refs]) => `<p class="understand"><span class="understand__title">${esc(title)}.</span> ${rich(text)}${refList(refs)}</p>`).join('')}</section>`
    : '';
  const say = `<section><p class="label">Qué decir</p><ol class="say">${notes.say.map((line) => `<li>${withCues(line, slide)}</li>`).join('')}</ol></section>`;
  const ask = notes.ask ? `<p class="ask"><b>Pregunta al público:</b> ${esc(notes.ask)}</p>` : '';
  const tell = item.tell
    ? `<section><p class="label">Para contar (opcional)</p><ul class="tell">${item.tell.map(([text, origin]) => `<li>${rich(text)} <span class="source">(${esc(origin)})</span></li>`).join('')}</ul></section>`
    : '';
  const caution = item.caution ? `<p class="caution"><b>Cuidado:</b> ${esc(item.caution)}</p>` : '';
  const next = notes.bridge ? `<p class="next"><b>Para pasar a la siguiente:</b> «${esc(notes.bridge)}»</p>` : '';
  return `<article class="page">
    <p class="kicker">Pantalla ${index + 1} de ${slides.length} · ${esc(aspectLabel(slide.aspect))} · ${clock(notes.minutes)} min</p>
    <h2>${esc(slide.title)}</h2>
    ${onScreen(slide)}
    <p class="map-cue"><b>En el mapa:</b> ${withCues(item.map, slide)}</p>
    ${understand}${say}${ask}${tell}${caution}${next}
  </article>`;
}

let elapsed = 0;
const planRows = slides.map((slide, index) => {
  elapsed += slide.notes.minutes;
  return `<tr><td>${index + 1}</td><td>${esc(slide.title)}</td><td>${esc(aspectLabel(slide.aspect))}</td><td class="num">${clock(slide.notes.minutes)}</td><td class="num">${clock(elapsed)}</td></tr>`;
}).join('');
const saved = shortcuts.reduce((sum, cut) => sum + cut[2], 0);

const intro = `<article class="page">
  <p class="kicker">Guía del presentador</p>
  <h1>Edipo rey</h1>
  <p class="subtitle">¿Quién investiga a quién? · Sófocles · ${slides.length} pantallas · unos ${Math.round(total)} minutos</p>
  <section><p class="label">Cómo usar la presentación</p>
  <ul class="say">
    <li>Con internet, abrir <b>${SITE}</b>. Sin internet, abrir la carpeta de la presentación y hacer doble clic en <b>index.html</b>. Después, presionar <b>«Pantalla completa»</b>.</li>
    <li>Avanzar con la flecha <b>→</b> o el botón <b>«Siguiente»</b>; retroceder con <b>←</b> o <b>«Anterior»</b>. Un control remoto de presentaciones también sirve. <b>Inicio</b> y <b>Fin</b> llevan a la portada y a las fuentes.</li>
    <li>Los botones de pasos y pestañas <b>nunca avanzan solos</b>: se tocan cuando el guion lo indica. En esta guía aparecen así: <span class="cue">Atenas</span>. Al tocarlos, el mapa se mueve un segundo.</li>
    <li>Al volver a una pantalla, sus pasos empiezan de cero.</li>
    <li><b>«Índice»</b> permite saltar a cualquier pantalla; <b>Esc</b> lo cierra.</li>
    <li>No abrir <b>«Notas»</b> con el proyector conectado: se ven en la misma pantalla.</li>
    <li>Probarla antes en la computadora donde se va a exponer.</li>
  </ul></section>
  <section><p class="label">Idea que une toda la exposición</p>
  <p class="big">Edipo investiga para salvar a Tebas, y la investigación termina revelando quién es él. El mapa lo muestra: su viaje empieza y termina en Tebas.</p></section>
  <section><p class="label">Cómo leer esta guía</p>
  <ul class="tell">
    <li><b>En pantalla</b> y <b>En el mapa:</b> lo que el público está viendo; no hace falta leerlo en voz alta.</li>
    <li><b>Para entender:</b> datos para explicar con seguridad; no hace falta decirlo todo. Los números entre corchetes remiten a las fuentes de la última página.</li>
    <li><b>Qué decir:</b> los puntos, en orden. Las frases entre comillas «» son para decirlas tal cual: son redacción propia, no citas de Sófocles.</li>
    <li><b>Para contar:</b> detalles opcionales; entre paréntesis, de dónde salen. <b>Cuidado:</b> errores frecuentes que conviene evitar.</li>
  </ul></section>
</article>
<article class="page">
  <p class="kicker">Antes de empezar</p>
  <h2>Plan de tiempo</h2>
  <table><thead><tr><th>#</th><th>Pantalla</th><th>Aspecto</th><th class="num">Duración</th><th class="num">Reloj</th></tr></thead><tbody>${planRows}</tbody></table>
  <p class="muted">Total: <b>${clock(total)} min</b>, dentro de los 10 a 15 minutos pedidos. Las preguntas del público van aparte.</p>
  <section class="screen"><p class="label">Si el tiempo es justo (unos ${clock(total - saved / 60)} min)</p>
  <ul class="tell">${shortcuts.map(([id, text, seconds]) => `<li><b>Pantalla ${indexOf(id) + 1} · ${esc(slides[indexOf(id)].title)}:</b> ${esc(text)} <span class="source">(−${seconds} s)</span></li>`).join('')}</ul>
  <p class="screen__line">Si sobra tiempo: dejar más respuestas en las preguntas al público (pantallas ${indexOf('conceptos') + 1} y ${indexOf('actualidad') + 1}).</p></section>
</article>
<article class="page">
  <p class="kicker">Antes de empezar</p>
  <h2>La historia en orden</h2>
  <p class="lead-in">Lo que pasó antes de que empiece la obra. Los números son los mismos que muestra el mapa en la pantalla ${indexOf('estructura') + 1}, en la pestaña «Antes del telón». En gris, el camino de Layo.</p>
  ${storyMap()}
  <ol class="story">${story.map(([route, text]) => `<li><b>${esc(route)}.</b> ${esc(text)}</li>`).join('')}</ol>
  <section class="screen"><p class="label">Para recordar</p>
  <p class="screen__line">Años después llega la peste: ahí empieza la obra. La investigación descubre estos pasos casi en orden inverso, y por eso la tragedia se llama retrospectiva.</p></section>
</article>`;

const closing = `<article class="page">
  <p class="kicker">Para no perderse</p>
  <h2>Personajes y palabras clave</h2>
  <dl class="glossary">${cast.map(([term, text]) => `<dt>${esc(term)}</dt><dd>${esc(text)}</dd>`).join('')}</dl>
  <hr>
  <dl class="glossary">${glossary.map(([term, text]) => `<dt>${esc(term)}</dt><dd>${esc(text)}</dd>`).join('')}</dl>
</article>
<article class="page">
  <p class="kicker">Referencias</p>
  <h2>Fuentes</h2>
  <ol class="sources">${sources.map((source) => `<li><b>${esc(source.author)}.</b> <i>${esc(period(source.title))}</i> ${esc(source.note)} <span class="mono">${esc(source.url)}</span></li>`).join('')}</ol>
  <p class="muted">Las ilustraciones y el mapa se hicieron para esta exposición; el mapa es aproximado.</p>
</article>`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Guía del presentador · Edipo rey</title>
<style>
@page { size: A4; margin: 12mm 15mm 12mm; }
:root { --ink: #201d1b; --ink-soft: #4a4440; --muted: #6b625c; --accent: #a4502f; --label: #6b4a35; --tint: #f6efe5; --line: #ddd0bf; --serif: "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Segoe UI", Arial, sans-serif; font-size: 10.5pt; line-height: 1.42; color: var(--ink); }
.page { break-after: page; }
.page:last-child { break-after: auto; }
.kicker { margin: 0 0 4px; font-size: 9pt; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent); }
h1, h2 { margin: 0 0 12px; font-family: var(--serif); font-weight: 700; line-height: 1.1; }
h1 { font-size: 32pt; }
h2 { font-size: 21pt; }
.subtitle { margin: -6px 0 20px; font-family: var(--serif); font-style: italic; font-size: 14pt; color: var(--ink-soft); }
section { margin: 0 0 10px; }
.label { margin: 0 0 6px; font-size: 8.5pt; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--label); }
.screen { padding: 11px 14px; border-radius: 8px; background: var(--tint); }
.screen p { margin: 0 0 5px; }
.screen p:last-child, .screen ul:last-child { margin-bottom: 0; }
.screen__title { font-family: var(--serif); font-size: 16pt; font-weight: 700; }
.screen__lead { font-family: var(--serif); font-size: 12pt; line-height: 1.35; }
.screen__line { font-size: 10pt; color: var(--ink-soft); }
.screen__list { margin: 0 0 5px; padding-left: 20px; font-size: 10pt; color: var(--ink-soft); }
.screen__kind { font-size: 8.5pt; font-weight: 700; color: var(--muted); }
.screen__items { margin: 0; padding: 0; list-style: none; font-size: 9.5pt; color: var(--ink-soft); }
.screen__items li { margin: 0 0 4px; }
.tag { display: inline-block; margin-right: 8px; font-size: 8pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.cue { display: inline-block; padding: 0 5px; border: 1px solid var(--accent); border-radius: 4px; font-size: 8.5pt; font-weight: 700; line-height: 1.5; color: var(--accent); white-space: nowrap; }
.map-cue { margin: 8px 0 10px; font-size: 10pt; color: var(--ink-soft); }
.understand { margin: 0 0 5px; font-size: 10pt; color: var(--ink-soft); }
.understand__title { font-weight: 700; color: var(--ink); }
.say { margin: 0; padding-left: 20px; }
.say li { margin: 0 0 4px; padding-left: 2px; }
.ask { margin: 0 0 10px; padding: 7px 12px; border-left: 3px solid var(--accent); font-size: 10.5pt; }
.tell { margin: 0; padding-left: 18px; font-size: 10pt; color: var(--ink-soft); }
.tell li { margin: 0 0 4px; }
.source { color: var(--muted); font-size: 9pt; }
.caution { margin: 0 0 10px; font-size: 10pt; color: var(--accent); }
.next { margin: 10px 0 0; padding-top: 8px; border-top: 1px solid var(--line); font-size: 11pt; color: var(--label); break-inside: avoid; }
.big { margin: 0; font-family: var(--serif); font-size: 15pt; line-height: 1.4; }
.muted { color: var(--muted); font-size: 9.5pt; }
.lead-in { margin: 0 0 8px; color: var(--ink-soft); }
.story-map { display: block; width: 100%; height: 112mm; margin: 0 0 10px; border-radius: 8px; background: #e7eef0; }

.m-land { fill: #ece0cc; stroke: #b9a285; stroke-width: 2; }
.m-route { fill: none; stroke: #a4502f; stroke-width: 5; stroke-linecap: round; }
.m-route--sea { stroke-dasharray: 2 11; }
.m-route--other { stroke: #4a4440; stroke-width: 3.5; stroke-dasharray: 12 9; }
.m-pin { fill: var(--ink); stroke: #fff; stroke-width: 3; }
.m-label { font-family: var(--serif); font-size: 24px; font-weight: 700; fill: var(--ink); paint-order: stroke; stroke: #fff; stroke-width: 5px; stroke-linejoin: round; }
.m-badge circle { fill: #a4502f; stroke: #fff; stroke-width: 3; }
.m-badge--other circle { fill: #4a4440; }
.m-badge text { font-family: "Segoe UI", Arial, sans-serif; font-size: 19px; font-weight: 700; fill: #fff; text-anchor: middle; }
.story { margin: 0 0 10px; padding-left: 22px; }
.story li { margin: 0 0 5px; }
.glossary { margin: 0; display: grid; grid-template-columns: 175px 1fr; gap: 6px 16px; font-size: 10pt; }
.glossary dt { font-weight: 700; }
.glossary dd { margin: 0; color: var(--ink-soft); }
hr { margin: 14px 0; border: 0; border-top: 1px solid var(--line); }
.sources { margin: 0 0 12px; padding-left: 22px; font-size: 10pt; }
.sources li { margin: 0 0 8px; }
.mono { display: block; font-family: Consolas, monospace; font-size: 8.5pt; color: var(--muted); word-break: break-all; }
section, .understand, li, .ask, .caution, .map-cue { break-inside: avoid; }
table { width: 100%; border-collapse: collapse; font-size: 10.5pt; margin-bottom: 10px; }
th { text-align: left; font-size: 8.5pt; letter-spacing: 0.1em; text-transform: uppercase; color: var(--label); border-bottom: 1.5px solid var(--ink); padding: 6px; }
td { padding: 6px; border-bottom: 1px solid var(--line); vertical-align: top; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
</style></head><body>
${intro}
${slides.map(page).join('\n')}
${closing}
</body></html>`;

fs.writeFileSync(path.join(process.argv[2] || __dirname, 'guia.html'), html);
console.log('ok', slides.length, 'slides', clock(total), 'min');
