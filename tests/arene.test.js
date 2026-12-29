/** arene.test.js — Les décors, ambiances et bruitages demandés par la station existent bien. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const lire = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const mots = (s, re) => [...s.matchAll(re)].map((m) => m[1]);

const son = lire('js/core/son.js');
const LIEUX = mots(son, /^ {6}(\w+): \(\) =>/gm);
const SONS = mots(son, /^ {4}(\w+): \((?:n)?\) =>/gm);

test('chaque module a une ambiance que la table de mixage connaît', () => {
  const ligne = lire('js/app.js').match(/const AMBIANCES = \{([^}]*)\}/)[1];
  const voulues = mots(ligne, /: '(\w+)'/g).concat('combat');
  assert.ok(voulues.length > 5);
  voulues.forEach((a) => assert.ok(LIEUX.includes(a), a));
});

test('chaque bruitage appelé existe', () => {
  const source = ['js/core/fx.js', 'js/core/arene.js', 'js/core/son.js'].map(lire).join('\n');
  const appels = mots(source, /(?:O\.son\.)?jouer\('(\w+)'/g);
  assert.ok(appels.length > 5);
  appels.forEach((a) => assert.ok(SONS.includes(a), a));
});

test('chaque décor de module est un plan de cinématique existant', () => {
  const plans = mots(lire('js/core/cinema-shots.js'), /^ {2}shots\.(\w+) =/gm);
  const voulus = mots(lire('js/core/arene.js'), /: \['(\w+)', \(\) =>/g);
  assert.ok(voulus.length >= 9);
  voulus.forEach((d) => assert.ok(plans.includes(d), d));
});
