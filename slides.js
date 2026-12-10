/*
 * Presentation content. Every on-screen text and presenter note lives here.
 * Facts follow the corrected table in docs/SDD_Edipo_rey.md. Spoken lines are
 * our own wording for the talk, never quotes from Sophocles.
 */
(function (root) {
  'use strict';

  var aspects = [
    { id: 'apertura', label: 'Apertura', track: false },
    { id: 'contexto', label: 'Contexto', track: true },
    { id: 'autor', label: 'Autor', track: true },
    { id: 'resena', label: 'Reseña', track: true },
    { id: 'analisis', label: 'Análisis', track: true },
    { id: 'intertextualidad', label: 'Intertextualidad y actualidad', track: true },
    { id: 'fuentes', label: 'Fuentes', track: false },
  ];

  var sources = [
    {
      n: 1,
      author: 'Sófocles',
      title: 'Oedipus the King',
      note: 'Texto de la tragedia, traducción inglesa de F. Storr. Internet Classics Archive, MIT.',
      url: 'https://classics.mit.edu/Sophocles/oedipus.html',
    },
    {
      n: 2,
      author: 'Oxford Bibliographies in Classics',
      title: 'Sophocles’ Oedipus the King',
      note: 'Estimación cronológica y recepción.',
      url: 'https://academic.oup.com/reference/62365/reference-article-abstract/554625311',
    },
    {
      n: 3,
      author: 'California Scholarship Online',
      title: 'Sophocles’ Oedipus: In the Image of Pericles',
      note: 'Otra datación y lectura histórica.',
      url: 'https://academic.oup.com/california-scholarship-online/book/41344/chapter-abstract/352451091',
    },
    {
      n: 4,
      author: 'King’s College London, Theatron',
      title: 'Who was Sophocles?',
      note: 'Biografía del autor.',
      url: 'https://kvl.cch.kcl.ac.uk/THEATRON/biographys/biosophocles.html',
    },
    {
      n: 5,
      author: 'OCR',
      title: 'Classical Greek set text guide: Sophocles, Antigone',
      note: 'Vida pública y obra conservada.',
      url: 'https://www.ocr.org.uk/Images/322578-set-text-guide-sophocles-antigone-handbook.pdf',
    },
    {
      n: 6,
      author: 'Aristóteles',
      title: 'Poética, capítulos 4, 6 y 11',
      note: 'Innovaciones, tragedia, peripecia y reconocimiento.',
      url: 'https://classics.mit.edu/Aristotle/poetics.1.1.html',
    },
    {
      n: 7,
      author: 'Geoffrey Steadman',
      title: 'Sophocles’ Oedipus Tyrannus',
      note: 'Texto griego y comentario; segmentación de la obra.',
      url: 'https://geoffreysteadman.com/wp-content/uploads/2025/01/oedipus.05jan25.pdf',
    },
    {
      n: 8,
      author: 'Sigmund Freud',
      title: 'The Interpretation of Dreams, capítulo V',
      note: 'Extracto sobre Edipo y Hamlet. University of Pennsylvania.',
      url: 'https://web.english.upenn.edu/~cavitch/pdf-library/Freud_OedipusHamlet.pdf',
    },
    {
      n: 9,
      author: 'Biblioteca Virtual Miguel de Cervantes',
      title: 'La vida es sueño: obra paradigmática',
      note: 'Basilio, el horóscopo y el albedrío.',
      url: 'https://www.cervantesvirtual.com/portales/calderon_de_la_barca/su_obra_vida_es_sueno/',
    },
  ];

  /* Map vocabulary: places and routes come from map.js. */
  var LOOP_PLACES = ['delfos', 'tebas', 'corinto', 'citeron'];
  var LOOP = ['pastor', 'mensajero', 'oraculo', 'huida', 'llegada'];

  var cards = {
    atenas: { image: 'assets/atenas.webp', alt: 'Público reunido en un teatro griego.' },
    suplica: { image: 'assets/suplica.webp', alt: 'Habitantes de Tebas ante el palacio.' },
    sofocles: { image: 'assets/sofocles.webp', alt: 'Recreación de Sófocles con un rollo.' },
    delfos: { image: 'assets/delfos.webp', alt: 'Un enviado con corona de laurel consulta a la sacerdotisa de Delfos.' },
    esfinge: { image: 'assets/esfinge.webp', alt: 'Edipo joven frente a la Esfinge, con las murallas de Tebas al fondo.' },
    tiresias: { image: 'assets/tiresias.webp', alt: 'Edipo interroga al adivino Tiresias.' },
    cruce: { image: 'assets/cruce.webp', alt: 'Tres caminos se encuentran junto a una rueda de carro.' },
    citeron: { image: 'assets/citeron.webp', alt: 'En el monte Citerón, un pastor tebano entrega un bebé a un pastor de Corinto.' },
    testigos: { image: 'assets/testigos.webp', alt: 'El mensajero y el pastor comparecen ante Edipo.' },
    broches: { image: 'assets/broches.webp', alt: 'Broches sobre los escalones vacíos del palacio.' },
    coro: { image: 'assets/coro.webp', alt: 'Integrantes del coro vistos de perfil.' },
    mascara: { image: 'assets/mascara.webp', alt: 'Máscara trágica con una grieta junto al ojo.' },
    antigona: { image: 'assets/antigona.webp', alt: 'Recreación simbólica de Antígona con una urna.' },
    colono: { image: 'assets/colono.webp', alt: 'Edipo anciano, guiado del brazo por Antígona, llega a un olivar con la Acrópolis al fondo.' },
    segismundo: { image: 'assets/segismundo.webp', alt: 'Un joven encadenado en una celda mira las estrellas por una ventana enrejada.' },
    hamlet: { image: 'assets/hamlet-freud.webp', alt: 'Un joven sostiene una calavera junto a un libro abierto y una lámpara.' },
  };

  function card(name, at, caption) {
    var result = { image: cards[name].image, alt: cards[name].alt };
    if (at) result.at = at;
    if (caption) result.caption = caption;
    return result;
  }

  var timeline = {
    start: 500,
    end: 400,
    events: [
      { id: 'nace', year: 496, label: 'Nace Sófocles' },
      { id: 'samos', year: 440, label: 'Estratega en Samos' },
      { id: 'guerra', year: 431, label: 'Guerra del Peloponeso' },
      { id: 'epidemia', year: 430, label: 'Epidemia en Atenas' },
      { id: 'obra', from: 450, to: 406, label: 'Edipo rey · fecha incierta' },
      { id: 'muere', year: 406, label: 'Muere Sófocles' },
    ],
  };

  var slides = [
    {
      id: 'portada',
      aspect: 'apertura',
      layout: 'cover',
      title: 'Edipo rey',
      subtitle: 'Sófocles · tragedia griega',
      lead: '¿Qué ocurre cuando la persona que dirige una investigación resulta ser la persona que busca?',
      map: { focus: LOOP_PLACES, routes: LOOP, active: ['tebas'], dim: true },
      notes: {
        minutes: 0.5,
        say: [
          'Saludar y presentar al grupo.',
          'Leer la pregunta en voz alta y hacer una pausa breve.',
          'En el mapa: el círculo que se ve detrás es el viaje de Edipo. Empieza y termina en Tebas; durante la exposición lo vamos a reconstruir.',
          '«En Tebas todos miran al rey esperando una respuesta. Vamos a seguir cómo cambia esa mirada».',
        ],
        bridge: 'Para entender esa mirada, primero veamos quién miraba: el público de Atenas.',
      },
      refs: [1],
    },
    {
      id: 'contexto',
      aspect: 'contexto',
      title: 'Atenas mira a Tebas',
      lead: 'Dos ciudades y dos tiempos: el público vivía en Atenas; la historia sucede en la Tebas del mito.',
      timeline: ['guerra', 'epidemia', 'obra'],
      map: { focus: ['atenas', 'tebas'], routes: ['mirada'] },
      interaction: {
        type: 'tabs',
        label: 'Elegir ciudad',
        items: [
          {
            label: 'Atenas',
            heading: 'Público del siglo V a. C.',
            text: 'El teatro era un acto cívico en las fiestas de Dioniso. La ciudad vivía una guerra y, desde el 430 a. C., una epidemia.',
            map: { active: ['atenas'], card: card('atenas', 'atenas') },
          },
          {
            label: 'Tebas',
            heading: 'Ciudad del mito',
            text: 'Una peste arrasa la ciudad. Los habitantes suplican ayuda al rey Edipo y esperan la respuesta del oráculo.',
            map: { active: ['tebas'], card: card('suplica', 'tebas') },
          },
        ],
      },
      notes: {
        minutes: 1.25,
        say: [
          'Distinguir dos planos: los espectadores vivían en la Atenas clásica; la acción ocurre en la Tebas mítica. En el mapa, Atenas «mira» a Tebas.',
          '«Atenas»: la obra se estrenó en la segunda mitad del siglo V a. C.; la fecha exacta es incierta (por eso en la línea de tiempo es una franja, no un punto). El teatro reunía a toda la comunidad en las fiestas de Dioniso.',
          'Atenas estaba en guerra (la guerra del Peloponeso) y desde el 430 a. C. sufrió una epidemia. Es un contexto posible de cómo el público recibió la obra.',
          '«Tebas»: la tragedia empieza con una ciudad enferma que pide ayuda a su rey.',
          '«La peste pudo resonar entre los espectadores. No sabemos qué inspiró exactamente a Sófocles».',
        ],
        bridge: '¿Quién escribió para ese público?',
      },
      refs: [1, 2, 3],
    },
    {
      id: 'sofocles',
      aspect: 'autor',
      title: 'Sófocles y la escena',
      points: ['Colono, hacia 496 · muere hacia 406 a. C.', 'Estratega y dramaturgo', 'Más de 120 obras; se conservan siete tragedias'],
      timeline: ['nace', 'samos', 'obra', 'muere'],
      map: { focus: ['colono', 'atenas', 'tebas'], active: ['colono'], card: card('sofocles', 'colono', 'Colono · recreación ilustrada') },
      interaction: {
        type: 'steps',
        label: 'Innovaciones de Sófocles',
        items: [
          {
            label: 'Tercer actor',
            text: 'Con tres actores, tres voces pueden enfrentarse en la misma escena.',
          },
          {
            label: 'Otras innovaciones',
            text: 'Aristóteles le atribuye la pintura escénica; la tradición, el coro de quince miembros.',
          },
        ],
      },
      notes: {
        minutes: 1,
        say: [
          'Sófocles nació en Colono, junto a Atenas, hacia el 496 a. C. y murió hacia el 406 a. C.: vivió casi todo el siglo V.',
          'No solo escribía teatro: fue tesorero y estratega durante la guerra de Samos, junto a Pericles.',
          'Se le atribuyen más de 120 obras, entre ellas dramas satíricos. Se conservan siete tragedias completas.',
          '«Tercer actor»: «Pensemos en el interrogatorio final: Edipo pregunta, el mensajero identifica al pastor y el pastor se resiste. Tres voces sostienen la tensión».',
          '«Otras innovaciones»: la pintura escénica la menciona Aristóteles; el coro de quince miembros lo atribuye la tradición.',
        ],
        bridge: 'Veamos cómo usa esas voces en Edipo rey. Volvemos a Tebas.',
      },
      refs: [4, 5, 6],
    },
    {
      id: 'peste',
      aspect: 'resena',
      title: 'La ciudad pide ayuda',
      points: ['Una peste asola Tebas.', 'Creonte regresa de Delfos.', 'El crimen de Layo sigue sin castigo.'],
      map: { focus: ['tebas', 'delfos'], active: ['tebas'], card: card('suplica', 'tebas') },
      interaction: {
        type: 'steps',
        label: 'Inicio de la investigación',
        items: [
          {
            label: 'El encargo',
            text: 'El oráculo ordena purificar la ciudad: castigar o expulsar a quien mató al rey Layo.',
            map: { travel: ['creonte'], active: ['delfos'], card: card('delfos', 'delfos') },
          },
          {
            label: 'La maldición',
            text: 'Edipo maldice al culpable, sea quien sea, y promete encontrarlo.',
            map: { active: ['tebas'], card: card('esfinge', 'tebas', 'Tebas · el rey que venció a la Esfinge') },
          },
        ],
      },
      notes: {
        minutes: 0.75,
        say: [
          'Antes de que empiece la obra, Edipo ya envió a Creonte, su cuñado, a consultar el oráculo de Apolo en Delfos.',
          '«El encargo»: en el mapa, el viaje de Creonte. Vuelve con el mandato de purificar la ciudad castigando o expulsando al responsable de la muerte de Layo, el rey anterior.',
          '«La maldición»: Edipo promete investigar y maldice al asesino.',
          '«Quien había resuelto el enigma de la Esfinge promete resolver otro. Esta vez él mismo queda comprendido en su sentencia».',
        ],
        bridge: 'Para investigar, Edipo llama al adivino Tiresias.',
      },
      refs: [1],
    },
    {
      id: 'tiresias',
      aspect: 'resena',
      title: 'Una acusación incómoda',
      lead: 'Tiresias acusa al rey. Edipo sospecha de Creonte.',
      map: { focus: ['tebas', 'delfos'], routes: ['creonte'], active: ['tebas'], card: card('tiresias', 'tebas') },
      interaction: {
        type: 'tabs',
        label: 'Alternar entre lo que Edipo oye y lo que concluye',
        items: [
          {
            label: 'Lo que oye',
            text: 'Tiresias se resiste a hablar. Presionado, afirma que el asesino que Edipo busca es el propio Edipo.',
          },
          {
            label: 'Lo que concluye',
            text: 'Edipo cree que Creonte y Tiresias conspiran para quitarle el trono. No tiene pruebas.',
            map: { active: ['tebas', 'delfos'] },
          },
        ],
      },
      notes: {
        minutes: 1,
        say: [
          'Tiresias es el adivino ciego de Tebas. Al principio no quiere hablar.',
          '«Lo que oye»: ante la presión de Edipo, Tiresias lo señala como el culpable.',
          '«Lo que concluye»: Edipo convierte la acusación en sospecha de conspiración y acusa a Creonte, el mismo que trajo el mensaje de Delfos. Creonte pide ser oído.',
        ],
        ask: '«Tiresias señala a Edipo. El rey convierte la acusación en sospecha de conspiración. ¿Qué prueba tiene de ese complot?» Esperar una respuesta breve: ninguna.',
        bridge: 'Yocasta intenta calmar la discusión… y sin querer aporta una pista.',
      },
      refs: [1],
    },
    {
      id: 'cruce',
      aspect: 'resena',
      title: 'El cruce de caminos',
      lead: 'Una coincidencia obliga al investigador a mirar su propia historia.',
      map: { focus: ['tebas', 'delfos', 'cruce'], active: ['cruce'], card: card('cruce', 'cruce') },
      interaction: {
        type: 'steps',
        label: 'Dos recuerdos',
        items: [
          {
            label: 'Recuerdo de Yocasta',
            text: 'Según se contó, unos asaltantes mataron a Layo donde se cruzan tres caminos.',
            map: { travel: ['layo'] },
          },
          {
            label: 'Recuerdo de Edipo',
            text: 'Durante un viaje, en un cruce así, Edipo mató a un hombre tras una pelea.',
            map: { focus: ['tebas', 'delfos', 'corinto'], travel: ['oraculo', 'huida'] },
          },
        ],
      },
      notes: {
        minutes: 1,
        say: [
          'Yocasta, esposa de Edipo y viuda de Layo, quiere demostrar que los oráculos fallan: a Layo le habían anunciado que moriría a manos de su hijo, pero lo mataron unos asaltantes.',
          '«Recuerdo de Yocasta»: en el mapa, Layo sale de Tebas hacia Delfos y muere en un cruce de tres caminos.',
          '«Recuerdo de Edipo»: él cuenta que dejó Corinto, consultó a Delfos y, huyendo, mató a un hombre en un cruce. Los dos recorridos se encuentran en el mismo punto.',
          'Queda una salida: el único testigo habló de varios asaltantes. Edipo manda llamarlo.',
          '«Por primera vez una coincidencia concreta obliga al investigador a examinar su propia historia».',
        ],
        bridge: 'Entonces llegan dos testigos, desde dos lugares distintos.',
      },
      refs: [1],
    },
    {
      id: 'testigos',
      aspect: 'resena',
      title: 'Los dos testigos',
      map: {
        focus: LOOP_PLACES,
        routes: ['layo', 'oraculo', 'huida', 'llegada'],
        active: ['tebas'],
        card: card('testigos', 'tebas'),
      },
      interaction: {
        type: 'steps',
        label: 'Interrogatorio final',
        items: [
          {
            label: 'Mensajero',
            heading: 'Corinto',
            text: 'Pólibo no era el padre biológico de Edipo: el mensajero lo llevó de bebé a Corinto.',
            map: { travel: ['mensajero'], active: ['citeron', 'corinto'], card: card('citeron', 'citeron') },
          },
          {
            label: 'Pastor',
            heading: 'Tebas',
            text: 'El pastor confirma que aquel niño procedía de la casa de Layo.',
            map: { travel: ['pastor'], active: ['tebas', 'citeron'], card: card('testigos', 'tebas') },
          },
          {
            label: 'Desenlace',
            heading: 'Palacio',
            text: 'Yocasta muere. Edipo se ciega con los broches de ella y pide el destierro.',
            map: { active: ['tebas'], card: card('broches', 'tebas') },
          },
        ],
      },
      notes: {
        minutes: 1.5,
        say: [
          'Llega un mensajero de Corinto: Pólibo, el rey que Edipo creía su padre, ha muerto. Edipo siente alivio.',
          '«Mensajero»: para tranquilizarlo, el mensajero le revela que Pólibo no era su padre biológico; él mismo recibió al bebé de un pastor en el monte Citerón.',
          'Yocasta comprende antes que nadie e intenta frenar las preguntas.',
          '«Pastor»: presionado, el pastor confirma que el niño venía de la casa de Layo. En el mapa, el círculo se cierra: el viaje empezó y terminó en Tebas.',
          '«Desenlace»: un servidor relata la muerte de Yocasta. Edipo se ciega con los broches de ella y pide el destierro. Creonte quiere consultar al dios: el destierro no se ejecuta en escena.',
          '«El mensajero viene a aliviar un temor y abre uno mayor».',
        ],
        bridge: '¿Cómo construyó Sófocles esta caída? Veamos la estructura.',
      },
      refs: [1],
    },
    {
      id: 'estructura',
      aspect: 'analisis',
      title: 'Cómo está construida la tragedia',
      sequence: ['Prólogo', 'Párodos', 'Cuatro episodios con sus cantos', 'Éxodo'],
      map: { focus: LOOP_PLACES, routes: LOOP.concat(['layo']) },
      interaction: {
        type: 'tabs',
        label: 'Hechos antes del telón y en escena',
        items: [
          {
            label: 'Antes del telón',
            text: 'Los números siguen el orden de los hechos: abandono, adopción, oráculo, cruce y llegada a Tebas.',
            map: { numbers: 'chronology' },
          },
          {
            label: 'En escena',
            text: 'Los números siguen el orden en que se descubren: la investigación recorre el viaje hacia atrás.',
            map: { numbers: 'discovery', active: ['tebas'], card: card('coro', 'tebas', 'Tebas · el coro comenta la acción') },
          },
        ],
      },
      notes: {
        minutes: 1,
        say: [
          'La obra se divide en prólogo, párodos (entrada del coro), cuatro episodios, cada uno seguido de un canto del coro (estásimo), y éxodo.',
          '«Antes del telón»: lo decisivo ocurrió años antes: abandono en el Citerón, adopción en Corinto, oráculo, cruce y llegada a Tebas (y el matrimonio con Yocasta).',
          '«En escena»: vemos súplica, interrogatorios, reconocimiento y consecuencias. La investigación descubre el viaje en orden inverso: por eso se habla de una estructura retrospectiva.',
          'El coro, formado por ancianos de Tebas, comenta y reacciona ante lo que ocurre.',
          '«El encuentro del cruce nunca se representa ante el público. Cambia lo que los personajes saben acerca de él».',
        ],
        bridge: 'Ahora miremos a los personajes por lo que hacen, no por etiquetas.',
      },
      refs: [1, 6, 7],
    },
    {
      id: 'personajes',
      aspect: 'analisis',
      title: 'Quién es quién',
      lead: 'Cada rasgo, respaldado por una acción.',
      map: { focus: LOOP_PLACES },
      interaction: {
        type: 'tabs',
        label: 'Elegir personaje',
        items: [
          {
            label: 'Edipo',
            heading: 'Decidido e impulsivo',
            text: 'Investiga para salvar la ciudad, pero acusa a Creonte sin pruebas.',
            map: { routes: LOOP, active: ['tebas'] },
          },
          {
            label: 'Creonte',
            heading: 'Prudente',
            text: 'Ante la acusación, pide ser oído y razona su defensa.',
            map: { routes: ['creonte'], active: ['tebas', 'delfos'] },
          },
          {
            label: 'Tiresias',
            heading: 'Sabe y calla',
            text: 'Al principio se resiste a hablar; presionado, dice lo que sabe.',
            map: { active: ['tebas'] },
          },
          {
            label: 'Yocasta',
            heading: 'Comprende antes',
            text: 'Intenta frenar las preguntas cuando entiende hacia dónde llevan.',
            map: { routes: ['layo'], active: ['tebas', 'cruce'] },
          },
          {
            label: 'Mensajero',
            heading: 'Quiere ayudar',
            text: 'Trae lo que cree una buena noticia y termina revelando la adopción.',
            map: { routes: ['mensajero'], active: ['citeron', 'corinto'] },
          },
          {
            label: 'Pastor',
            heading: 'Se resiste',
            text: 'No quiere hablar; amenazado, confirma el origen del niño.',
            map: { routes: ['pastor'], active: ['tebas', 'citeron'] },
          },
        ],
      },
      notes: {
        minutes: 1.25,
        say: [
          'La idea es no poner etiquetas sin más, sino mostrar qué hace cada uno. El mapa marca dónde actúa cada personaje.',
          '«Edipo»: su insistencia cumple un deber público, salvar Tebas, pero también lo lleva a acusar sin pruebas. Llamarlo soberbio es una lectura posible y discutible: no explica sola la tragedia.',
          '«Creonte»: pide ser escuchado antes de ser condenado. «Tiresias»: sabe la verdad y al principio no quiere decirla.',
          '«Yocasta»: cuando comprende el alcance de las preguntas, intenta detenerlas. Decir que lo hace para proteger la estabilidad política sería una inferencia nuestra, no algo que diga la obra.',
          '«Mensajero» y «Pastor»: los dos testigos que, sin quererlo, cierran el círculo.',
        ],
        bridge: 'Estos personajes ven y saben cosas distintas. De eso trata la siguiente pantalla.',
      },
      refs: [1],
    },
    {
      id: 'conceptos',
      aspect: 'analisis',
      title: 'Ver, saber y responder',
      lead: 'Tiresias carece de vista y sabe. Edipo ve y tarda en comprender.',
      map: { focus: LOOP_PLACES },
      interaction: {
        type: 'tabs',
        label: 'Conceptos de la tragedia',
        items: [
          {
            label: 'Ironía trágica',
            text: 'El público sabe más que el personaje: la maldición de Edipo alcanza a quien la pronuncia.',
            map: { focus: ['tebas', 'delfos'], active: ['tebas'], card: card('tiresias', 'tebas') },
          },
          {
            label: 'Peripecia',
            text: 'Un giro al contrario: el mensaje que debía tranquilizar a Edipo invierte su efecto.',
            map: { routes: ['mensajero'], active: ['corinto'], card: card('testigos', 'corinto', 'Corinto · el mensajero') },
          },
          {
            label: 'Anagnórisis',
            text: 'El reconocimiento: gracias al pastor, Edipo descubre quién es.',
            map: { routes: LOOP, active: ['tebas'], card: card('mascara', 'tebas') },
          },
        ],
      },
      notes: {
        minutes: 1.25,
        say: [
          'Peripecia y anagnórisis son términos de la Poética de Aristóteles, que usa justamente Edipo rey como ejemplo. «Ironía trágica» es un término crítico posterior.',
          '«Ironía trágica»: cuando Edipo maldice al asesino, el público intuye que se maldice a sí mismo.',
          '«Peripecia»: el mensajero de Corinto viene a quitarle un miedo y le revela algo peor.',
          '«Anagnórisis»: el paso de la ignorancia al conocimiento; con el pastor, Edipo reconoce quién es y el círculo del mapa se completa.',
          'Aristóteles relaciona la tragedia con la compasión, el temor y la catarsis; qué significa exactamente la catarsis se sigue discutiendo.',
        ],
        ask: '«¿En qué momento es responsable Edipo de cómo trata a los demás?»',
        bridge: 'La historia de Edipo no terminó con Sófocles. Veamos hacia dónde siguió.',
      },
      refs: [1, 6],
    },
    {
      id: 'lecturas',
      aspect: 'intertextualidad',
      title: 'Tres maneras de leer después de Sófocles',
      lead: 'No es lo mismo compartir un mito, parecerse o ser leído por otro autor.',
      map: { focus: LOOP_PLACES },
      interaction: {
        type: 'tabs',
        label: 'Elegir lectura',
        items: [
          {
            label: 'Antígona',
            heading: 'Parentesco mítico',
            text: 'La hija de Edipo sepulta a su hermano y enfrenta a la familia con el poder.',
            map: { focus: ['tebas', 'citeron'], active: ['tebas'], card: card('antigona', 'tebas', 'Tebas · la generación siguiente') },
          },
          {
            label: 'Edipo en Colono',
            heading: 'El mismo mito, otra obra',
            text: 'En otra tragedia, Edipo llega ciego y desterrado a Colono, junto a Atenas.',
            map: { focus: ['tebas', 'colono'], travel: ['colono'], active: ['colono'], card: card('colono', 'colono') },
          },
          {
            label: 'La vida es sueño',
            heading: 'Comparación',
            text: 'Una predicción encierra a Segismundo, pero sus decisiones cambian el final.',
            map: { card: card('segismundo', null, 'Fuera del mapa · Polonia, en la obra de Calderón') },
          },
          {
            label: 'Freud y Hamlet',
            heading: 'Recepción',
            text: 'Un lector moderno relaciona dos tragedias, Edipo rey y Hamlet, desde su propia teoría.',
            map: { card: card('hamlet', null, 'Fuera del mapa · Viena, 1900, y la Dinamarca de Hamlet') },
          },
        ],
      },
      notes: {
        minutes: 1.5,
        say: [
          'Tres relaciones distintas con la obra: parentesco, comparación y recepción.',
          '«Antígona»: Sófocles la compuso por separado, pero pertenece al mismo ciclo mítico tebano. La hija de Edipo decide sepultar a su hermano Polinices contra la orden del poder.',
          '«Edipo en Colono»: otra tragedia de Sófocles, también compuesta por separado. Ahí Edipo, ciego y desterrado, llega a Colono, el pueblo natal del autor. En Edipo rey ese viaje no ocurre: solo se pide.',
          '«La vida es sueño»: en la obra de Calderón, el rey Basilio encierra a su hijo Segismundo por un pronóstico astrológico. A diferencia de Edipo, el desenlace deja margen a la elección moral.',
          '«Freud y Hamlet»: en La interpretación de los sueños, Freud relaciona expresamente ambas obras. El complejo de Edipo pertenece a la lectura psicoanalítica moderna: no describe la intención de Sófocles ni es una ley psicológica demostrada. Hamlet también investiga la muerte de un rey; la semejanza no prueba dependencia directa.',
        ],
        bridge: 'Y hoy, ¿qué nos dice esta historia? Pensemos en un caso.',
      },
      refs: [1, 5, 8, 9],
    },
    {
      id: 'actualidad',
      aspect: 'intertextualidad',
      title: '¿Quién debe investigar?',
      lead: 'Una institución descubre que su director podría estar implicado en la crisis que él investiga.',
      question: '¿Quién debería dirigir la investigación?',
      map: { focus: LOOP_PLACES, routes: LOOP, active: ['tebas'], dim: true },
      interaction: {
        type: 'steps',
        label: 'Volver a la obra',
        items: [
          {
            label: 'Volver a Tebas',
            text: 'Edipo escucha al pastor, pero antes acusa a Creonte.',
            map: { focus: ['tebas', 'citeron', 'delfos'], dim: false, card: card('testigos', 'tebas') },
          },
          {
            label: 'El final',
            text: 'Edipo pide el destierro, pero la obra no lo ejecuta en escena.',
            map: { focus: ['tebas'], travel: ['salida'], dim: false, card: card('broches', 'tebas') },
          },
        ],
      },
      notes: {
        minutes: 1.5,
        say: [
          'Aclarar que es un caso hipotético: no se refiere a ninguna institución real. Funciona como analogía de una crisis de liderazgo.',
          'Hacer la pregunta y pedir dos o tres respuestas breves.',
          '«Volver a Tebas»: leer la frase y relacionarla con las respuestas.',
          '«Su insistencia permite conocer la verdad. Su poder también le permite intimidar a quienes deben contarla».',
          '«El final»: en el mapa, la flecha sale de Tebas y no llega a ningún lado. Edipo pide ser desterrado, pero la obra no muestra el destierro: Creonte prefiere consultar al dios.',
          'Agradecer y abrir el espacio de preguntas.',
        ],
        ask: '«¿Quién debería dirigir la investigación?»',
        bridge: 'Las fuentes quedan en la última pantalla.',
      },
      refs: [1],
    },
    {
      id: 'fuentes',
      aspect: 'fuentes',
      layout: 'sources',
      title: 'Fuentes',
      lead: 'Texto de la tragedia, comentario filológico, contexto histórico y lecturas comparadas.',
      backTo: 'actualidad',
      credit:
        'Ilustraciones y mapa elaborados para esta exposición, inspirados en la cerámica griega de figuras rojas. No reproducen piezas arqueológicas; el mapa es aproximado.',
      map: { focus: LOOP_PLACES, routes: LOOP, dim: true },
      notes: {
        minutes: 0.25,
        say: [
          'Dejar esta pantalla visible durante las preguntas.',
          'Si preguntan por un dato, señalar la fuente correspondiente.',
        ],
      },
      refs: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    },
  ];

  var content = { aspects: aspects, sources: sources, slides: slides, timeline: timeline };

  if (typeof module === 'object' && module.exports) {
    module.exports = content;
  } else {
    root.EdipoContent = content;
  }
})(this);
