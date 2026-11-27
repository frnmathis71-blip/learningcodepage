#!/usr/bin/env node
/**
 * Import des tracés KanjiVG → content/langues/japonais/data/traits.json
 *
 *   node scripts/import-kanjivg.mjs
 *
 * KanjiVG (© Ulrich Apel, https://kanjivg.tagaini.net) fournit, pour chaque
 * caractère, un fichier SVG dont chaque <path> est un trait, DANS L'ORDRE
 * d'écriture et dans le SENS du tracé. Licence : Creative Commons BY-SA 3.0.
 * → le fichier produit est sous la même licence, avec attribution (page Crédits).
 *
 * Pour chaque trait on garde :
 *   - d      : le chemin SVG d'origine (dessin, animation) ;
 *   - points : 24 points échantillonnés le long du trait (comparaison avec
 *              le tracé de l'élève, sans avoir besoin du navigateur).
 * Coordonnées KanjiVG : une boîte de 109 × 109.
 *
 * Le script n'est lancé qu'à la main, quand on ajoute des caractères dans
 * kana.yaml ; son résultat (traits.json) est versionné.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../../content/langues/japonais/data');
const cacheDir = path.resolve(here, '../.cache/kanjivg');
const SAMPLES = 24;

/** Analyse un attribut d (commandes M, C, S, L et leurs versions relatives) en segments. */
function parsePath(d) {
  const tokens = d.match(/[MmCcSsLlZz]|-?\d*\.?\d+(?:e-?\d+)?/g);
  const segs = [];
  let i = 0;
  let cmd = '';
  let x = 0, y = 0, sx = 0, sy = 0;
  let lastCtrl = null; // dernier point de contrôle (pour S)
  const num = () => parseFloat(tokens[i++]);
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    switch (cmd.toUpperCase()) {
      case 'M':
        x = ox + num(); y = oy + num(); sx = x; sy = y; lastCtrl = null;
        cmd = rel ? 'l' : 'L'; // coordonnées suivantes = lignes
        break;
      case 'L': {
        const nx = ox + num(), ny = oy + num();
        segs.push([[x, y], [x, y], [nx, ny], [nx, ny]]);
        x = nx; y = ny; lastCtrl = null;
        break;
      }
      case 'C': {
        const c1 = [ox + num(), oy + num()], c2 = [ox + num(), oy + num()], p = [ox + num(), oy + num()];
        segs.push([[x, y], c1, c2, p]);
        x = p[0]; y = p[1]; lastCtrl = c2;
        break;
      }
      case 'S': {
        const c1 = lastCtrl ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y];
        const c2 = [ox + num(), oy + num()], p = [ox + num(), oy + num()];
        segs.push([[x, y], c1, c2, p]);
        x = p[0]; y = p[1]; lastCtrl = c2;
        break;
      }
      case 'Z':
        segs.push([[x, y], [x, y], [sx, sy], [sx, sy]]);
        x = sx; y = sy;
        break;
      default:
        throw new Error(`Commande SVG non gérée : ${cmd}`);
    }
  }
  return segs;
}

const bezier = ([p0, p1, p2, p3], t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
};

/** Points régulièrement espacés le long du trait. */
function samplePath(d) {
  const dense = [];
  for (const seg of parsePath(d)) for (let k = 0; k <= 40; k++) dense.push(bezier(seg, k / 40));
  const cum = [0];
  for (let k = 1; k < dense.length; k++) cum.push(cum[k - 1] + Math.hypot(dense[k][0] - dense[k - 1][0], dense[k][1] - dense[k - 1][1]));
  const total = cum[cum.length - 1];
  const out = [];
  let j = 0;
  for (let s = 0; s < SAMPLES; s++) {
    const target = (total * s) / (SAMPLES - 1);
    while (j < cum.length - 2 && cum[j + 1] < target) j++;
    const span = cum[j + 1] - cum[j] || 1;
    const t = (target - cum[j]) / span;
    out.push([dense[j][0] + (dense[j + 1][0] - dense[j][0]) * t, dense[j][1] + (dense[j + 1][1] - dense[j][1]) * t].map((v) => Math.round(v * 10) / 10));
  }
  return out;
}

async function fetchSvg(char) {
  const code = char.codePointAt(0).toString(16).padStart(5, '0');
  const cached = path.join(cacheDir, `${code}.svg`);
  if (fs.existsSync(cached)) return fs.readFileSync(cached, 'utf8');
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${code}.svg`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${char} : HTTP ${res.status} (${url})`);
  const text = await res.text();
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(cached, text);
  return text;
}

const kana = parse(fs.readFileSync(path.join(dataDir, 'kana.yaml'), 'utf8')).kana;
const result = {};
for (const k of kana) {
  const svg = await fetchSvg(k.char);
  const paths = [...svg.matchAll(/<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*\sd="([^"]+)"/g)]
    .sort((a, b) => Number(a[1]) - Number(b[1]))
    .map((m) => m[2]);
  result[k.char] = paths.map((d) => ({ d, points: samplePath(d) }));
  if (paths.length !== k.strokes) console.warn(`⚠️  ${k.char} (${k.id}) : ${paths.length} traits dans KanjiVG, ${k.strokes} dans kana.yaml`);
}

const out = {
  source: 'KanjiVG, © Ulrich Apel — https://kanjivg.tagaini.net',
  license: 'Creative Commons Attribution-Share Alike 3.0 (CC BY-SA 3.0). Données converties (points échantillonnés) : même licence.',
  viewBox: 109,
  strokes: result,
};
fs.writeFileSync(path.join(dataDir, 'traits.json'), JSON.stringify(out) + '\n');
console.log(`✅ ${Object.keys(result).length} caractères écrits dans traits.json`);
