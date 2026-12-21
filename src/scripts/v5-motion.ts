/* ============================================================================
   v5-motion.ts: the calm, premium motion of v5 pages (Jayson, 2026-12-09).
   ----------------------------------------------------------------------------
   Slow ease-outs, small distances, everything once. Native scroll: no
   smooth-scroll library, no pinning. Loaded with a dynamic import after the
   page has painted, so nothing waits on GSAP. Everything is visible without
   JS; gsap.matchMedia() runs the motion only when the visitor allows it and
   reverts it if they switch reduced motion on.
     [data-v5-split]  hero title: lines rise out of a mask, 1.2 s, 0.1 s apart
     [data-v5-head]   home mesh head (the v4/v3 hero motion, Jayson 2026-12-10):
                      fades up after the name; on a mouse it tilts away from
                      the cursor while the name drifts the other way; on touch
                      it drifts up gently as the page scrolls
     [data-v5-fade]   hero lines, contact rows: fade and rise 16 px
     [data-v5-mark]   the account logos in the hero poster pop in one by one
     .v5-app          the hero tool icons pop in one by one after the accounts
     EACH             every other block (notes, post picker tiles, phone, strip,
                      analytics, contact heading, footer) fades and rises as it
                      scrolls in, top to bottom (Jayson, 2026-12-09: "show each
                      element from top to bottom following the scroll")
     .v5-reveal       shelves, as they scroll in: titles and text fade in
                      word by word, then each item (result tile, post stage)
                      fades and rises 24 px, one after another
     .v5-how__step    one card at a time, in order: box, number, name, then its
                      text word by word; the next card starts when it is done
     .v5-stage        the one-phone selected work fades and rises as an item
     [data-v5-video]  post videos: play button, pause on scroll away
     [data-v5-count]  the first number in a result counts up once, 1.4 s
     [data-v5-arrow]  contact arrow: flies in, nudges up-right twice, rests
                      (done in under 5 s, WCAG 2.2.2)
   The contact heading's hover roll (scripts/roll.ts) runs either way: it
   moves only on hover.
   ========================================================================= */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { rollRandom } from './roll';

gsap.registerPlugin(ScrollTrigger, SplitText);
rollRandom();

const EASE = 'expo.out';
const swapped = document.documentElement.classList.contains('v5-swap');
/* A role page reached by the swap waits its turn: name and role, then accounts and tools, then the sections.
   Milliseconds from the start of the glide; HeroSwap.astro's CSS keeps each part hidden until then. */
const SIDE_AT = 950;
const PAGE_AT = 1700;
const roleSwap = swapped && !!document.querySelector('.v5-hero');
const until = (ms: number) => Math.max(0, ((window as { v5SwapAt?: number }).v5SwapAt ?? 0) + ms - performance.now());
const once = (trigger: Element, start = 'top 85%') => ({ trigger, start, once: true });

const MOTION = '(prefers-reduced-motion: no-preference)';

gsap.matchMedia().add(MOTION, () => {
  const restores: Array<() => void> = [];
  /* All: the home hero has an outline copy of the name that must rise with it. */
  for (const title of document.querySelectorAll<HTMLElement>('[data-v5-split]')) {
    /* The /v5/ home name has its own intro (heroIntro). */
    if (title.closest('[data-v5-intro]')) continue;
    /* The title has just glided in from the home (HeroSwap.astro). */
    if (swapped) continue;
    SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      /* Unsplit once risen: the line masks would clip the logos' shadows. */
      onSplit: (self) => {
        gsap.set(title, { visibility: 'visible' });
        return gsap.from(self.lines, { yPercent: 110, duration: 1.2, ease: EASE, stagger: 0.1, onComplete: () => self.revert() });
      },
    });
  }

  heroHead(restores);

  /* The accounts, the tools label, then the tool icons one by one. */
  const delay = (normal: number, swap: number) => (roleSwap ? until(SIDE_AT) / 1000 + swap : normal);
  gsap.from('.v5-hero [data-v5-fade]', { opacity: 0, y: 16, duration: 1, ease: EASE, delay: delay(0.35, 0.2), stagger: 0.1 });
  gsap.from('[data-v5-mark]', { opacity: 0, scale: 0.5, y: '0.2em', duration: 1, ease: EASE, delay: delay(0.7, 0), stagger: 0.12 });
  gsap.from('.v5-hero .v5-app', { opacity: 0, y: 10, scale: 0.85, duration: 0.8, ease: EASE, delay: delay(0.9, 0.3), stagger: 0.06 });

  return () => {
    for (const r of restores) r();
  };
});

/* Everything below the hero. */
const pageMotion = () => gsap.matchMedia().add(MOTION, () => {
  const restores: Array<() => void> = [];
  /* Word by word: shelf titles, their one-liners and the text inside items. */
  const WORDS = '.shelf__label, .shelf__title, .shelf__idea, .v5-proof__text';
  for (const el of gsap.utils.toArray<HTMLElement>(`.v5-reveal :is(${WORDS})`)) {
    SplitText.create(el, {
      type: 'words',
      /* No aria-label: it is not allowed on p/span (Lighthouse accessibility 96, 2026-12-20); the word spans read fine. */
      aria: 'none',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.words, { opacity: 0, y: '0.35em', duration: 0.9, ease: EASE, stagger: 0.035, scrollTrigger: once(el, 'top 88%') }),
    });
  }

  /* Item by item: each result tile fades and rises in turn. */
  const ITEMS = '.v5-proof__item';
  for (const group of gsap.utils.toArray<HTMLElement>('.v5-reveal')) {
    const items = group.querySelectorAll(ITEMS);
    if (items.length) {
      gsap.from(items, { opacity: 0, y: 24, duration: 1, ease: EASE, stagger: 0.12, scrollTrigger: once(items[0]!, 'top 88%') });
    }
  }

  /* How I work, one step at a time (round 12, Jayson: "show the first step,
     then next, then next, until complete"). Each card plays box, number,
     name, then its words; the next card waits until the one before it has
     finished AND it has scrolled into view, so the process reads in order. */
  let previous: Promise<unknown> = Promise.resolve();
  for (const step of gsap.utils.toArray<HTMLElement>('.v5-how__step')) {
    const words = SplitText.create(step.querySelector('p')!, { type: 'words', aria: 'none' }).words;
    const tl = gsap
      .timeline({ paused: true })
      .from(step, { opacity: 0, y: 24, scale: 0.97, duration: 0.6, ease: EASE })
      .from(step.querySelector('.v5-how__num'), { opacity: 0, y: 10, duration: 0.4, ease: EASE }, '-=0.25')
      .from(step.querySelector('.v5-how__name'), { opacity: 0, y: 12, duration: 0.5, ease: EASE }, '-=0.2')
      .from(words, { opacity: 0, y: '0.35em', duration: 0.5, ease: EASE, stagger: 0.025 }, '-=0.25');
    const inView = new Promise((r) => ScrollTrigger.create({ trigger: step, start: 'top 88%', once: true, onEnter: r }));
    previous = Promise.all([previous, inView]).then(() => new Promise((done) => tl.eventCallback('onComplete', done).play()));
  }

  /* Every remaining block, top to bottom as it scrolls in; blocks that enter
     together stagger in page order. Only blocks visible on load (a hidden
     post's analytics would stay at opacity 0 if it were picked later). */
  const EACH = '.shelf__note, .v5-picker > li, .v5-stage__view, .v5-stage__strips, .v5-stage__details, .v5-contact__title';
  const each = gsap.utils.toArray<HTMLElement>(EACH);
  if (each.length) {
    gsap.set(each, { opacity: 0, y: 24 });
    ScrollTrigger.batch(each, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.12 }),
    });
  }

  /* The footer sits at the very bottom, so it reveals as soon as its top shows. */
  const foot = document.querySelector('.v5-footer__inner');
  if (foot) gsap.from(foot, { opacity: 0, y: 16, duration: 1, ease: EASE, scrollTrigger: once(foot, 'top bottom') });

  for (const el of gsap.utils.toArray<HTMLElement>('[data-v5-count]')) {
    const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && /\d/.test(n.textContent ?? ''));
    const match = node?.textContent?.match(/\d[\d,]*/);
    if (!node || !match) continue;
    const text = node.textContent!;
    const target = Number(match[0].replace(/,/g, ''));
    const n = { v: 0 };
    const paint = () => {
      node.textContent = text.replace(match[0], Math.round(n.v).toLocaleString('en-US'));
    };
    /* The real number shows until the count starts, and comes back if
       reduced motion switches on mid-count (matchMedia reverts the tween). */
    gsap.to(n, { v: target, duration: 1.4, ease: 'power3.out', onUpdate: paint, scrollTrigger: once(el, 'top 95%') });
    restores.push(() => (node.textContent = text));
  }

  const rows = gsap.utils.toArray<HTMLElement>('.v5-contact [data-v5-fade]');
  if (rows.length) {
    gsap.from(rows, { opacity: 0, y: 16, duration: 1, ease: EASE, stagger: 0.1, scrollTrigger: once(rows[0]!, 'top 92%') });
  }

  const arrow = document.querySelector('[data-v5-arrow]');
  if (arrow) {
    gsap
      .timeline({ scrollTrigger: once(arrow, 'top 80%') })
      .from(arrow, { xPercent: -120, yPercent: 120, opacity: 0, duration: 1.1, ease: EASE })
      .to(arrow, { xPercent: 14, yPercent: -14, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 3 }, '+=0.3');
  }
  return () => {
    for (const r of restores) r();
  };
});
/* Just before the CSS lets the sections show, so nothing flashes. */
if (roleSwap) setTimeout(pageMotion, until(PAGE_AT - 50));
else pageMotion();

/* Post videos (Jayson, 2026-12-09): never autoplay. The play button starts
   one with sound and hides; clicking the video pauses it and the button
   returns; scrolling it out of view pauses it. video.ts pauses any other
   video when one starts. Runs with or without reduced motion. */
for (const v of document.querySelectorAll<HTMLVideoElement>('video[data-v5-video]')) {
  const clip = v.parentElement!;
  const btn = clip.querySelector<HTMLButtonElement>('[data-v5-play]');
  if (!btn) continue;
  const title = btn.getAttribute('aria-label')!.replace(/^Play video: /, '');
  const toggle = () => (v.paused ? void v.play() : v.pause());
  btn.addEventListener('click', toggle);
  v.addEventListener('click', toggle);
  const sync = () => {
    clip.toggleAttribute('data-playing', !v.paused);
    btn.setAttribute('aria-label', `${v.paused ? 'Play' : 'Pause'} video: ${title}`);
  };
  for (const ev of ['play', 'pause', 'ended']) v.addEventListener(ev, sync);
  new IntersectionObserver(([e]) => {
    if (!e!.isIntersecting && !v.paused) v.pause();
  }, { threshold: 0.2 }).observe(v);
}

/* The home hero's head, ported from v3-motion.ts (heroHeadReveal, heroTilt, heroParallax). */
function heroHead(restores: Array<() => void>): void {
  const hero = document.querySelector<HTMLElement>('[data-v5-hero]');
  const head = document.querySelector<HTMLElement>('[data-v5-head]');
  if (!hero || !head) return;
  if (hero.hasAttribute('data-v5-intro')) {
    /* First visit only: HomeHero.astro sets the class. */
    if (document.documentElement.classList.contains('v5-intro')) heroIntro(hero, head);
  } else gsap.from(head, { autoAlpha: 0, y: 24, duration: 1, delay: 0.6, ease: EASE });

  const img = head.querySelector('img') ?? head;
  gsap.set(img, { transformPerspective: 800 });
  const quick = (el: Element, prop: string) => gsap.quickTo(el, prop, { duration: 0.8, ease: 'power3.out' });
  const [hx, hy, ry, rx] = [quick(img, 'x'), quick(img, 'y'), quick(img, 'rotationY'), quick(img, 'rotationX')];
  const names = [...hero.querySelectorAll('[data-v5-split]')].map((el) => quick(el, 'x'));
  /* ox, oy in -1..1: the head turns toward the cursor or the phone's tilt, the name drifts against it. */
  const tilt = (ox: number, oy: number) => {
    hx(-ox * 12);
    hy(-oy * 8);
    ry(ox * 3);
    rx(-oy * 3);
    for (const x of names) x(ox * 6);
  };

  if (!window.matchMedia('(pointer: fine)').matches) {
    gsap.fromTo(head, { yPercent: 0 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gyro(hero, tilt, restores);
    return;
  }
  const onMove = (e: PointerEvent) => {
    const r = hero.getBoundingClientRect();
    tilt(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => tilt(0, 0);
  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', onLeave);
  restores.push(() => {
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
  });
}

/* Phones and tablets (Jayson, 2026-12-11): tilting the device turns the head and drifts the name, like
   the cursor does on desktop. The resting angle is learnt and slowly follows the hand, so any way the phone
   is held reads as level. iOS (and Chrome 152+, where asked) shows its motion prompt only after a tap, so the
   first tap on the hero asks; elsewhere it just works. Needs HTTPS (it stays still on a plain http preview).
   shortcut: portrait axes only; landscape swaps them, upgrade with screen.orientation.angle if wanted. */
function gyro(hero: HTMLElement, tilt: (ox: number, oy: number) => void, restores: Array<() => void>): void {
  let base: { b: number; g: number } | null = null;
  const clamp = gsap.utils.clamp(-1, 1);
  const onTurn = (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return;
    base ??= { b: e.beta, g: e.gamma };
    base.b += (e.beta - base.b) * 0.01;
    base.g += (e.gamma - base.g) * 0.01;
    tilt(clamp((e.gamma - base.g) / 20), clamp((e.beta - base.b) / 20));
  };
  addEventListener('deviceorientation', onTurn);
  const ask = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
  const onTap = () => {
    if (!base) ask?.call(DeviceOrientationEvent).catch(() => {});
  };
  if (ask) hero.addEventListener('click', onTap, { once: true });
  restores.push(() => {
    removeEventListener('deviceorientation', onTurn);
    hero.removeEventListener('click', onTap);
  });
}

/* The /v5/ home intro (Jayson, 2026-12-11). The head fades in big and sharpens at the centre of the
   screen, then glides down to its place; JAYSON and MERCADO rise letter by letter at the centre and slide
   into their spots, the next starting as the last one leaves; ERBOILA rises over the head too, but on its
   own line, and slides sideways only, so it never crosses MERCADO (Jayson, 2026-12-14). On phones MERCADO and
   ERBOILA rise in place. Filled and outline names move as one. A scroll, swipe or key plays the rest
   fast, so nobody waits. */
function heroIntro(hero: HTMLElement, head: HTMLElement): void {
  const cx = document.documentElement.clientWidth / 2;
  const cy = innerHeight / 2;
  const toCentre = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2), h: r.height };
  };
  const h = toCentre(head);
  const big = gsap.utils.clamp(1.15, 1.4, (innerHeight * 0.92) / h.h);
  const fill = [...hero.querySelectorAll('.v5-home__name:not(.v5-home__name--outline) .v5-home__word')];
  const line = [...hero.querySelectorAll('.v5-home__name--outline .v5-home__word')];
  /* No char masks: they clip the A and Y diagonals. Each word clips only below its own line, and the
     split is kept (never reverted) because reverting brings kerning back and the letters jump. */
  const split = (w: Element) => SplitText.create(w, { type: 'chars' });
  /* Side by side (desktop) every word slides in from the centre. Stacked under the head (phone, tablet)
     only the first does: the others would cross the words above them. */
  const viaCentre = (i: number) => i === 0 || matchMedia('(min-width: 64rem)').matches;
  const pairs = fill.map((w, i) => {
    const chars = [split(w), split(line[i]!)];
    const at = viaCentre(i) ? toCentre(w) : { x: 0, y: 0 };
    if (i === fill.length - 1) at.y = 0; // the last word stays on its own line
    return { els: [w, line[i]!], at, chars };
  });

  gsap.set(head, { x: h.x, y: h.y, scale: big, autoAlpha: 0, filter: 'blur(14px)' });
  for (const p of pairs) {
    gsap.set(p.els, { x: p.at.x, y: p.at.y, clipPath: 'inset(-1em -1em 0 -1em)' });
    for (const s of p.chars) gsap.set(s.chars, { yPercent: 105 });
  }
  document.documentElement.classList.remove('v5-intro');

  const tl = gsap.timeline({ onComplete: () => gsap.set(pairs.flatMap((p) => p.els), { clearProps: 'clipPath' }) });
  tl.to(head, { autoAlpha: 1, filter: 'blur(0px)', scale: big * 0.97, duration: 1.1, ease: 'power2.out' }, 0.15)
    .to(head, { x: 0, y: 0, scale: 1, duration: 1.2, ease: 'expo.inOut' }, 1.15)
    .set(head, { clearProps: 'filter' });
  pairs.forEach((p, i) => {
    const at = 1.75 + i * 0.85;
    for (const s of p.chars) tl.to(s.chars, { yPercent: 0, duration: 0.6, ease: 'expo.out', stagger: 0.035 }, at);
    if (viaCentre(i)) tl.to(p.els, { x: 0, y: 0, duration: 0.8, ease: 'expo.inOut' }, at + 0.55);
  });

  /* The role line follows the name. */
  const roles = hero.querySelector('[data-v5-roles]');
  if (roles) {
    tl.from(roles, { autoAlpha: 0, y: 16, duration: 0.8, ease: EASE }, '-=0.35');
    tl.call(() => roles.querySelector('[data-tip]')?.setAttribute('data-tip-hint', ''));
  }

  const hurry = () => tl.timeScale(4);
  for (const t of ['wheel', 'touchstart', 'keydown']) addEventListener(t, hurry, { once: true, passive: true });
}
