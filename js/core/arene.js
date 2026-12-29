/**
 * arene.js — Les combats et les décors de la station (O.arene).
 *
 *   combat({ nom, plan, pv, vies })  : bandeau de combat, VEGA à gauche, la créature de Rouille à droite.
 *       { el, coup(bonus), riposte(), relever(nom, pv), regle(vies), finir(gagne) }
 *   decor(module)                    : le lieu du module, en fond de tout l'écran
 *   annonce(titre, sous)             : « Mission accomplie » par-dessus l'écran, sans bloquer la lecture
 *
 * Choix : les décors sont les plans des cinématiques (O.cinemaShots), donc une seule identité visuelle ;
 * la créature est tirée du nom du boss, chaque dossier a toujours la même. Les règles restent dans les
 * modules : l'arène montre un résultat, elle n'en décide pas.
 * Invariant : tout est décoratif (aria-hidden) sauf la ligne d'état, lue par les lecteurs d'écran.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  const { h } = O.util;
  const VOL_MS = 230;
  const PIQUES = ['« Ton type statique te ment. »', '« Compile donc. On verra à l\'exécution. »', '« null. Partout. null. »', '« Un petit cast, sans vérifier ? »', '« J\'ai mangé ton super(). »'];
  const PLAINTES = ['« Erreur… de… segment… »', '« Tu lis donc les types ! »', '« Pas cette ligne ! »', '« Ma pile se vide ! »'];
  const MOQUERIES = ['« ClassCastException. Pour toi. »', '« Le compilateur aussi hésitait. »', '« Une ligne de moins à la station. »', '« Je rouille, tu oublies. »'];
  const DECORS = {
    hub: ['station', () => ({ lit: Math.floor((O.campaign.currentIndex() / O.data.campaign.length) * 6) })],
    journal: ['cockpit', () => ({ calm: true })],
    codex: ['archives', () => ({ lit: true })],
    reacteur: ['reactor', () => ({ rust: 0.3 })],
    plans: ['blueprint', () => ({})], notation: ['blueprint', () => ({})], patrons: ['blueprint', () => ({})],
    forge: ['forge', () => ({ sparks: true })],
    memoire: ['memory', () => ({ n: 18 })],
    saut: ['gate', () => ({ open: 0.6 })],
  };
  const calme = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (l) => O.util.pick(l);

  function plan(nom, o) {
    const { s, defs } = O.cinemaSvg;
    const svg = s('svg', { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
    svg.appendChild(defs());
    const g = s('g', null);
    svg.appendChild(g);
    try { O.cinemaShots[nom](g, o || {}, { frame() {}, shake() {} }); } catch (e) { /* sans décor, l'écran reste utilisable */ }
    return svg;
  }

  let lieu = null;
  function decor(module) {
    const d = DECORS[module] || DECORS.hub;
    if (lieu === module) return;
    lieu = module;
    let el = document.getElementById('decor');
    if (!el) { el = h('div', { id: 'decor', 'aria-hidden': 'true' }); document.body.insertBefore(el, document.body.firstChild); }
    el.replaceChildren(plan(d[0], d[1]()));
  }

  // ------------------------------------------------------------ créature
  function creature(nom) {
    const { s } = O.cinemaSvg;
    let g = [...nom].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const alea = () => { g = (Math.imul(g, 1664525) + 1013904223) >>> 0; return g / 4294967296; };
    const n = 10 + Math.floor(alea() * 7);
    const pointe = 118 + alea() * 24;
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 84 + alea() * 12 : pointe * (0.86 + alea() * 0.25);
      pts.push((150 + Math.cos(a) * r).toFixed(1) + ',' + (150 + Math.sin(a) * r).toFixed(1));
    }
    const yeux = 1 + Math.floor(alea() * 3);
    const oeil = (i) => {
      const x = 150 + (i - (yeux - 1) / 2) * 52;
      const y = yeux === 3 && i === 1 ? 104 : 128;
      const sens = x < 150 ? 1 : x > 150 ? -1 : 0;
      return s('g', { class: 'cr-oeil' },
        s('path', { d: `M${x - 21} ${y - 6 - sens * 7}L${x + 21} ${y - 6 + sens * 7}L${x + 13} ${y + 13}L${x - 13} ${y + 13}Z`, fill: '#ffd9a0' }),
        s('circle', { cx: x, cy: y + 4, r: 5, fill: '#2a0605' }));
    };
    return s('svg', { viewBox: '0 0 300 300', 'aria-hidden': 'true' },
      s('g', { class: 'cr-corps' },
        s('polygon', { points: pts.join(' '), class: 'cr-peau' }),
        s('circle', { cx: 150, cy: 150, r: 74, class: 'cr-coeur' }),
        Array.from({ length: yeux }, (_, i) => oeil(i)),
        s('path', { class: 'cr-bouche neutre', d: 'M108 186h84' }),
        s('path', { class: 'cr-bouche moque', d: 'M100 172q50 54 100 0l-14 6-12-4-12 8-12-6-12 6-12-8-12 4z' }),
        s('path', { class: 'cr-bouche touche', d: 'M108 196l14-16 14 16 14-16 14 16 14-16 14 16' })));
  }

  const vega = () => { const { s } = O.cinemaSvg; return s('svg', { viewBox: '0 0 200 200', 'aria-hidden': 'true' },
    s('circle', { cx: 100, cy: 100, r: 88, class: 'vg-anneau' }), s('circle', { cx: 100, cy: 100, r: 70, class: 'vg-anneau deux' }),
    s('circle', { cx: 100, cy: 100, r: 48, class: 'vg-iris' }), s('circle', { cx: 100, cy: 100, r: 17, fill: '#041018' })); };

  // ------------------------------------------------------------ combat
  function combat(o) {
    let nom = o.nom;
    let max = o.pv;
    let pv = o.pv;
    let vies = o.vies;
    let minuteur = null;
    const bete = h('div', { class: 'cb-bete', 'aria-hidden': 'true' }, creature(nom));
    const allie = h('div', { class: 'cb-vega', 'aria-hidden': 'true' }, vega());
    const jauge = h('i');
    const titre = h('b');
    const etat = h('span', { class: 'cb-etat', role: 'status' });
    const bouclier = h('div', { class: 'shield' });
    const dit = h('p', { class: 'cb-dit', 'aria-hidden': 'true' });
    const el = h('section', { class: 'combat', 'data-etat': 'neutre', 'aria-label': 'Combat : ' + nom },
      h('div', { class: 'cb-fond', 'aria-hidden': 'true' }, plan(o.plan || 'reactor', { rust: 0.6, lit: true })), allie, bete, dit,
      h('div', { class: 'cb-bas' }, vies ? h('div', { class: 'cb-moi' }, h('span', null, 'Bouclier'), bouclier) : h('span'),
        h('div', { class: 'cb-lui' }, h('div', { class: 'cb-ligne' }, titre, etat), h('div', { class: 'boss-hp' }, jauge))));

    function peindre() {
      titre.textContent = nom;
      jauge.style.width = O.util.pct(pv / max) + '%';
      etat.textContent = pv > 0 ? pv + ' / ' + max : 'à terre';
      bouclier.replaceChildren(...[0, 1, 2].map((i) => h('i', { class: i < vies ? '' : 'lost' })));
    }
    function humeur(x, ms) {
      clearTimeout(minuteur);
      el.dataset.etat = 'neutre';
      void el.offsetWidth;
      el.dataset.etat = x;
      if (ms) minuteur = setTimeout(() => { el.dataset.etat = pv > 0 ? 'neutre' : 'ko'; }, ms);
    }
    function rayon(classe, fin) {
      if (calme()) { fin(); return; }
      const r = h('div', { class: 'cb-rayon ' + classe, 'aria-hidden': 'true' });
      el.appendChild(r);
      setTimeout(fin, VOL_MS);
      setTimeout(() => r.remove(), 520);
    }
    function flotter(texte, classe) {
      const f = h('span', { class: 'cb-degat ' + classe, 'aria-hidden': 'true' }, texte);
      el.appendChild(f);
      setTimeout(() => f.remove(), 1100);
    }
    peindre();
    dit.textContent = pick(PIQUES);
    return {
      el,
      /** Une bonne réponse : le rayon de VEGA part, la créature perd un point de vie. Rend true si elle tombe. */
      coup(bonus) {
        pv = Math.max(0, pv - 1);
        O.son.jouer('tir');
        rayon('tir', () => {
          O.son.jouer('impact');
          peindre();
          humeur(pv > 0 ? 'touche' : 'ko', pv > 0 ? 900 : 0);
          flotter(bonus || '−1', 'fort');
          dit.textContent = pv > 0 ? pick(PLAINTES) : '« Tu… reviendras… me voir… »';
        });
        return pv === 0;
      },
      riposte() {
        if (vies) vies -= 1;
        O.son.jouer('riposte');
        rayon('retour', () => { peindre(); humeur('moque', 1700); el.classList.remove('cb-choc'); void el.offsetWidth; el.classList.add('cb-choc'); if (o.vies) flotter('−1', 'subi'); dit.textContent = pick(MOQUERIES); });
      },
      /** Une nouvelle créature prend la place de l'ancienne. */
      relever(suivant, points) {
        nom = suivant; max = points; pv = points;
        bete.replaceChildren(creature(nom));
        O.son.jouer('vague');
        humeur('arrive', 700);
        dit.textContent = pick(PIQUES);
        peindre();
      },
      regle(v) { vies = v; peindre(); },
      finir(gagne) {
        if (gagne) { pv = 0; peindre(); humeur('ko'); etincelles(el); } else { humeur('moque'); dit.textContent = pick(MOQUERIES); }
      },
    };
  }

  // ------------------------------------------------------------ fête
  function etincelles(hote) {
    if (calme()) return;
    const el = h('div', { class: 'etincelles', 'aria-hidden': 'true' }, Array.from({ length: 36 }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const r = 120 + Math.random() * 320;
      return h('i', { class: 'e' + (i % 3), style: `--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r * 0.7)}px;animation-delay:${(Math.random() * 0.25).toFixed(2)}s` });
    }));
    hote.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function annonce(titre, sous) {
    const el = h('div', { class: 'annonce-mission', 'aria-hidden': 'true' }, h('span', { class: 'eyebrow' }, titre), h('b', null, sous));
    document.body.appendChild(el);
    O.son.jouer('mission');
    etincelles(el);
    setTimeout(() => el.remove(), 2600);
  }

  O.arene = { combat, decor, annonce, etincelles, calme };
})(window);
