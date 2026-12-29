/**
 * defis.js — Règles des défis (O.defis), sans affichage : ligne fautive, ordre, piles, matrice.
 *
 * Les défis sont écrits dans js/data/defis.js : O.data.defis = { chapitre: [défi…] }. Un défi porte `f` (sa forme),
 * `q` (la consigne) et `why` (l'explication), puis selon la forme :
 *   ligne   : `l` lignes, `faux` rang de la fautive, `bon` ce qu'il fallait écrire, `mono` si c'est du code
 *   ordre   : `e` étapes, écrites dans le bon ordre
 *   piles   : `p` noms des piles, `c` cartes [texte, pile] ou [texte, pile, indice]
 *   matrice : `noms` des quatre cases (haut gauche, haut droite, bas gauche, bas droite), `x` et `y`
 *             les deux valeurs de chaque axe, `c` comme pour les piles
 *
 * Choix : un défi entre dans la même file que les questions d'un test, avec un verdict juste ou faux.
 * Invariant : une réponse est toujours une liste (ligne choisie, étapes dans l'ordre, case de chaque carte).
 * Exemple : O.defis.juste(d, [2])
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  const FORMES = {
    ligne: { nom: 'La ligne fautive', aide: 'Touche la ligne qui ne va pas.', juste: (d, r) => r[0] === d.faux, solution: (d) => 'Ligne ' + (d.faux + 1) + '. Il fallait : ' + d.bon },
    ordre: { nom: "Dans l'ordre", aide: "Touche les étapes dans l'ordre. Touche une étape déjà placée pour la retirer.", juste: (d, r) => r.length === d.e.length && r.every((x, i) => x === i), solution: (d) => d.e.join(' → ') },
    piles: { nom: 'Le tri', aide: 'Range chaque carte dans sa pile.', juste: rangees, solution: (d) => range(d, d.p) },
    matrice: { nom: 'La matrice', aide: 'Place chaque carte dans sa case.', juste: rangees, solution: (d) => range(d, d.noms) },
  };
  function rangees(d, r) { return r.length === d.c.length && d.c.every((c, i) => r[i] === c[1]); }
  function range(d, noms) { return noms.map((n, k) => [n, d.c.filter((c) => c[1] === k).map((c) => c[0])]).filter(([, l]) => l.length).map(([n, l]) => n + ' : ' + l.join(', ')).join(' ; '); }

  /** Les défis d'un chapitre, chacun avec un identifiant stable. */
  const liste = (ch) => ((O.data.defis || {})[ch] || []).map((d, k) => ({ ...d, id: 'defi-' + ch + '-' + k, ch }));

  /** Répartit les défis entre les questions, sans jamais commencer par l'un d'eux. */
  function glisser(questions, defis) {
    const pas = (questions.length + defis.length) / (defis.length + 0.5);
    return defis.reduce((l, d, k) => { const i = Math.min(l.length, Math.max(1, Math.round(pas * (k + 0.75)))); return [...l.slice(0, i), d, ...l.slice(i)]; }, questions.slice());
  }

  const juste = (d, reponse) => FORMES[d.f].juste(d, reponse);
  const solution = (d) => FORMES[d.f].solution(d);
  O.defis = { FORMES, liste, glisser, juste, solution };
})(typeof window !== 'undefined' ? window : globalThis);
