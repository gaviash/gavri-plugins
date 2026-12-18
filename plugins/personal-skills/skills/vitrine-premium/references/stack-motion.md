# Stack de mouvement et extraits éprouvés

Sommaire : 1. Installation · 2. Squelette d'initialisation · 3. Fond par chapitre · 4. Intro passable · 5. Héros vivant · 6. Titres découpés · 7. Bandes défilantes · 8. Scène épinglée (vue éclatée, fissure, cassure) · 9. Fenêtre traversée (festons) · 10. Défilement horizontal + cartes 3D · 11. Curseur et aimants · 12. Physique de fin · 13. View Transitions · 14. Mobile, perf, accessibilité · 15. Pièges

## 1. Installation

Maquettes statiques : télécharger en local (pas de CDN au rendu final).
```bash
for f in gsap.min.js ScrollTrigger.min.js SplitText.min.js Observer.min.js; do curl -sfL "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/$f" -o vendor/$f; done
curl -sfL https://cdn.jsdelivr.net/npm/lenis@1.3.11/dist/lenis.min.js -o vendor/lenis.min.js
curl -sfL https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js -o vendor/matter.min.js
curl -sfL "https://cdn.jsdelivr.net/npm/ogl@1.0.11/+esm" -o vendor/ogl.mjs
```
GSAP 3.13 et tous ses plugins (SplitText, ScrollTrigger…) sont gratuits. En production React : `gsap` + `@gsap/react` (`useGSAP`) ou Motion ; Lenis existe en paquet npm.
Polices : auto-héberger les woff2 (latin + latin-ext), précharger la police du titre.

## 2. Squelette d'initialisation

```js
document.fonts.ready.then(() => {                 // SplitText a besoin des polices chargées
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // ancres : passer par Lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const c = document.querySelector(a.getAttribute("href")); if (!c) return;
    e.preventDefault(); lenis.scrollTo(c, { offset: -10, duration: 1.4, force: true });
    c.setAttribute("tabindex", "-1"); c.focus({ preventScroll: true });
  }));
  // 1) créer TOUTES les scènes épinglées, synchrones, dans l'ordre de la page
  // 2) puis les déclencheurs simples (titres, compteurs, couleur de fond)
  ScrollTrigger.sort(); ScrollTrigger.refresh();
  addEventListener("load", () => ScrollTrigger.refresh());
});
```
En-tête : se colle après 40 px, se cache en descendant, revient en remontant (par classe CSS, pas par tween à chaque scroll).

## 3. Fond par chapitre (alternance)

Un calque `.fond { position: fixed; inset: 0; z-index: -1 }`, sections transparentes avec `data-fond`. Règle robuste : **dernier chapitre commencé**.
```js
const chapitres = [{ st: ScrollTrigger.create({ trigger: ".heros", start: "top top" }), c: "#fff8ee" }]
  .concat([...document.querySelectorAll("[data-fond]")].map((s) => ({ st: ScrollTrigger.create({ trigger: s, start: "top 55%" }), c: s.dataset.fond })));
let couleur;
const maj = () => {
  const a = chapitres.filter((k) => scrollY >= k.st.start).pop() || chapitres[0];
  if (a.c !== couleur) { couleur = a.c; gsap.to(".fond", { backgroundColor: couleur, duration: 0.7, overwrite: true }); }
};
lenis.on("scroll", maj); addEventListener("scroll", maj, { passive: true }); ScrollTrigger.addEventListener("refresh", maj);
```
Variante « rideau » : un bord festonné ou une nappe (SVG) qui recouvre l'écran en `scrub` entre deux chapitres. Éviter les fondus entre deux couleurs saturées éloignées (ils passent par un gris sale) : coupure nette + forme qui roule.

## 4. Intro passable (≤ 2 s, une fois par session)

```html
<script>if (sessionStorage.getItem("intro")) document.documentElement.classList.add("sans-intro")</script>
```
Timeline : l'objet de marque se forme (ruban croisé + nœud SVG, cartons de mots, rideau), puis s'ouvre (`power3.in`), le papier se replie en `clip-path: inset(50% 0 50% 0)`, et l'entrée du héros démarre **pendant** la sortie (chevauchement ≈ 0,3 s). `["wheel","keydown","touchstart","pointerdown"]` → `tl.timeScale(4)`. Lenis arrêté pendant l'intro, relancé à la fin. Chaque carton de texte doit rester lisible ≥ 0,6 s.

## 5. Héros vivant (objets détourés en profondeur)

```js
gsap.set([pile, ombre], { xPercent: -50 });       // centrage par GSAP, jamais en CSS
const px = gsap.quickTo(pile, "x", { duration: 0.9, ease: "power3" });
const pr = gsap.quickTo(pile, "rotation", { duration: 0.9, ease: "power3" }); // pas "rotate"
const objets = flottes.map((f) => [gsap.quickTo(f, "x", { duration: 1.1 }), gsap.quickTo(f, "y", { duration: 1.1 }), +f.dataset.p]);
addEventListener("pointermove", (e) => {
  const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
  px(nx * 26); pr(nx * 7); objets.forEach(([x, y, p]) => { x(nx * 70 * p); y(ny * 50 * p); });
}, { passive: true });
```
`data-p` négatif = arrière-plan (léger flou), positif = premier plan. Flottement permanent sur l'`img` intérieure (`y`, `rotation`, `yoyo`, `sine.inOut`, durées aléatoires 2,2–3,8 s), démarré **dans le onComplete de l'entrée**, mis en pause quand le héros sort (`ScrollTrigger onToggle` → `pause()/resume()`). Entrée : objet principal qui tombe en `elastic.out(1, .55)`, objets secondaires en `back.out(2.6)` dans un ordre aléatoire, badge qui tourne, signature révélée en `clip-path: inset(0 100% 0 0)` → `0`.

## 6. Titres découpés

```js
const s = new SplitText(h, { type: "lines", mask: "lines" });          // révélation par ligne
gsap.from(s.lines, { yPercent: 110, stagger: 0.09, duration: 1, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 85%" } });
const c = new SplitText(h1, { type: "words,chars", wordsClass: "mot" }); // .mot { white-space: nowrap }
```
Varier les voix par chapitre (lignes masquées, lettres qui rebondissent, mots qui tombent, zoom) : la même entrée partout redevient générique.

## 7. Bandes défilantes liées à la vitesse

Deux bandes croisées (rotation opposée), contenu dupliqué, `xPercent` de 0 à -100 en `repeat: -1`. Vitesse : `ScrollTrigger.create({ onUpdate: (s) => { const v = s.getVelocity(); t.timeScale((1 + Math.min(Math.abs(v)/250, 7)) * (v < 0 ? -1 : 1)); gsap.to(t, { timeScale: v < 0 ? -1 : 1, duration: 1.2, overwrite: true }); } })`. Ne pas lire `scrollWidth` à chaque image.

## 8. Scène épinglée : vue éclatée, fissure, cassure

Tranches positionnées en % depuis le JSON de `tranches.py`. Timeline `scrub: 0.8`, `pin: true`, `end: "+=220%"` : écartement des tranches (`yPercent`, `rotation`), éclats éjectés (positions aléatoires bornées par la largeur de la scène, plus faibles sur mobile), **fissure dessinée d'abord** (`polyline` SVG, `stroke-dashoffset`, `vector-effect: non-scaling-stroke`), puis cassure : deux copies de la tranche découpées en `clip-path: polygon(...)` le long de la même ligne brisée, qui s'écartent. Annotations en fin de timeline (pastilles à l'intérieur de la scène sous 1200 px). Adoucir les bords de coupe par `mask-image` en dégradé.

## 9. Fenêtre traversée (festons)

```js
function festons(x, y, w, h, n) { // arcs bombés vers l'intérieur, comme une découpe de carton
  const pas = Math.max(w, h) / n, nx = Math.max(2, Math.round(w / pas)), ny = Math.max(2, Math.round(h / pas));
  const sx = w / nx, sy = h / ny, rx = sx * .62, ry = sy * .62; let d = `M${x} ${y}`;
  for (let i = 0; i < nx; i++) d += `a${rx} ${rx} 0 0 0 ${sx} 0`;
  for (let i = 0; i < ny; i++) d += `a${ry} ${ry} 0 0 0 0 ${sy}`;
  for (let i = 0; i < nx; i++) d += `a${rx} ${rx} 0 0 0 ${-sx} 0`;
  for (let i = 0; i < ny; i++) d += `a${ry} ${ry} 0 0 0 0 ${-sy}`;
  return d + "Z";
}
// t ∈ [0,1] : petite fenêtre décalée → déborde l'écran ; échelle = 1 + (sFin - 1) * t²
el.style.clipPath = `path("${festons(...)}")`;
```
Fond de section = matière (kraft), photo plein cadre dedans qui dézoome (1,45 → 1). Pas de `drop-shadow` pendant le zoom. Recalculer au `resize`. Tester Safari.

## 10. Défilement horizontal + cartes 3D

```js
gsap.matchMedia().add("(min-width: 861px)", () => {
  const dist = () => piste.scrollWidth - innerWidth;
  const hz = gsap.to(piste, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: .7, invalidateOnRefresh: true } });
  cartes.forEach((c) => gsap.fromTo(c.img, { yPercent: 30, rotation: -12 }, { yPercent: 0, rotation: 0, scrollTrigger: { trigger: c, containerAnimation: hz, start: "left 95%", end: "left 55%", scrub: .6 } }));
  piste.addEventListener("focusin", (e) => { /* faire défiler la page jusqu'à la carte focalisée */ });
});
```
Section en `overflow: clip`. Sous 861 px : défilement natif `scroll-snap`. Carte : `.fiche { perspective }` > `.tilt` (inclinaison souris, `rotationX/Y`) > `.carte` (retournement `rotateY(180deg)`, `backface-visibility: hidden`), `aria-hidden`/`tabindex`/`aria-expanded` mis à jour au retournement. Images détourées en `position: absolute; inset: 0; object-fit: contain`.

## 11. Curseur et boutons magnétiques

Curseur seulement si `(hover: hover) and (pointer: fine)` : pastille qui suit en `quickTo`, grossit avec un libellé sur `[data-curseur]`, change de couleur sur sections sombres ou claires. Aimants : `quickTo` x/y à 30–40 % de l'écart au centre, retour `elastic.out(1, .35)`. Survols dans `@media (hover: hover)`.

## 12. Physique de fin (Matter.js)

Canvas sous le texte (z-index), corps = détourés (cercle ou rectangle à coins arrondis), chute échelonnée au premier passage (IntersectionObserver), `MouseConstraint` uniquement sur pointeur fin (retirer ses écouteurs de molette sinon le scroll est bloqué), toucher = faire tomber un objet. Un seul `Runner.run`, `runner.enabled = visible`. Ombre de dessin coupée sur mobile. Limiter à ≈ 40 corps. Zone réservée sous le texte sur mobile (`padding-bottom`).

## 13. View Transitions entre pages

`@view-transition { navigation: auto; }` dans les deux pages ; même `view-transition-name` unique (`v-<id>`) sur le visuel de la liste et celui de la fiche. Chrome/Edge/Safari récents ; repli : navigation normale.

## 14. Mobile, performance, accessibilité

- `html { overflow-x: clip }`, scènes en `overflow: clip`.
- Héros mobile : titre, produit, action dans le premier écran ; objets flottants dans les coins, jamais sur le texte.
- Détourés en 640 px, logo ≈ 400 px, `sizes` justes, photo du héros en `fetchpriority="high"`.
- Pas de `will-change` permanent sur des dizaines d'éléments ; boucles en pause hors écran ; WebGL rendu seulement après interaction récente.
- Lien d'évitement, focus visible adapté à chaque fond (pas de bleu sur orange), contrastes AA, `alt` utiles, décor en `aria-hidden`.
- `prefers-reduced-motion` : décision client. Si on respecte : états finaux, pas de Lenis, pas d'épingles ; si on anime toujours : le documenter.

## 15. Pièges

Voir le tableau complet dans `lecons.md` § 6. Les plus coûteux : épingles créées dans le désordre, alias `rotate` dans `quickTo`, centrage CSS repris par GSAP, image en `height: 100%` dans une grille, `lenis.stop()` qui bloque `scrollTo`, SplitText avant les polices.
