// Capture toute la page par paliers réguliers à une largeur donnée (voir chaque section, y compris
// pendant les animations liées au scroll).
// Usage : node paliers.mjs <url> <prefixe> <largeur> <hauteur> <nombre_de_paliers> [--webgl]
// Puis : python planche.py planche.png <prefixe>-*.png --colonnes 8 --case 180x390
// Sous 1024 px, le contexte émule un écran tactile mobile. --webgl active le rendu WebGL logiciel
// (plus lent ; les captures peuvent alors expirer, elles sont simplement sautées).
import { chromium } from 'playwright';
const [,, url, prefixe = 'pal', w = '390', h = '844', n = '20', drapeau] = process.argv;
if (!url) { console.log('usage : node paliers.mjs <url> <prefixe> <l> <h> <n> [--webgl]'); process.exit(1); }
const args = drapeau === '--webgl' ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [];
const b = await chromium.launch({ args });
const mobile = +w < 1024;
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: mobile, isMobile: +w < 768 });
await ctx.addInitScript(() => { sessionStorage.setItem('intro', '1'); sessionStorage.setItem('crumbs-intro', '1'); });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let i = 0; i < +n; i++) {
  await p.evaluate((y) => window.scrollTo(0, y), Math.round((H * i) / (+n - 1)));
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${prefixe}-${String(i).padStart(2, '0')}.png`, timeout: 15000 }).catch(() => {});
}
console.log(n, 'paliers ->', prefixe + '-XX.png');
await b.close();
