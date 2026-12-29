/**
 * build-local.mjs — Génère Station-Orpheus.html, la version à ouvrir hors ligne.
 *
 * Pourquoi : index.html est écrit sans <head>/<body> explicites (HTML valide, le
 * navigateur les ajoute). Ce script écrit une version au squelette complet.
 * À relancer après toute modification de index.html :
 *   node Revision/tools/build-local.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = readFileSync(join(root, 'index.html'), 'utf8');
const OUVERTURE = '<html lang="fr">\n';
const head = page.slice(page.indexOf(OUVERTURE) + OUVERTURE.length, page.indexOf('<canvas'));
const body = page.slice(page.indexOf('<canvas'));
const html = '<!DOCTYPE html>\n' + OUVERTURE + '<head>\n' + head + '</head>\n<body>\n' + body + '</body>\n</html>\n';
writeFileSync(join(root, 'Station-Orpheus.html'), html);
console.log('Station-Orpheus.html généré');
