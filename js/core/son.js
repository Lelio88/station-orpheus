/**
 * son.js — La table de mixage de la station (O.son) : bruitages, fond sonore de chaque module, volumes.
 *
 *   jouer(nom, n)  : 'juste', 'faux', 'clic', 'grade', 'tir', 'impact', 'riposte', 'vague', 'mission'
 *   ambiance(nom)  : 'station', 'archives', 'reacteur', 'plans', 'forge', 'memoire', 'combat' ; null = silence
 *   suspendre(oui) : coupe l'ambiance pendant une cinématique, qui a sa propre nappe
 *   contexte(), bus(nom) : pour les sons des cinématiques (js/core/cinema.js), sur le bus 'scene'
 *   volume(nom), curseurs() : réglages du Journal de bord (voix, bruitages, ambiance)
 *   recette(ctx, cible, nom) : pose une ambiance ; sert aussi à en mesurer le niveau hors ligne
 *
 * Choix : tout est synthétisé, donc aucun fichier et rien à charger hors ligne ; les ambiances sont
 * des bruits filtrés et des nappes qui respirent, sans mélodie, pour ne pas lasser en révisant.
 * Invariant : son coupé, contexte() rend null et rien ne joue ; une erreur de son ne bloque jamais le jeu.
 */
(function (root) {
  'use strict';
  const O = (root.ORPHEUS = root.ORPHEUS || {});
  const REGLAGES = { voix: 'Voix', effets: 'Bruitages', ambiance: 'Ambiance' };
  const FORCE = { effets: 2.6, scene: 1.2, ambiance: 1 };
  const FONDU = 1.4;
  let ctx = null;
  let bus = {};
  const st = () => O.store.state;
  const volume = (k) => { const v = (st().volumes || {})[k === 'scene' ? 'effets' : k]; return typeof v === 'number' ? v : 0.8; };

  function regler() {
    Object.keys(FORCE).forEach((k) => { if (bus[k]) bus[k].gain.value = st().sound ? FORCE[k] * volume(k) : 0; });
  }
  function contexte() {
    if (!st().sound) return null;
    try {
      if (!ctx) {
        ctx = new (root.AudioContext || root.webkitAudioContext)();
        const fin = ctx.createDynamicsCompressor();
        fin.threshold.value = -9; fin.ratio.value = 12; fin.attack.value = 0.002;
        fin.connect(ctx.destination);
        Object.keys(FORCE).forEach((k) => { bus[k] = ctx.createGain(); bus[k].connect(fin); });
        regler();
      }
      if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
      return ctx;
    } catch (e) { return null; }
  }
  ['pointerdown', 'keydown'].forEach((e) => root.addEventListener(e, () => { if (ctx) contexte(); }, true));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else contexte(); });

  // ------------------------------------------------------------ bruitages
  const hasard = (a, b) => a + Math.random() * (b - a);
  function note(freq, debut, duree, type, vol, vers) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + debut;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(bus.effets);
    o.start(t); o.stop(t + duree);
  }
  function bruit(c, sec, brun) {
    const n = Math.floor(c.sampleRate * sec);
    const b = c.createBuffer(1, n, c.sampleRate);
    const d = b.getChannelData(0);
    let v = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; v = (v + 0.02 * w) / 1.02; d[i] = brun ? v * 3.5 : w * 0.3; }
    const f = Math.floor(n / 25);
    for (let i = 0; i < f; i++) d[n - f + i] = d[n - f + i] * (1 - i / f) + d[i] * (i / f);
    return b;
  }
  let grain = null;
  function souffle(debut, duree, f0, f1, vol, q) {
    grain = grain || bruit(ctx, 1);
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    const t = ctx.currentTime + debut;
    s.buffer = grain; s.loop = true;
    f.type = 'bandpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + duree);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    s.connect(f).connect(g).connect(bus.effets);
    s.start(t, Math.random() * 0.5); s.stop(t + duree);
  }
  const SONS = {
    juste: (n) => { const k = 2 ** (Math.min(7, n || 0) / 12); [660, 990].forEach((f, i) => note(f * k, i * 0.075, 0.2, 'triangle', 0.1)); },
    faux: () => { note(hasard(175, 195), 0, 0.26, 'sawtooth', 0.06, 100); note(80, 0.03, 0.35, 'sine', 0.2, 44); },
    clic: () => note(420, 0, 0.05, 'square', 0.02),
    grade: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.3, 'triangle', 0.1)),
    tir: () => { note(1500, 0, 0.2, 'sawtooth', 0.05, 320); note(760, 0, 0.18, 'sine', 0.1, 190); souffle(0, 0.18, 6000, 1400, 0.2); },
    impact: () => { note(110, 0, 0.32, 'sine', 0.3, 34); souffle(0, 0.24, 1800, 200, 0.6, 0.6); note(hasard(300, 380), 0.02, 0.16, 'square', 0.03, 90); },
    riposte: () => { note(90, 0, 0.4, 'sawtooth', 0.1, 48); [0, 0.06, 0.15, 0.2].forEach((t) => souffle(t, 0.05, hasard(400, 3000), hasard(300, 2000), 0.5, 5)); },
    vague: () => { [55, 58.3, 110].forEach((f) => note(f, 0, 1.1, 'sawtooth', 0.07)); souffle(0, 0.9, 200, 2600, 0.5, 0.6); },
    mission: () => { [392, 523, 659, 784].forEach((f, i) => note(f, i * 0.1, 0.35, 'triangle', 0.1)); [523, 659, 784, 1047].forEach((f) => note(f, 0.45, 1.3, 'triangle', 0.06)); note(65, 0.45, 1.3, 'sine', 0.22); },
  };
  function jouer(nom, n) {
    if (!SONS[nom] || !contexte()) return;
    try { SONS[nom](n); } catch (e) { /* un son manqué ne bloque pas le jeu */ }
  }

  // ------------------------------------------------------------ ambiances
  function recette(c, cible, nom) {
    const sources = [];
    const partir = (s) => { s.start(); sources.push(s); return s; };
    const gain = (v) => { const g = c.createGain(); g.gain.value = v; g.connect(cible); return g; };
    const onde = (f, vers, type, v) => { const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(vers); partir(o); };
    const respirer = (param, f, ampleur) => { const o = c.createOscillator(); const g = c.createGain(); o.frequency.value = f; g.gain.value = ampleur; o.connect(g).connect(param); partir(o); };
    const air = (brun, type, f, q, v) => {
      const s = c.createBufferSource(); const filtre = c.createBiquadFilter(); const g = gain(v);
      s.buffer = bruit(c, 5, brun); s.loop = true; filtre.type = type; filtre.frequency.value = f; filtre.Q.value = q;
      s.connect(filtre).connect(g); partir(s);
      return { filtre, g };
    };
    const nappe = (notes, v) => notes.forEach((f, i) => { const g = gain(v); onde(f, g, 'triangle', 0.5); onde(f * 1.004, g, 'sine', 0.5); respirer(g.gain, 0.05 + i * 0.017, v * 0.6); });
    const LIEUX = {
      station: () => { air(true, 'lowpass', 300, 0.5, 0.16); nappe([82.4, 123.5, 185], 0.018); },
      archives: () => { air(true, 'lowpass', 260, 0.5, 0.12); nappe([146.8, 220, 293.7], 0.016); const a = air(false, 'bandpass', 5200, 4, 0.02); respirer(a.g.gain, 0.13, 0.015); },
      reacteur: () => { const g = gain(0.03); onde(60, g, 'triangle', 1); onde(120.6, g, 'sine', 0.5); respirer(g.gain, 0.5, 0.012); air(true, 'lowpass', 420, 0.5, 0.14); },
      plans: () => { air(true, 'lowpass', 320, 0.5, 0.12); nappe([110, 164.8, 220], 0.018); },
      forge: () => { const a = air(true, 'bandpass', 180, 0.8, 0.4); respirer(a.g.gain, 0.23, 0.14); const b = air(false, 'highpass', 4200, 0.5, 0.012); respirer(b.g.gain, 0.7, 0.008); },
      memoire: () => { air(true, 'lowpass', 240, 0.5, 0.1); nappe([98, 146.8, 246.9, 370], 0.015); },
      combat: () => { const g = gain(0.03); onde(55, g, 'sawtooth', 0.4); onde(55, g, 'sine', 1); respirer(g.gain, 1.6, 0.022); const a = air(true, 'lowpass', 260, 1, 0.16); respirer(a.g.gain, 1.6, 0.1); },
    };
    if (LIEUX[nom]) LIEUX[nom]();
    return () => sources.forEach((s) => { try { s.stop(); } catch (e) { /* déjà arrêtée */ } });
  }

  let en = null;
  let voulue = null;
  let enScene = false;
  function glisser(param, v, duree) { const t = ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(v, t + duree); }
  /** Aligne ce qui joue sur ce qui est voulu ; appelé aussi quand le son est coupé ou remis. */
  function accorder() {
    const nom = enScene || !st().sound ? null : voulue;
    if ((en && en.nom) === nom || (!en && !nom)) return;
    if (en) { const vieux = en; en = null; glisser(vieux.g.gain, 0, FONDU); setTimeout(() => { vieux.arreter(); vieux.g.disconnect(); }, FONDU * 1000 + 100); }
    if (!nom || !contexte()) return;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(bus.ambiance);
    en = { nom, g, arreter: recette(ctx, g, nom) };
    glisser(g.gain, 1, FONDU);
  }
  const ambiance = (nom) => { voulue = nom || null; accorder(); };
  const suspendre = (oui) => { enScene = oui; accorder(); };

  function curseurs() {
    const { h } = O.util;
    return h('div', { class: 'volumes' }, Object.entries(REGLAGES).map(([k, nom]) => h('label', { for: 'vol-' + k }, h('span', null, nom),
      h('input', { type: 'range', id: 'vol-' + k, min: 0, max: 1, step: 0.1, value: volume(k), onchange: (e) => {
        const v = Number(e.target.value);
        O.store.update((s) => { s.volumes = { ...s.volumes, [k]: v }; });
        if (k === 'effets') jouer('juste');
      } }))));
  }

  function start() { O.store.onChange(() => { regler(); accorder(); }); }

  O.son = { start, jouer, ambiance, suspendre, contexte, bus: (k) => bus[k], volume, curseurs, recette };
})(window);
