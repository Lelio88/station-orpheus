/**
 * codex.js — Module « Archives » : lecture des chapitres de cours et
 * test de mémoire à la fin de chacun.
 *
 * Le test est un combat : chaque bonne réponse efface un peu la Rouille qui ronge le chapitre ;
 * elle tombe au seuil de réussite de la campagne. Les défis du chapitre (ligne fautive, ordre, tri)
 * sont mêlés aux questions, et comptent autant qu'elles.
 *
 * Progression : lire un chapitre (bouton « assimilé ») et réussir son test.
 * L'XP du test n'est versée en entier que si le score bat le meilleur score,
 * pour récompenser le progrès plutôt que la répétition mécanique.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  const { h, p } = O.util;

  function list(view) {
    const s = O.store.state;
    O.util.add(view, 
      O.ui.pageHead('Module 01 · Archives', 'Les mémoires de VEGA', O.data.codex.length + ' chapitres tirés de tes cours et des questions de cours des annales. Chaque chapitre se termine par un test de mémoire ; les encadrés « Pour la copie » donnent la phrase à écrire le jour J.'),
      O.ui.vega('Le final porte sur **toute l\'année**. Commence par la seconde moitié, qui n\'est jamais tombée au médian, puis reviens sur la première.'),
      h('h2', null, 'Seconde moitié du semestre'), section(O.data.codex.filter((c) => c.final)),
      h('h2', null, 'Première moitié (programme du médian)'), section(O.data.codex.filter((c) => !c.final)));

    function section(chapters) {
      return h('div', { class: 'list' }, chapters.map((c) => {
        const st = s.codex[c.id] || {};
        const score = st.quiz || 0;
        return h('a', { class: 'list-item', href: '#codex--' + c.id },
          h('div', { class: 'l' }, h('span', { class: 't' }, c.num + ' · ' + c.title), h('span', { class: 'meta' }, c.exam)),
          h('div', { class: 'row' },
            st.read ? h('span', { class: 'tag ok' }, 'Lu') : h('span', { class: 'tag' }, 'À lire'),
            h('span', { class: 'pill-score ' + O.util.scoreClass(score) }, O.util.pct(score) + ' %')));
      }));
    }
  }

  function quiz(c, mount) {
    let i = 0;
    let good = 0;
    const tirage = () => O.defis.glisser(O.util.shuffle(c.quiz), O.util.shuffle(O.defis.liste(c.id)));
    let qs = tirage();
    let rates = [];
    let combat = null;
    const zone = h('div', { class: 'stack' });
    const seuil = (O.campaign && O.campaign.NEED) || 0.7;
    function step() {
      if (!combat) { combat = O.arene.combat({ nom: 'Rouille · chap. ' + c.num, plan: 'archives', pv: Math.ceil(qs.length * seuil) }); mount.replaceChildren(combat.el, zone); }
      zone.innerHTML = '';
      if (i >= qs.length) {
        const score = good / qs.length;
        combat.finir(score >= seuil);
        const prev = (O.store.state.codex[c.id] || {}).quiz || 0;
        O.store.update((s) => { s.codex[c.id] = { ...(s.codex[c.id] || {}), quiz: Math.max(prev, score) }; });
        O.store.gainXP(score > prev ? 8 * good : good, 'Test de mémoire');
        O.util.add(zone, 
          h('h3', null, 'Résultat : ' + good + ' / ' + qs.length),
          O.ui.vega(score >= 0.99 ? 'Fragment restauré intégralement. Passe au chapitre suivant.' : score >= seuil ? 'Test réussi. Relis l’explication de la question manquée : c’est elle que tu risques de rater le jour de l’examen.' : 'Relis les encadrés du chapitre puis retente le test : la mémoire se consolide en se trompant.'),
          rates.length ? h('div', { class: 'stack' }, h('h4', null, 'À revoir'), h('ul', { class: 'prose' }, rates.map((q) => h('li', { html: O.util.rich(q.q + ' **Réponse :** ' + (q.f ? O.defis.solution(q) : q.c[q.a]) + '. ' + q.why) })))) : null,
          h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { i = 0; good = 0; rates = []; qs = tirage(); combat = null; step(); } }, 'Refaire le test')));
        return;
      }
      const q = qs[i];
      const suite = (ok) => {
        if (ok) { good += 1; combat.coup(); } else { rates.push(q); combat.riposte(); }
        zone.appendChild(h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { i += 1; step(); } }, i + 1 < qs.length ? 'Question suivante' : 'Voir le résultat')));
      };
      O.util.add(zone, 
        h('span', { class: 'eyebrow' }, 'Question ' + (i + 1) + ' / ' + qs.length),
        q.f ? O.defi.carte(q, suite) : O.ui.mcq({ q: q.q, c: q.c, a: q.a, why: q.why, onAnswer: suite }));
      if (i > 0) degager();
    }
    /** La consigne suivante ne doit pas rester cachée sous le bandeau de combat. */
    function degager() {
      const cache = combat.el.getBoundingClientRect().bottom + 12 - zone.getBoundingClientRect().top;
      if (cache > 0) root.scrollBy(0, -cache);
    }
    step();
  }

  function chapter(view, id) {
    const all = O.data.codex;
    const idx = all.findIndex((c) => c.id === id);
    const c = all[idx];
    if (!c) { list(view); return; }
    const st = O.store.state.codex[c.id] || {};
    const readBtn = h('button', { class: 'btn' + (st.read ? ' ghost' : ' primary'), type: 'button', disabled: !!st.read }, st.read ? 'Chapitre assimilé' : 'Marquer comme assimilé');
    readBtn.addEventListener('click', () => {
      O.store.update((s) => { s.codex[c.id] = { ...(s.codex[c.id] || {}), read: true }; });
      O.store.gainXP(15, 'Chapitre lu');
      readBtn.disabled = true;
      readBtn.textContent = 'Chapitre assimilé';
      readBtn.className = 'btn ghost';
    });
    const quizMount = h('div', { class: 'stack' });
    const prev = all[idx - 1];
    const next = all[idx + 1];
    O.util.add(view, 
      O.ui.pageHead('Archives · chapitre ' + c.num, c.title, 'À l\'examen : ' + c.exam, 'codex'),
      h('article', { class: 'panel prose' }, O.ui.blocks(c.blocks), h('div', { class: 'row' }, readBtn)),
      h('section', { class: 'panel chamfer', id: 'mission-target' }, h('span', { class: 'eyebrow' }, 'Test de mémoire'), quizMount),
      h('nav', { class: 'row between', 'aria-label': 'Chapitres' },
        prev ? h('a', { class: 'btn ghost', href: '#codex--' + prev.id }, '← ' + prev.title) : h('span'),
        next ? h('a', { class: 'btn', href: '#codex--' + next.id }, next.title + ' →') : h('a', { class: 'btn', href: '#codex' }, 'Sommaire')));
    quiz(c, quizMount);
  }

  O.modes = O.modes || {};
  O.modes.codex = (view, param) => (param ? chapter(view, param) : list(view));
})(window);
