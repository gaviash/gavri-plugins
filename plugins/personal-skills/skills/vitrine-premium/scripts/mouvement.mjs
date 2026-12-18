// Vérifie qu'une page bouge réellement et que la stack d'animation tourne.
// Usage : node mouvement.mjs <url> [--reduit]
//   --reduit : émule prefers-reduced-motion: reduce (pour vérifier la politique choisie avec le client).
// Mesure : intro visible au début, Lenis actif, nombre de tweens GSAP actifs, épingles ScrollTrigger,
// part de pixels qui changent entre deux captures à 1 s d'intervalle avec la souris déplacée.
import { chromium } from 'playwright';
import { execSync } from 'child_process';
const [,, url, drapeau] = process.argv;
if (!url) { console.log('usage : node mouvement.mjs <url> [--reduit]'); process.exit(1); }
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: drapeau === '--reduit' ? 'reduce' : 'no-preference' });
const p = await ctx.newPage(); const err = [];
p.on('pageerror', (e) => err.push(e.message));
await p.goto(url, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(400);
const intro = await p.evaluate(() => { const i = document.querySelector('.intro, [class*="intro"], .cartons'); return !!i && getComputedStyle(i).display !== 'none'; });
await p.waitForTimeout(5500);
const etat = await p.evaluate(() => ({
  lenis: document.documentElement.classList.contains('lenis'),
  tweensActifs: window.gsap ? gsap.globalTimeline.getChildren(true, true, false).filter((t) => t.isActive()).length : null,
  epingles: window.ScrollTrigger ? ScrollTrigger.getAll().filter((s) => s.pin).length : null,
}));
await p.mouse.move(400, 300); await p.screenshot({ path: 'mvt-a.png' });
await p.mouse.move(1100, 600, { steps: 10 }); await p.waitForTimeout(1000); await p.screenshot({ path: 'mvt-b.png' });
const diff = execSync(`python -c "from PIL import Image, ImageChops; a=Image.open('mvt-a.png').convert('L'); b=Image.open('mvt-b.png').convert('L'); d=ImageChops.difference(a,b).point(lambda v:255 if v>24 else 0); print(round(d.histogram()[255]/(a.width*a.height)*100,2))"`).toString().trim();
console.log(JSON.stringify({ url, introVisible: intro, ...etat, pixelsQuiBougent: diff + ' %', erreurs: err }, null, 1));
await b.close();
