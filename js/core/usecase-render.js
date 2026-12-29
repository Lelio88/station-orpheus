/**
 * usecase-render.js — Dessine un diagramme de cas d'utilisation en SVG.
 *
 * Format : { system: 'nom', actors: [{ id, name, x, y }], cases: [{ id, name, x, y }],
 *   edges: [{ from, to, kind: 'assoc'|'include'|'extend'|'gener' }] }.
 *   x, y = centre de l'ellipse (cas) ou du bonhomme (acteur). `\n` coupe un nom.
 *
 * Choix non évidents :
 *  - le rectangle du système est calculé autour des cas : un acteur placé
 *    trop près d'un cas se retrouverait dedans, laisser 120 px de marge ;
 *  - O.uml.render délègue ici tout diagramme qui a `cases` : les écrans (plans,
 *    sujets, chapitres) n'ont pas à connaître le type de diagramme.
 * Invariant : include va du cas de base vers le cas inclus, extend de
 * l'extension vers le cas de base (le sens est celui de `from` → `to`).
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  const NS = 'http://www.w3.org/2000/svg';
  const CHAR = 7.3;
  const LINE = 16;
  const PAD = 26;

  function el(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function measure(c) {
    const lines = c.name.split('\n');
    const longest = Math.max(...lines.map((l) => l.length));
    return { ...c, lines, rx: Math.max(62, longest * CHAR / 2 + 20), ry: 16 + lines.length * LINE / 2 };
  }

  /** Point du contour de n dans la direction de (tx, ty). */
  function border(n, tx, ty) {
    const dx = tx - n.x;
    const dy = ty - n.y;
    if (n.rx) {
      const k = 1 / Math.sqrt((dx / n.rx) ** 2 + (dy / n.ry) ** 2);
      return { x: n.x + dx * k, y: n.y + dy * k };
    }
    const d = Math.hypot(dx, dy) || 1;
    return { x: n.x + dx / d * 26, y: n.y + dy / d * 26 };
  }

  function actor(svg, a) {
    const g = el('g', { class: 'uc-actor' });
    g.appendChild(el('circle', { cx: a.x, cy: a.y - 22, r: 8 }));
    g.appendChild(el('path', { d: `M${a.x} ${a.y - 14}V${a.y + 8}M${a.x - 14} ${a.y - 5}H${a.x + 14}M${a.x} ${a.y + 8}L${a.x - 11} ${a.y + 26}M${a.x} ${a.y + 8}L${a.x + 11} ${a.y + 26}` }));
    svg.appendChild(g);
    a.name.split('\n').forEach((t, i) => svg.appendChild(el('text', { class: 'uml-title', x: a.x, y: a.y + 44 + i * LINE, 'text-anchor': 'middle' }, t)));
  }

  function useCase(svg, c) {
    svg.appendChild(el('ellipse', { class: 'uml-box', cx: c.x, cy: c.y, rx: c.rx, ry: c.ry }));
    c.lines.forEach((t, i) => svg.appendChild(el('text', { class: 'uml-member', x: c.x, y: c.y + 4 + (i - (c.lines.length - 1) / 2) * LINE, 'text-anchor': 'middle' }, t)));
  }

  function edge(lines, labels, e, nodes) {
    const a = nodes[e.from];
    const b = nodes[e.to];
    const p = border(a, b.x, b.y);
    const q = border(b, a.x, a.y);
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    const ux = (q.x - p.x) / len;
    const uy = (q.y - p.y) / len;
    const dashed = e.kind === 'include' || e.kind === 'extend';
    const back = (l, w) => [q.x - ux * l - uy * w, q.y - uy * l + ux * w];
    const end = e.kind === 'gener' ? { x: q.x - ux * 14, y: q.y - uy * 14 } : q;
    lines.appendChild(el('line', { class: 'uml-edge' + (dashed ? ' dashed' : ''), x1: p.x, y1: p.y, x2: end.x, y2: end.y }));
    if (e.kind === 'gener') lines.appendChild(el('polygon', { class: 'uml-head-open', points: [q.x, q.y, ...back(14, 8), ...back(14, -8)].join(',') }));
    if (!dashed) return;
    lines.appendChild(el('polyline', { class: 'uml-edge', points: [...back(11, 6), q.x, q.y, ...back(11, -6)].join(',') }));
    const mx = (p.x + q.x) / 2;
    const my = (p.y + q.y) / 2;
    const text = '«' + e.kind + '»';
    const w = text.length * CHAR + 6;
    labels.appendChild(el('rect', { class: 'uc-label-bg', x: mx - w / 2, y: my - 9, width: w, height: 17 }));
    labels.appendChild(el('text', { class: 'uml-label', x: mx, y: my + 4, 'text-anchor': 'middle' }, text));
  }

  function render(d) {
    const cases = d.cases.map(measure);
    const nodes = Object.fromEntries(cases.concat(d.actors).map((n) => [n.id, n]));
    const x0 = Math.min(...cases.map((c) => c.x - c.rx)) - PAD;
    const y0 = Math.min(...cases.map((c) => c.y - c.ry)) - PAD - 20;
    const x1 = Math.max(...cases.map((c) => c.x + c.rx)) + PAD;
    const y1 = Math.max(...cases.map((c) => c.y + c.ry)) + PAD;
    const half = (a) => Math.max(...a.name.split('\n').map((l) => l.length)) * CHAR / 2 + 8;
    const left = Math.min(x0, ...d.actors.map((a) => a.x - half(a))) - 10;
    const right = Math.max(x1, ...d.actors.map((a) => a.x + half(a))) + 10;
    const top = Math.min(y0, ...d.actors.map((a) => a.y - 34)) - 10;
    const bottom = Math.max(y1, ...d.actors.map((a) => a.y + 66)) + 10;
    const W = right - left;
    const H = bottom - top;
    const svg = el('svg', { viewBox: [left, top, W, H].join(' '), width: W, height: H, role: 'img', 'aria-label': 'Diagramme de cas d\'utilisation : ' + d.system });
    svg.appendChild(el('rect', { class: 'uc-system', x: x0, y: y0, width: x1 - x0, height: y1 - y0 }));
    svg.appendChild(el('text', { class: 'uml-title', x: (x0 + x1) / 2, y: y0 + 20, 'text-anchor': 'middle' }, d.system));
    const lines = svg.appendChild(el('g'));
    const shapes = svg.appendChild(el('g'));
    const labels = svg.appendChild(el('g'));
    d.edges.forEach((e) => edge(lines, labels, e, nodes));
    cases.forEach((c) => useCase(shapes, c));
    d.actors.forEach((a) => actor(shapes, a));
    const wrap = document.createElement('div');
    wrap.className = 'uml-wrap';
    wrap.appendChild(svg);
    return wrap;
  }

  O.usecase = { render };
})(window);
