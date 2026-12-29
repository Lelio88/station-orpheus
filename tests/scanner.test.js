/**
 * scanner.test.js — Le correcteur de la Forge accepte une copie juste écrite autrement
 * et ne donne jamais la réussite (70 %) à une copie qui contient une vraie erreur.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
globalThis.window = globalThis;
['engine/scanner.js', 'data/forge.js', 'data/forge-final.js'].forEach((f) => require(path.join(__dirname, '..', 'js', f)));
const O = globalThis.ORPHEUS;
const note = (id, src) => O.scanner.scanner(O.data.forge.find((x) => x.id === id), src);
const REUSSITE = 0.7;

const MATRICE = (init, borne) => `int[][] tab1; int[][] tab2; int lignes = tab1.length; int commun = tab1[0].length;
if (commun != tab2.length) { System.out.println("non"); return; }
int[][] tab3 = new int[lignes][tab2[0].length];
for (int a = 0; a ${borne} tab1.length; a++) for (int b = 0; b < tab2[0].length; b++) { ${init} for (int c = 0; c < commun; c++) s += tab1[a][c] * tab2[c][b]; tab3[a][b] = s; }
for (int a = 0; a < lignes; a++) { for (int b = 0; b < 3; b++) System.out.print(tab3[a][b] + " "); System.out.println(); }`;

test('matrice : noms d\'indices et dimensions libres', () => assert.equal(note('matrice', MATRICE('int s = 0;', '<')).ratio, 1));
test('matrice : somme jamais remise à zéro', () => assert.ok(note('matrice', 'int s = 0; ' + MATRICE('', '<')).ratio < REUSSITE));
test('matrice : borne <= length', () => {
  const r = note('matrice', MATRICE('int s = 0;', '<='));
  assert.ok(r.ratio < REUSSITE);
  assert.equal(r.pieges[0].label, 'Borne dépassée');
});

const CERCLE = (corps) => `public class Cercle { private double centreX; private double centreY; private double rayon;
public Cercle(double x, double y, double r) { this.centreX = x; this.centreY = y; this.rayon = r; }
public String toString() { return "" + centreX + centreY + rayon; }
public boolean equals(Object o) { if (o instanceof Cercle) { Cercle c = (Cercle) o; return ${corps}; } return false; } }`;

test('equals : les trois attributs comptent', () => {
  assert.equal(note('equals', CERCLE('centreX == c.centreX && centreY == c.centreY && rayon == c.rayon')).ratio, 1);
  assert.equal(note('equals', CERCLE('Double.compare(centreX, c.centreX) == 0 && centreY == c.getCentreY() && c.rayon == rayon')).ratio, 1);
  assert.ok(note('equals', CERCLE('rayon == c.rayon')).ratio < REUSSITE);
});

const FOUR = (depot, retrait) => `public class Four { private Pizza contenu; private int aCuire; private int pretes;
public Four() { this.aCuire = 3; }
public synchronized void deposerPizza(String c, Pizza p) throws InterruptedException { ${depot} }
public synchronized Pizza retirerPizza(String s) throws InterruptedException { ${retrait} } }`;
const RETRAIT = 'while (contenu == null) wait(); Pizza r = contenu; contenu = null; pretes++; notifyAll(); return r;';

test('four : attribut au nom libre, attente et réveil dans l\'ordre', () => {
  assert.equal(note('four', FOUR('while (this.contenu != null) { wait(); } this.contenu = p; notifyAll();', RETRAIT)).ratio, 1);
  assert.ok(note('four', FOUR('while (contenu != null); contenu = p; notifyAll();', RETRAIT)).ratio < REUSSITE, 'boucle vide');
  assert.ok(note('four', FOUR('while (contenu != null) wait(); notifyAll(); contenu = p;', RETRAIT)).ratio < REUSSITE, 'réveil avant le changement');
});

test('une copie vide vaut zéro partout', () => O.data.forge.forEach((ex) => assert.equal(O.scanner.scanner(ex, '').ratio, 0, ex.id)));
