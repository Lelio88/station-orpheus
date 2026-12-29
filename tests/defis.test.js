/**
 * Les défis des tests de mémoire : deux par chapitre, bien formés, avec une réponse juste reconnue ;
 * et la campagne : examens blancs remis à plus tard, missions ajoutées sans faire reculer personne.
 * Lancer : node --test tests/*.test.js
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

globalThis.window = globalThis;
const load = (f) => require(path.join(__dirname, '..', 'js', f));
['engine/verdict-engine.js', 'data/codex.js', 'data/codex-final.js', 'data/dossiers.js', 'data/uml.js', 'data/uml-final.js', 'data/forge.js', 'data/forge-final.js', 'data/exams.js', 'data/exams-final.js', 'data/flashcards.js', 'data/flashcards-final.js', 'data/campaign.js', 'data/defis.js', 'engine/defis.js'].forEach(load);
const O = globalThis.ORPHEUS;
const D = O.defis;
const tous = O.data.codex.flatMap((c) => D.liste(c.id));
const reponse = (d) => ({ ligne: () => [d.faux], ordre: () => d.e.map((_, i) => i) }[d.f] || (() => d.c.map((c) => c[1])))();

test('chaque chapitre a deux défis, et aucun défi ne vise un chapitre inconnu', () => {
  O.data.codex.forEach((c) => assert.equal(D.liste(c.id).length, 2, c.id));
  Object.keys(O.data.defis).forEach((id) => assert.ok(O.data.codex.some((c) => c.id === id), id));
});

test('chaque défi est bien formé', () => tous.forEach((d) => {
  assert.ok(D.FORMES[d.f] && d.q && d.why, d.id);
  if (d.f === 'ligne') assert.ok(d.l[d.faux] && d.bon && d.l.length >= 4 && d.l.length <= 9, d.id);
  else if (d.f === 'ordre') assert.ok(d.e.length >= 4 && new Set(d.e).size === d.e.length, d.id);
  else {
    const noms = d.noms || d.p;
    d.c.forEach(([texte, k]) => assert.ok(texte && noms[k], d.id + ' : ' + texte));
    noms.forEach((n, k) => assert.ok(d.c.some((c) => c[1] === k), d.id + ' : case vide ' + n));
  }
}));

test('la bonne réponse est reconnue, une réponse changée ne l\'est pas', () => tous.forEach((d) => {
  const r = reponse(d);
  assert.ok(D.juste(d, r), d.id);
  const faux = d.f === 'ordre' ? [r[1], r[0], ...r.slice(2)] : [(r[0] + 1) % (d.l || d.noms || d.p).length, ...r.slice(1)];
  assert.ok(!D.juste(d, faux), d.id + ' : réponse fausse acceptée');
  assert.ok(D.solution(d).length > 5, d.id);
}));

test('les défis se glissent entre les questions, jamais en tête', () => {
  const l = D.glisser(['a', 'b', 'c', 'd', 'e', 'f'], tous.slice(0, 2));
  assert.equal(l.length, 8);
  assert.equal(l[0], 'a');
  assert.equal(l.filter((x) => typeof x === 'string').join(''), 'abcdef');
});

/** Campagne montée sur un faux stockage : ce qui dépend de l'affichage est neutre. */
function campagne(etat) {
  const state = { codex: {}, verdict: { dossiers: {}, vagues: 0 }, uml: { notation: {}, seq: {}, plans: {} }, forge: {}, flash: {}, exams: {}, story: { seen: {} }, ...etat };
  O.util = { h: () => ({}), p: () => ({}), pct: (x) => Math.round(x * 100) };
  O.arene = { annonce() {} };
  O.fx = { toast() {} };
  const suivre = [];
  O.store = { state, update(f) { f(state); suivre.forEach((g) => g()); }, onChange(g) { suivre.push(g); } };
  globalThis.document = { getElementById: () => ({ remove() {}, appendChild() {}, append() {}, set innerHTML(x) {} }), createElement: () => ({}), body: { appendChild() {} } };
  O.util.add = () => {};
  O.util.h = () => ({ addEventListener() {} });
  globalThis.location = { hash: '#hub' };
  globalThis.HashChangeEvent = class {};
  globalThis.dispatchEvent = () => {};
  delete require.cache[require.resolve(path.join(__dirname, '../js/core/campaign.js'))];
  load('core/campaign.js');
  O.campaign.start();
  return state;
}
const faites = (jusque) => Object.fromEntries(O.data.campaign.slice(0, O.data.campaign.findIndex((m) => m.id === jusque) + 1).filter((m) => !m.id.startsWith('r-vagues')).map((m) => [m.id, 1]));

test('une mission ajoutée avant la mission en cours ne fait reculer personne', () => {
  campagne({ campaign: { done: faites('c-evenements'), pending: [], remis: {}, init: true, version: 2 } });
  assert.equal(O.campaign.current().id, 'f-monitoring');
});

test('une mission ajoutée devant soi se présente bien', () => {
  campagne({ campaign: { done: faites('f-four'), pending: [], remis: {}, init: true, version: 2 } });
  assert.equal(O.campaign.current().id, 'r-vagues-2');
});

test('un examen blanc remis ouvre la suite, et sa transition attend la réussite', () => {
  const s = campagne({ campaign: { done: faites('r-A25'), pending: [], remis: {}, init: true, version: 2 } });
  assert.equal(O.campaign.current().id, 'x-A24');
  O.campaign.remettre(O.campaign.current());
  assert.equal(O.campaign.current().act, 2);
  assert.deepEqual(s.campaign.pending, []);
  O.store.update((x) => { x.exams['X-A24'] = [{ score: 15, max: 20 }]; });
  assert.deepEqual(s.campaign.pending, ['tr-saut']);
  assert.deepEqual(s.campaign.remis, {});
});
