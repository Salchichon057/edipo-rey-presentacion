# Edipo rey · presentación interactiva

Exposición escolar de 10–15 minutos sobre *Edipo rey*, de Sófocles. Toda la presentación ocurre sobre un mapa ilustrado de Grecia central: cada paso dibuja quién viajó, desde dónde y hacia dónde. La investigación de Edipo recorre su propia vida en sentido inverso.

## Cómo abrirla

Haz doble clic en `index.html`. No necesita internet, servidor ni instalación: funciona desde el disco (`file://`) en un navegador actualizado (Chrome, Edge o Firefox).

## Controles

| Acción | Teclado | Pantalla |
|---|---|---|
| Pantalla siguiente / anterior | → / ← o Av Pág / Re Pág | Siguiente / Anterior |
| Primera / última pantalla | Inicio / Fin | Índice |
| Revelar un paso o cambiar de pestaña | Tab hasta el botón, luego Enter | Botones del panel de texto |
| Notas del expositor | Escape las cierra | Notas |
| Ir a cualquier pantalla | | Índice |

Cada botón del panel revela un paso o un recorrido del mapa y nunca pasa solo a la pantalla siguiente. Al volver a una pantalla se empieza desde el primer paso.

**Guía impresa:** imprime la página (Ctrl + P). Se imprime una guía con el texto de cada pantalla, sus botones y lo que hay que decir, con el tiempo acumulado.

## Recorrido

13 pantallas, unos 13–14 minutos según las notas:

1. Portada: el viaje de Edipo como un círculo que empieza y termina en Tebas.
2. Contexto: Atenas mira a Tebas, con una línea de tiempo del siglo V a. C.
3. Sófocles y la escena.
4. La ciudad pide ayuda: Creonte viaja a Delfos.
5. Una acusación incómoda: Tiresias.
6. El cruce de caminos: los recorridos de Layo y de Edipo se encuentran.
7. Los dos testigos: el mensajero y el pastor cierran el círculo.
8. Estructura: los mismos recorridos numerados en el orden de los hechos y en el orden en que se descubren.
9. Quién es quién: dónde actúa cada personaje.
10. Ironía trágica, peripecia y anagnórisis.
11. Lecturas posteriores: *Antígona*, *Edipo en Colono*, *La vida es sueño*, Freud y *Hamlet*.
12. Actualidad: ¿quién debe investigar? El destierro se pide, pero no se ejecuta.
13. Fuentes.

## Editar el contenido

- **Textos, pasos, escenas del mapa y notas:** `slides.js`. Cada pantalla declara su escena (`map`): lugares enfocados, recorridos, el recorrido que se anima y la ilustración. Los pasos acumulan lo revelado; las pestañas muestran solo la elegida.
- **Lugares y recorridos:** `map.js` (coordenadas reales aproximadas, en grados).
- **Diseño:** `styles.css`. **Comportamiento:** `app.js` (controlador y vista) y `map-view.js` (mapa).
- **Guía del presentador (PDF):** `odd/guide/build-guide.cjs`; los pasos para generarla están en `odd/guide/README.md`.
- **Pruebas:** `npm test` (Node 22 o superior, sin dependencias). Comprueban el contenido, el controlador, las escenas y que los lugares caigan en tierra.

## Créditos

- Contenido basado en el SDD de `docs/SDD_Edipo_rey.md` y en las fuentes de la última pantalla.
- Ilustraciones generadas con ChatGPT a partir de instrucciones propias, inspiradas en la cerámica griega de figuras rojas. No reproducen piezas arqueológicas.
- Mapa dibujado en SVG a partir de coordenadas aproximadas (`map.js`).
- Animación: [GSAP](https://gsap.com) 3.15.1 (núcleo, MotionPathPlugin y DrawSVGPlugin), incluido sin cambios en `vendor/gsap/` bajo la [licencia estándar gratuita de GreenSock](https://gsap.com/standard-license).
