// Audit responsive automatique : pour chaque page et chaque largeur (320 → 1920), parcourt toute la
// page, mesure le débordement horizontal, repère les textes et contrôles qui sortent de l'écran et
// compte les erreurs JavaScript. Capture le premier écran de chaque combinaison dans ./resp/.
// Usage : node audit_responsive.mjs <base_url> "<page1>,<page2>,…" [largeurs=320,390,768,1024,1280,1440,1920]
// Exemple : node audit_responsive.mjs http://127.0.0.1:8765/ "index.html,commande.html"
// Limite : ne voit pas un texte de la même couleur que son fond ni un titre coupé par overflow:hidden.
// Toujours regarder aussi les planches (paliers.mjs + planche.py) à 320, 768, 1024 et 1440.
import { chromium } from 'playwright';
import fs from 'fs';
const [,, base, liste, larg = '320,390,768,1024,1280,1440,1920'] = process.argv;
if (!base || !liste) { console.log('usage : node audit_responsive.mjs <base_url> "<pages>" [largeurs]'); process.exit(1); }
const hauteurs = { 320: 640, 390: 844, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };
fs.mkdirSync('resp', { recursive: true });
const b = await chromium.launch();
let echecs = 0;
for (const page of liste.split(',')) for (const w of larg.split(',').map(Number)) {
  const h = hauteurs[w] || Math.round(w * 0.65);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, isMobile: w < 768 });
  await ctx.addInitScript(() => { sessionStorage.setItem('intro', '1'); sessionStorage.setItem('crumbs-intro', '1'); });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', (e) => err.push(e.message));
  await p.goto(base + page, { waitUntil: 'networkidle' }).catch(() => {});
  await p.waitForTimeout(2500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  let deb = 0; const hors = new Map();
  for (let y = 0; y <= H + h; y += Math.round(h * 0.6)) {
    await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(260);
    const r = await p.evaluate(() => {
      const W = document.documentElement.clientWidth, out = [];
      for (const el of document.querySelectorAll('a, button, input, label, h1, h2, h3, p, li, dt, dd')) {
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || el.closest('[aria-hidden="true"]')) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
        if (r.right <= W + 2 && r.left >= -2) continue;
        let a = el.parentElement, coupe = false;   // un ancêtre qui défile ou rogne et reste dans l'écran = normal
        while (a && a !== document.body) {
          if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(a).overflowX)) { const ar = a.getBoundingClientRect(); if (ar.right <= W + 2 && ar.left >= -2) { coupe = true; break; } }
          a = a.parentElement;
        }
        if (!coupe) out.push(`${el.tagName.toLowerCase()} « ${(el.textContent || '').trim().slice(0, 40)} » [${Math.round(r.left)}→${Math.round(r.right)}]`);
      }
      return { d: document.documentElement.scrollWidth - W, out };
    });
    deb = Math.max(deb, r.d); r.out.forEach((o) => hors.set(o.replace(/\[.*\]/, ''), o));
  }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  await p.screenshot({ path: `resp/${page.replace(/[\/?=.&]/g, '_')}-${w}.png`, timeout: 12000 }).catch(() => {});
  const ok = deb <= 1 && !hors.size && !err.length; if (!ok) echecs++;
  console.log(`${ok ? 'OK ' : '!! '} ${page} @${w}  débordement:${deb}px  erreurs:${err.length}${hors.size ? '\n     ' + [...hors.values()].slice(0, 6).join('\n     ') : ''}`);
  await ctx.close();
}
await b.close();
console.log(echecs ? `${echecs} combinaison(s) à corriger` : 'tout est propre');
