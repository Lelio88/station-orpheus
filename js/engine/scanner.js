/**
 * scanner.js — Correcteur de la Forge : cherche dans un code Java ce que le barème attend.
 *
 * scanner(ex, source) → { ratio, resultats: [{ label, hint, ok }], pieges: [{ label, hint }] }
 * nomsAttendus(ex)    → noms que le scanner exige et que l'énoncé ne donne pas
 *
 * Un critère est une expression régulière `re`, ou une fonction `fn(source, corps)` quand il
 * faut regarder l'intérieur d'une méthode ; corps(nom) rend le code entre ses accolades.
 * Choix :
 *  - les noms libres ne comptent pas : `canon` ramène un attribut à son nom de référence, et une
 *    variable qui ne fait que recopier une dimension (int n = t.length) est remplacée par elle ;
 *  - un piège (boucle vide, borne <= length) plafonne le résultat sous le seuil de réussite :
 *    un code qui boucle à l'infini ne peut pas valoir 100 % ; un critère `cle` manqué fait de même.
 * Limite assumée : ce n'est pas un compilateur. L'écran propose donc aussi de valider soi-même
 * après comparaison avec le corrigé.
 * Invariant : le corrigé de chaque exercice obtient 1, sans piège (tests Node).
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  const PLAFOND = 0.65;
  const COND = '\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\)';
  const JAVA = new Set(('private public protected static final int long double void class extends implements abstract return new null boolean String interface while for if else do throw throws catch try '
    + 'Exception System out print println printf ln length add get iterator next size true false super this instanceof synchronized Thread start wait notify All notifyAll Math random max nextInt List ArrayList LinkedList Vector Stack '
    + 'Collection Set HashSet TreeSet LinkedHashSet Integer Object equals toString contains arraycopy offer poll remove isEmpty hasNext Iterator Queue run sleep InterruptedException Runnable Observable Observer update setChanged '
    + 'notifyObservers currentTimeMillis Long stream filter forEach Serializable transient close writeObject readObject IOException ClassNotFoundException compare Double copyOf changed ObjectOutputStream FileOutputStream ObjectInputStream '
    + 'FileInputStream setText addActionListener actionPerformed ActionEvent').split(' '));

  const PIEGES = [
    { label: 'Boucle vide', hint: 'Un point-virgule juste après la condition : le corps de la boucle est vide, le programme tourne sans rien faire.',
      vu: (s) => [...s.matchAll(new RegExp('\\b(?:while|for)\\s*' + COND + '\\s*;', 'g'))].some((m) => !/\}\s*$/.test(s.slice(0, m.index)) || !/\bdo\b/.test(s)) },
    { label: 'Borne dépassée', hint: '`<= length` lit une case de trop : ArrayIndexOutOfBoundsException. Écris `<`.',
      vu: (s) => /for\s*\([^;]*;[^;]*<=\s*[\w.[\]]+\.(length|size\s*\(\s*\))\s*;/.test(s) },
  ];

  const echapper = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const renommer = (s, de, vers) => (de === vers ? s : s.replace(new RegExp('\\b' + vers + '\\b', 'g'), vers + '_').replace(new RegExp('\\b' + echapper(de) + '\\b', 'g'), vers));

  /**
   * Retire les commentaires de fin de ligne, remplace les copies de dimensions, ramène les noms
   * libres à ceux du barème. Le texte d'un bloc de commentaire est gardé : la copie y met parfois du code.
   */
  function preparer(source, canon) {
    let s = source.replace(/\/\*|\*\//g, ' ').replace(/\/\/[^\n]*/g, '').replace(/[ \t]+/g, ' ');
    [...s.matchAll(/\b(?:final\s+)?int\s+(\w+)\s*=\s*(\w+(?:\s*\[\s*0\s*\])?\.length)\s*;/g)].forEach(([tout, nom, valeur]) => {
      s = s.replace(tout, ' ').replace(new RegExp('\\b' + nom + '\\b', 'g'), valeur);
    });
    (canon || []).forEach(([re, vers]) => { const m = s.match(new RegExp(re, 'i')); if (m) s = renommer(s, m[1], vers); });
    return s;
  }

  /** Code entre les accolades de la méthode ; chaîne vide si elle n'existe pas. */
  function corps(s, nom) {
    const m = s.match(new RegExp('\\b' + nom + '\\s*\\([^)]*\\)[^{;]*\\{'));
    if (!m) return '';
    let n = 1;
    let i = m.index + m[0].length;
    const debut = i;
    while (i < s.length && n) { if (s[i] === '{') n += 1; else if (s[i] === '}') n -= 1; i += 1; }
    return s.slice(debut, i - 1);
  }

  function scanner(ex, source) {
    const s = preparer(source, ex.canon);
    const resultats = ex.checks.map((c) => ({ label: c.label, hint: c.hint, cle: !!c.cle, ok: !!(c.fn ? c.fn(s, (nom) => corps(s, nom)) : new RegExp(c.re, 'i').test(s)) }));
    const pieges = PIEGES.filter((p) => p.vu(s)).map(({ label, hint }) => ({ label, hint }));
    const brut = resultats.filter((r) => r.ok).length / resultats.length;
    const bloque = pieges.length || resultats.some((r) => r.cle && !r.ok);
    return { ratio: bloque ? Math.min(PLAFOND, brut) : brut, resultats, pieges };
  }

  function nomsAttendus(ex) {
    const donne = JSON.stringify([ex.brief, ex.diagram || '']);
    const noms = new Set();
    ex.checks.forEach((c) => (c.re || '').replace(/\\[a-zA-Z]/g, ' ').replace(/\[[^\]]*\]/g, ' ').match(/[A-Za-z_éè]{2,}/g)?.forEach((n) => noms.add(n)));
    return [...noms].filter((n) => !JAVA.has(n) && !donne.includes(n));
  }

  O.scanner = { scanner, nomsAttendus, corps, preparer };
})(typeof window !== 'undefined' ? window : globalThis);
