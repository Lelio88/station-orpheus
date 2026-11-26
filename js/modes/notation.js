/**
 * notation.js — Rendu de la leçon de notation UML (dictionnaire visuel et
 * pièges), utilisé par l'onglet « Apprendre la notation » du Bureau des plans.
 * L'entraînement « Reconnais la flèche » est joué par la série de QCM de plans.js.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  const { h, p, code, callout } = O.util;

  function entryCard(e) {
    return h('article', { class: 'panel', id: 'notation-' + e.id },
      h('span', { class: 'eyebrow' }, e.group),
      h('h3', null, e.title),
      O.uml.render(e.d),
      h('ul', { class: 'prose' }, e.meaning.map((m) => h('li', { html: O.util.rich(m) }))),
      h('span', { class: 'eyebrow' }, 'En Java'),
      code(e.java),
      callout('', 'Dans l\'énoncé, ça ressemble à', e.cue),
      callout('trap', 'Piège', e.trap));
  }

  // Récapitulatif des relations : chaque ligne montre la flèche dessinée,
  // avec le rôle de chaque extrémité (le losange côté tout, le triangle côté mère).
  const RELATIONS = [
    ['Dépendance', 'dep', 'classe', 'utilisée', 'pointillé', '« utilise ponctuellement » (paramètre)'],
    ['Association', 'navig', 'classe', 'attribut', 'plein', '« a un » (attribut) ; flèche facultative'],
    ['Agrégation', 'aggr', 'tout', 'partie', 'plein', 'partage possible, vies indépendantes'],
    ['Composition', 'comp', 'tout', 'partie', 'plein', 'pas de partage, vies liées'],
    ['Héritage', 'inherit', 'fille', 'mère', 'plein', '« est un » (extends)'],
    ['Réalisation', 'realize', 'classe', 'interface', 'pointillé', '« implémente » (implements)'],
  ];

  function relationsTable() {
    return h('div', { class: 'table-wrap' }, h('table', null,
      h('thead', null, h('tr', null, ['Relation', 'Dessin', 'Trait', 'Sens'].map((c) => h('th', null, c)))),
      h('tbody', null, RELATIONS.map(([name, kind, left, right, trait, sens]) => h('tr', null,
        h('td', null, name), h('td', null, O.uml.glyph(kind, left, right)), h('td', null, trait), h('td', null, sens))))));
  }

  function dictionary(mount) {
    const L = O.data.umlLessons;
    const groups = [...new Set(L.entries.map((e) => e.group))];
    const M = L.multiplicities;
    O.util.add(mount, 
      O.ui.vega(['Commence ici. Chaque élément de notation est dessiné, traduit en Java, et relié aux mots de l\'énoncé qui doivent t\'y faire penser.', 'Ordre conseillé : les classes, puis les relations de la plus faible à la plus forte, puis les multiplicités. Ensuite, l\'onglet « Entraînement » vérifie que tu reconnais chaque dessin.']),
      h('nav', { class: 'row', 'aria-label': 'Sommaire de la notation' },
        L.entries.map((e) => h('a', { class: 'tag vega', href: '#', onclick: (ev) => { ev.preventDefault(); document.getElementById('notation-' + e.id).scrollIntoView({ behavior: 'smooth' }); } }, e.title)),
        h('a', { class: 'tag sodium', href: '#', onclick: (ev) => { ev.preventDefault(); document.getElementById('notation-mult').scrollIntoView({ behavior: 'smooth' }); } }, 'Multiplicités')));
    groups.forEach((g) => {
      O.util.add(mount, h('h2', null, g));
      if (g === 'Les relations') {
        O.util.add(mount, relationsTable());
      }
      L.entries.filter((e) => e.group === g).forEach((e) => O.util.add(mount, entryCard(e)));
    });
    O.util.add(mount, h('h2', null, 'Les multiplicités'),
      h('article', { class: 'panel', id: 'notation-mult' },
        O.uml.render(M.d),
        h('ul', { class: 'prose' }, M.howto.map((m) => h('li', { html: O.util.rich(m) }))),
        O.ui.table(['Notation', 'Sens', 'Exemple tiré des sujets'], M.rows)));
  }

  function traps(mount) {
    O.util.add(mount, O.ui.vega('Les erreurs de notation les plus fréquentes. Relis cette liste juste avant de rendre ta copie.'),
      h('div', { class: 'stack' }, O.data.umlLessons.traps.map((t, i) => callout('trap', (i + 1) + '. ' + t.t, t.s))));
  }

  O.notation = { dictionary, traps };
})(window);
