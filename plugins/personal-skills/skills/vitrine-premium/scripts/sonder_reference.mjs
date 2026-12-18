// Étudie un site de référence en vrai : intro, réaction à la souris, défilement, stack technique.
// Usage : node sonder_reference.mjs <url> <dossier_sortie> [largeur=1440] [hauteur=900]
// Sorties : intro-<ms>.png, souris-a/b.png (le diff montre ce qui suit la souris), palier-XX.png,
//           stack.json (bibliothèques détectées, scripts chargés, épingles, canvas/WebGL, vidéos).
// À lire ensuite : que se passe-t-il à l'entrée, qu'est-ce qui suit la souris, qu'est-ce qui est lié
// au scroll, quand le fond change, quel est le moment signature. Copier le niveau, jamais le contenu.
import { chromium } from 'playwright';
import fs from 'fs';
const [,, url, out = 'reference', W = '1440', H = '900'] = process.argv;
if (!url) { console.log('usage : node sonder_reference.mjs <url> <dossier> [largeur] [hauteur]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +W, height: +H } });
const t0 = Date.now();
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch((e) => console.log('chargement :', e.message));
for (const t of [300, 800, 1500, 2500, 4000, 6500]) {
  const w = t - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w);
  await p.screenshot({ path: `${out}/intro-${t}.png` }).catch(() => {});
}
// bandeau de consentement : on tente la fermeture la plus neutre
for (const texte of ['Refuser', 'Tout refuser', 'Reject', 'Decline', 'Accepter', 'Accept']) {
  const bouton = p.getByRole('button', { name: new RegExp(texte, 'i') }).first();
  if (await bouton.isVisible().catch(() => false)) { await bouton.click().catch(() => {}); break; }
}
await p.mouse.move(+W * 0.15, +H * 0.2, { steps: 8 }); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/souris-a.png` });
await p.mouse.move(+W * 0.85, +H * 0.8, { steps: 12 }); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/souris-b.png` });
const stack = await p.evaluate(() => ({
  gsap: !!window.gsap, scrollTrigger: !!window.ScrollTrigger, lenis: !!window.lenis || document.documentElement.classList.contains('lenis'),
  locomotive: !!document.querySelector('[data-scroll-container]'), three: !!window.THREE, swiper: !!window.Swiper,
  framer: !!document.querySelector('[data-framer-component-type], [data-framer-name]'), webflow: !!window.Webflow,
  canvas: document.querySelectorAll('canvas').length, videos: document.querySelectorAll('video').length,
  scripts: [...document.scripts].map((s) => s.src).filter(Boolean).slice(0, 40),
  hauteur: document.documentElement.scrollHeight,
}));
const n = 16;
for (let i = 0; i < n; i++) {
  await p.mouse.wheel(0, (stack.hauteur - +H) / n);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/palier-${String(i).padStart(2, '0')}.png` }).catch(() => {});
}
stack.epingles = await p.evaluate(() => (window.ScrollTrigger ? ScrollTrigger.getAll().filter((s) => s.pin).length : null));
fs.writeFileSync(`${out}/stack.json`, JSON.stringify(stack, null, 2));
console.log(JSON.stringify(stack, null, 1));
await b.close();
