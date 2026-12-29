/**
 * gen-voices.mjs — Double les répliques de js/data/story.js.
 *
 * Pour chaque plan parlé : synthèse neuronale (edge-tts, service vocal en
 * ligne de Microsoft ; seul le texte des répliques est envoyé), puis effet
 * propre au personnage avec ffmpeg, puis enveloppe sonore (volume toutes les
 * 50 ms) pour animer les ondes à l'écran sans WebAudio (qui serait muet en
 * file:// à cause des règles CORS).
 *
 * Sorties : audio/<id>.mp3 et js/data/voices.js (durée + enveloppe par id).
 * Cache : tools/voices-cache.json garde l'empreinte texte+voix de chaque
 * réplique ; seules les répliques modifiées sont régénérées.
 * LEXIQUE : graphies envoyées à la synthèse à la place des mots qu'elle prononce mal ;
 * le texte affiché dans la scène ne change pas.
 * Prérequis : `pip install edge-tts`, ffmpeg dans le PATH.
 * Usage : node tools/gen-voices.mjs        (ajouter --force pour tout refaire)
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');
const run = promisify(execFile);
const PARALLEL = 4;
const TRIES = 8;

/** Voix et effet ffmpeg de chaque personnage. */
const VOICES = {
  vega: {
    voice: 'fr-CH-ArianeNeural', rate: '-2%', pitch: '-18Hz',
    fx: 'highpass=f=100,chorus=0.7:0.9:32|47:0.18|0.14:0.3|0.25:1.6|1.1,aecho=0.88:0.4:45|90:0.16|0.08,acompressor=threshold=-20dB:ratio=3,volume=1.3',
  },
  cadet: {
    voice: 'fr-FR-YvesNeural', rate: '+0%', pitch: '+0Hz',
    fx: 'highpass=f=80,aecho=0.9:0.4:18:0.12,acompressor=threshold=-20dB:ratio=3,volume=1.2',
  },
  delaunay: {
    voice: 'fr-FR-YvetteNeural', rate: '+2%', pitch: '-2Hz',
    fx: 'highpass=f=320,lowpass=f=3600,acrusher=bits=12:mix=0.15,acompressor=threshold=-24dB:ratio=5,volume=2.1',
    noise: 0.01,
  },
  rouille: {
    voice: 'fr-CA-ThierryNeural', rate: '+2%', pitch: '-12Hz',
    fx: 'asetrate=24000*0.88,aresample=24000,atempo=1.08,flanger=delay=2:depth=2:speed=0.3,aecho=0.85:0.45:60|120:0.22|0.1,acompressor=threshold=-22dB:ratio=4,volume=1.5',
  },
};

/** Mots mal prononcés par la synthèse : [motif, graphie envoyée]. */
const LEXIQUE = [
  [/Orpheus/g, 'Orféüsse'],
  [/\bequals\b/g, 'ikwolz'],
  [/Throw dans le corps, throws dans la signature/g, 'Srô, sans esse, dans le corps ; srôz, avec un esse, dans la signature'],
  [/\btransient\b/g, 'trannzieunte'],
  [/\bQueue\b/g, 'Kiou'],
  [/\bopt\b/g, 'opte'],
  [/\bSingleton\b/g, 'Sinngueulteune'],
  [/Kourou/g, 'Kouroû'],
  [/\bthreads\b/g, 'srèdz'],
  [/\binstanceof\b/g, 'innstannce-ov'],
  [/A24/g, 'A vingt-quatre'],
  [/A25/g, 'A vingt-cinq'],
];

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync(join(root, 'js/data/story.js'), 'utf8'), sandbox);
const story = sandbox.window.ORPHEUS.data.story;

const cachePath = join(root, 'tools/voices-cache.json');
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const manifestPath = join(root, 'js/data/voices.js');
const previous = {};
if (existsSync(manifestPath)) {
  const box = { window: {} };
  vm.createContext(box);
  vm.runInContext(readFileSync(manifestPath, 'utf8'), box);
  Object.assign(previous, box.window.ORPHEUS.data.voices);
}
mkdirSync(join(root, 'audio'), { recursive: true });

/** Enveloppe : un chiffre 0-9 par tranche de 50 ms, normalisé au 95e centile. */
function envelope(file) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { maxBuffer: 64 << 20 });
  const n = pcm.length / 2;
  const win = 400;
  const rms = [];
  for (let i = 0; i < n; i += win) {
    let s = 0;
    const end = Math.min(n, i + win);
    for (let j = i; j < end; j++) { const v = pcm.readInt16LE(j * 2) / 32768; s += v * v; }
    rms.push(Math.sqrt(s / (end - i)));
  }
  const sorted = [...rms].sort((a, b) => a - b);
  const ref = sorted[Math.floor(sorted.length * 0.95)] || 1;
  return { d: Math.round((n / 8000) * 100) / 100, e: rms.map((r) => Math.min(9, Math.round((r / ref) * 9))).join('') };
}

/** Synthétise une réplique, applique l'effet du personnage et rend sa durée et son enveloppe. */
async function dub(beat, v, texte) {
  const file = join(root, 'audio', beat.id + '.mp3');
  const tmp = join(root, 'audio', '.' + beat.id + '.tmp.mp3');
  const args = ['-v', 'error', '-y', '-i', tmp];
  if (v.noise) {
    args.push('-f', 'lavfi', '-i', 'anoisesrc=color=pink:amplitude=' + v.noise + ':sample_rate=24000',
      '-filter_complex', '[0:a]' + v.fx + '[v];[1:a]highpass=f=500,lowpass=f=4000[n];[v][n]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-17:TP=-1.5,apad=pad_dur=0.15,afade=t=in:d=0.04[o]', '-map', '[o]');
  } else {
    args.push('-af', v.fx + ',loudnorm=I=-17:TP=-1.5,apad=pad_dur=0.15,afade=t=in:d=0.03');
  }
  args.push('-ac', '1', '-ar', '24000', '-b:a', '48k', file);
  try {
    await run('python', ['-m', 'edge_tts', '--voice', v.voice, '--rate=' + v.rate, '--pitch=' + v.pitch, '--text=' + texte, '--write-media', tmp]);
    await run('ffmpeg', args);
    return envelope(file);
  } finally { rmSync(tmp, { force: true }); }
}

const beats = story.scenes.flatMap((s) => s.beats).filter((b) => b.who);
const made = {};
const failed = [];
const queue = beats.filter((b) => {
  const v = VOICES[b.who];
  if (!v) throw new Error('Voix inconnue : ' + b.who);
  b.dit = LEXIQUE.reduce((t, [re, vers]) => t.replace(re, vers), b.text);
  b.key = createHash('sha1').update(JSON.stringify([v, b.dit])).digest('hex');
  return force || cache[b.id] !== b.key || !existsSync(join(root, 'audio', b.id + '.mp3')) || !previous[b.id];
});
/** Enregistre ce qui est prêt ; appelé à chaque réplique, pour qu'une interruption ne perde rien. */
function save() {
  const out = {};
  beats.forEach((b) => { const x = made[b.id] || previous[b.id]; if (x) out[b.id] = x; });
  writeFileSync(cachePath, JSON.stringify(Object.fromEntries(Object.entries(cache).filter(([k]) => out[k])), null, 1));
  const header = '/**\n * voices.js — FICHIER GÉNÉRÉ par tools/gen-voices.mjs, ne pas modifier à la main.\n *\n' +
    ' * Pour chaque réplique doublée (audio/<id>.mp3) : durée `d` en secondes et\n' +
    ' * enveloppe `e` (un chiffre 0-9 par tranche de 50 ms) qui anime les ondes.\n */\n';
  writeFileSync(manifestPath, header + '(function (root) {\n  \'use strict\';\n  const O = (root.ORPHEUS = root.ORPHEUS || {});\n  O.data = O.data || {};\n  O.data.voices = ' +
    JSON.stringify(out, null, 1).replace(/\n/g, '\n  ') + ';\n})(window);\n');
  return out;
}

await Promise.all(Array.from({ length: PARALLEL }, async () => {
  while (queue.length) {
    const b = queue.shift();
    for (let i = 1; i <= TRIES && !made[b.id]; i++) {
      try { made[b.id] = await dub(b, VOICES[b.who], b.dit); cache[b.id] = b.key; save(); } catch (e) { if (i === TRIES) failed.push(b.id + ' : ' + e.message); else await new Promise((ok) => setTimeout(ok, i * 700)); /* le service refuse par rafales */ }
    }
  }
}));
const out = save();
console.log(Object.keys(made).length + ' réplique(s) générée(s), ' + Object.keys(out).length + ' au total.');
if (failed.length) { console.error(failed.join('\n')); process.exit(1); }
