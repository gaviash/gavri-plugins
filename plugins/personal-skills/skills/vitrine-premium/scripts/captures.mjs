// Captures à des instants précis (intro) puis à des positions de scroll.
// Usage : node captures.mjs <url> <prefixe> <largeur> <hauteur> "<ms,ms,…>" "<vh,vh,…>" [--intro]
//   instants en millisecondes depuis le chargement ; positions en % de hauteur d'écran (150 = 1,5 écran).
//   --intro : ne pas sauter l'intro (sinon sessionStorage.crumbs-intro / intro = 1 est posé).
// Exemple : node captures.mjs http://127.0.0.1:8765/index.html h 1440 900 "300,700,1500" "120,250,400"
// La souris est déplacée avant chaque capture de scroll pour réveiller les effets de survol.
import { chromium } from 'playwright';
const [,, url, prefixe = 'cap', w = '1440', h = '900', instants = '', positions = '', drapeau] = process.argv;
if (!url) { console.log('usage : node captures.mjs <url> <prefixe> <l> <h> "<ms,…>" "<vh,…>" [--intro]'); process.exit(1); }
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h } });
if (drapeau !== '--intro') await ctx.addInitScript(() => { sessionStorage.setItem('intro', '1'); sessionStorage.setItem('crumbs-intro', '1'); });
const p = await ctx.newPage();
const erreurs = [];
p.on('pageerror', (e) => erreurs.push(e.message));
p.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
const t0 = Date.now();
await p.goto(url, { waitUntil: 'domcontentloaded' });
for (const t of instants.split(',').filter(Boolean)) {
  const att = +t - (Date.now() - t0); if (att > 0) await p.waitForTimeout(att);
  await p.screenshot({ path: `${prefixe}-t${t}.png` });
}
await p.waitForTimeout(1500);
for (const s of positions.split(',').filter(Boolean)) {
  await p.evaluate((y) => window.scrollTo(0, (y * innerHeight) / 100), +s);
  await p.waitForTimeout(1300);
  await p.mouse.move(+w * 0.7, +h * 0.4);
  await p.screenshot({ path: `${prefixe}-s${s}.png`, timeout: 15000 }).catch(() => console.log('capture ratée', s));
}
console.log('erreurs :', JSON.stringify(erreurs));
await b.close();
