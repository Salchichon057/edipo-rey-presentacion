/*
 * Illustrative map of central Greece for the presentation.
 * Coordinates are [longitude, latitude]; the coastline is simplified by hand
 * and only aims to be recognisable, not survey-accurate.
 * The world is 1600 x 900 map units (equirectangular, scaled by cos 38.2°).
 */
(function (root) {
  'use strict';

  var LON0 = 21.48;
  var LAT0 = 38.85;
  var SCALE = 666.7;
  var KX = Math.cos((38.2 * Math.PI) / 180);
  var WORLD = { width: 1600, height: 900 };

  function project(point) {
    var x = (point[0] - LON0) * KX * SCALE;
    var y = (LAT0 - point[1]) * SCALE;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  }

  var land = {
    mainland: [
      [20.9, 39.1], [22.75, 39.1], [22.72, 38.85], [22.8, 38.78], [22.92, 38.72], [23.02, 38.66],
      [23.12, 38.63], [23.22, 38.6], [23.29, 38.57], [23.38, 38.53], [23.45, 38.5], [23.52, 38.48],
      [23.58, 38.46], [23.6, 38.42], [23.65, 38.35], [23.76, 38.32], [23.88, 38.3], [23.96, 38.24],
      [24.02, 38.16], [24.02, 38.08], [24.01, 38.02], [24.04, 37.95], [24.04, 37.88], [24.06, 37.78],
      [24.06, 37.71], [24.03, 37.65], [23.96, 37.68], [23.94, 37.72], [23.85, 37.77], [23.78, 37.8],
      [23.74, 37.86], [23.68, 37.93], [23.62, 37.94], [23.57, 37.96], [23.54, 38.03], [23.45, 38.02],
      [23.36, 37.98], [23.2, 37.97], [23.1, 37.96], [23.01, 37.93], [22.99, 37.88], [23.03, 37.82],
      [23.1, 37.74], [23.16, 37.65], [23.3, 37.62], [23.38, 37.6], [23.42, 37.5], [23.35, 37.42],
      [23.22, 37.34], [23.08, 37.38], [22.98, 37.46], [22.9, 37.55], [22.8, 37.58], [22.74, 37.55],
      [22.72, 37.4], [22.75, 37.2], [21.65, 37.2], [21.4, 37.55], [21.32, 37.66], [21.12, 37.9],
      [21.25, 38.05], [21.38, 38.17], [21.55, 38.15], [21.73, 38.25], [21.79, 38.3], [21.9, 38.28],
      [22.08, 38.25], [22.2, 38.2], [22.32, 38.16], [22.45, 38.13], [22.63, 38.08], [22.75, 38.01],
      [22.85, 37.96], [22.93, 37.94], [22.97, 37.97], [22.94, 38.01], [22.86, 38.03], [22.92, 38.06],
      [23.0, 38.08], [23.1, 38.1], [23.18, 38.13], [23.22, 38.16], [23.12, 38.19], [23.02, 38.21],
      [22.95, 38.24], [22.85, 38.3], [22.75, 38.33], [22.67, 38.36], [22.63, 38.38], [22.55, 38.4],
      [22.47, 38.44], [22.42, 38.43], [22.38, 38.38], [22.2, 38.37], [22.0, 38.36], [21.83, 38.39],
      [21.77, 38.33], [21.65, 38.35], [21.45, 38.37], [21.1, 38.42], [20.95, 38.6],
    ],
    euboea: [
      [23.02, 39.1], [23.1, 38.85], [23.25, 38.78], [23.33, 38.74], [23.4, 38.66], [23.48, 38.58],
      [23.55, 38.52], [23.62, 38.47], [23.66, 38.42], [23.78, 38.39], [23.9, 38.38], [24.05, 38.36],
      [24.2, 38.25], [24.35, 38.13], [24.45, 38.02], [24.6, 38.15], [24.5, 38.28], [24.38, 38.4],
      [24.22, 38.55], [24.12, 38.64], [23.98, 38.78], [23.8, 38.92], [23.6, 39.05], [23.45, 39.1],
    ],
    salamis: [[23.4, 37.97], [23.47, 37.99], [23.53, 37.96], [23.55, 37.91], [23.5, 37.86], [23.43, 37.88], [23.38, 37.92]],
    aegina: [[23.42, 37.78], [23.5, 37.77], [23.54, 37.72], [23.48, 37.68], [23.41, 37.7], [23.39, 37.74]],
  };

  var places = {
    tebas: { name: 'Tebas', at: [23.32, 38.32], label: 'right' },
    delfos: { name: 'Delfos', at: [22.5, 38.48], label: 'left' },
    cruce: { name: 'Cruce de tres caminos', at: [22.68, 38.45], label: 'below' },
    citeron: { name: 'Monte Citerón', short: 'Citerón', at: [23.25, 38.19], label: 'right', kind: 'mountain' },
    corinto: { name: 'Corinto', at: [22.88, 37.91], label: 'below' },
    atenas: { name: 'Atenas', at: [23.73, 37.97], label: 'right' },
    colono: { name: 'Colono', at: [23.7, 38.01], label: 'left' },
  };

  /*
   * Routes go from a place to a place (or to a loose end) through waypoints.
   * tone: 'edipo' is Oedipus' own path; 'other' is someone else's.
   * kind: 'land', 'sea' (dotted), 'other-play' (dashed), 'sight' (dotted), 'request' (fades out).
   */
  var routes = {
    pastor: { from: 'tebas', to: 'citeron', via: [[23.3, 38.26]], who: 'Pastor', tone: 'edipo', kind: 'land' },
    mensajero: {
      from: 'citeron',
      to: 'corinto',
      via: [[23.18, 38.08], [23.08, 38.01], [22.99, 37.935]],
      who: 'Mensajero',
      tone: 'edipo',
      kind: 'land',
    },
    oraculo: { from: 'corinto', to: 'delfos', via: [[22.75, 38.1], [22.55, 38.3], [22.47, 38.43]], who: 'Edipo', tone: 'edipo', kind: 'sea' },
    huida: { from: 'delfos', to: 'cruce', via: [[22.6, 38.47]], who: 'Edipo', tone: 'edipo', kind: 'land' },
    llegada: { from: 'cruce', to: 'tebas', via: [[22.87, 38.43], [23.1, 38.365]], who: 'Edipo', tone: 'edipo', kind: 'land' },
    layo: { from: 'tebas', to: 'cruce', via: [[23.1, 38.395], [22.87, 38.455]], who: 'Layo', tone: 'other', kind: 'land' },
    creonte: { from: 'tebas', to: 'delfos', via: [[23.1, 38.38], [22.87, 38.44], [22.68, 38.45], [22.6, 38.47]], who: 'Creonte', tone: 'other', kind: 'land' },
    colono: { from: 'tebas', to: 'colono', via: [[23.4, 38.2], [23.52, 38.1], [23.62, 38.04]], who: 'Edipo', tone: 'edipo', kind: 'other-play' },
    mirada: { from: 'atenas', to: 'tebas', via: [], who: null, tone: 'other', kind: 'sight' },
    salida: { from: 'tebas', end: [23.56, 38.43], via: [[23.44, 38.35]], who: null, tone: 'edipo', kind: 'request' },
  };

  var loop = ['pastor', 'mensajero', 'oraculo', 'huida', 'llegada'];

  var numbering = {
    chronology: { pastor: 1, mensajero: 2, oraculo: 3, huida: 4, layo: 4, llegada: 5 },
    discovery: { llegada: 1, layo: 2, oraculo: 3, huida: 3, mensajero: 4, pastor: 5 },
  };

  var labels = [
    { text: 'Golfo de Corinto', at: [22.2, 38.27], kind: 'sea' },
    { text: 'Golfo Sarónico', at: [23.28, 37.8], kind: 'sea' },
    { text: 'Mar Egeo', at: [24.35, 37.75], kind: 'sea' },
    { text: 'Beocia', at: [23.05, 38.53], kind: 'region' },
    { text: 'Fócide', at: [22.42, 38.62], kind: 'region' },
    { text: 'Ática', at: [23.85, 38.12], kind: 'region' },
    { text: 'Peloponeso', at: [22.25, 37.68], kind: 'region' },
    { text: 'Parnaso', at: [22.62, 38.56], kind: 'mountain' },
  ];

  function pointInPolygon(point, polygon) {
    var inside = false;
    for (var i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
      var a = polygon[i];
      var b = polygon[j];
      var crosses = a[1] > point[1] !== b[1] > point[1];
      if (crosses && point[0] < ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }

  function onLand(point) {
    return Object.keys(land).some(function (name) {
      return pointInPolygon(point, land[name]);
    });
  }

  function routePoints(id) {
    var route = routes[id];
    var end = route.to ? places[route.to].at : route.end;
    return [places[route.from].at].concat(route.via, [end]);
  }

  /* Catmull-Rom spline through projected points, as an SVG path. */
  function smoothPath(points, closed) {
    var p = points.map(project);
    var n = p.length;
    if (n < 2) return '';
    function at(i) {
      if (closed) return p[(i + n) % n];
      return p[Math.max(0, Math.min(n - 1, i))];
    }
    var d = 'M' + p[0][0] + ' ' + p[0][1];
    var segments = closed ? n : n - 1;
    for (var i = 0; i < segments; i += 1) {
      var p0 = at(i - 1);
      var p1 = at(i);
      var p2 = at(i + 1);
      var p3 = at(i + 2);
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ' C' + round(c1[0]) + ' ' + round(c1[1]) + ' ' + round(c2[0]) + ' ' + round(c2[1]) + ' ' + p2[0] + ' ' + p2[1];
    }
    return closed ? d + 'Z' : d;
  }

  function round(value) {
    return Math.round(value * 10) / 10;
  }

  var api = {
    WORLD: WORLD,
    project: project,
    land: land,
    places: places,
    routes: routes,
    loop: loop,
    numbering: numbering,
    labels: labels,
    onLand: onLand,
    routePoints: routePoints,
    smoothPath: smoothPath,
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.EdipoMap = api;
  }
})(this);
