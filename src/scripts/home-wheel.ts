/* ============================================================================
   home-wheel.ts: the /v5/ home work wheel and its box (Jayson, 2026-12-11).
   ----------------------------------------------------------------------------
   [data-ww]        no-preference: turns live (tall section, sticky screen);
                    scroll turns the wheel clockwise, one card per step, and
                    snaps a card to the top. Reduced motion: the CSS grid.
   [data-ww-card]   a link to the case; a plain click opens the box instead
                    (new-tab clicks still follow the link).
   [data-ww-box]    a modal dialog. The frame takes the piece's own shape
                    (the card poster's ratio, then the video's own), opens at
                    the card's size and place with its caption above; scroll
                    (wheel, touch drag, arrow keys) grows it to the largest
                    size of its own shape that fits the screen (never
                    letterboxed), and back. A tip over the piece says so, once
                    per visit. X, Esc or a click outside shrinks
                    it into its card, by size and place, never stretched. The page does not scroll while
                    it is open. A video plays with its sound and controls; closing
                    fades the sound out and the wheel's card plays on, muted.
   data-ideas       DRAFT card ideas (WorkWheel.astro, /v5/cards/<n>/):
                    1 active card plays, 2 own shape + caption, 3 open from
                    the card, 4 colour glow, 5 tilt and shine.
   ========================================================================= */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const section = document.querySelector<HTMLElement>('[data-ww]');
const wheel = section?.querySelector<HTMLElement>('[data-ww-wheel]');
const box = section?.querySelector<HTMLDialogElement>('[data-ww-box]');
const ideas = new Set((section?.dataset.ideas ?? '').split(' ').filter(Boolean).map(Number));
const cards = [...(section?.querySelectorAll<HTMLAnchorElement>('[data-ww-card]') ?? [])];
const pad = (k: number) => String(k).padStart(2, '0');

/* Run fn once the card's picture has loaded (pictures load eagerly when an idea needs their size or colour). */
const whenLoaded = (img: HTMLImageElement | null, fn: (img: HTMLImageElement) => void) => {
  if (!img) return;
  if (img.complete && img.naturalWidth) fn(img);
  else img.addEventListener('load', () => fn(img), { once: true });
};

/* Idea 4: the picture's main colour, weighted toward its most colourful pixels. Every card glows
   (Jayson, 2026-12-11); a greyish picture's glow is fainter so it reads as a soft shadow, not haze. */
const mainColour = (img: HTMLImageElement) => {
  const c = document.createElement('canvas');
  c.width = c.height = 12;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, 12, 12);
  const d = g.getImageData(0, 0, 12, 12).data;
  let r = 0, gr = 0, b = 0, w = 0;
  for (let i = 0; i < d.length; i += 4) {
    const s = Math.max(d[i]!, d[i + 1]!, d[i + 2]!) - Math.min(d[i]!, d[i + 1]!, d[i + 2]!) + 8;
    r += d[i]! * s; gr += d[i + 1]! * s; b += d[i + 2]! * s; w += s;
  }
  const rgb = [r / w, gr / w, b / w];
  const sat = (Math.max(...rgb) - Math.min(...rgb)) / Math.max(...rgb, 1);
  return { rgb: rgb.map(Math.round).join(' '), alpha: sat < 0.3 ? 0.4 : 0.65 };
};

if (ideas.has(2) || ideas.has(4)) {
  for (const c of cards) {
    const img = c.querySelector<HTMLImageElement>('.ww__media img');
    if (img) img.loading = 'eager';
    whenLoaded(img, (im) => {
      if (ideas.has(2)) c.style.setProperty('--ar', String(im.naturalWidth / im.naturalHeight));
      const glow = ideas.has(4) && mainColour(im);
      if (glow) {
        c.style.setProperty('--glow', glow.rgb);
        c.style.setProperty('--glow-a', String(glow.alpha));
        c.classList.add('has-glow');
      }
    });
  }
}

/* The card at the top of the wheel (ideas 1 and 2). */
let active = -1;
const setActive = (i: number) => {
  if (i === active || !section) return;
  active = i;
  cards.forEach((c, k) => {
    c.classList.toggle('is-active', k === i);
    if (ideas.has(1) && !reduce) playIn(c, k === i);
  });
  const now = section.querySelector<HTMLElement>('[data-ww-now]');
  const c = cards[i];
  if (now && c) {
    now.querySelector('[data-ww-now-n]')!.textContent = `${pad(i + 1)} / ${pad(cards.length)}`;
    now.querySelector('[data-ww-now-t]')!.textContent = c.dataset.title ?? '';
    now.querySelector('[data-ww-now-k]')!.textContent = c.dataset.kind ?? '';
    if (!reduce) gsap.fromTo(now, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' });
  }
};
/* Idea 1: the top card plays its loop muted over its poster; the others pause. */
const playIn = (c: HTMLAnchorElement, on: boolean) => {
  if (!c.dataset.video || c.dataset.hold !== undefined) return;
  let v = c.querySelector('video');
  if (on && !v) {
    v = Object.assign(document.createElement('video'), { src: c.dataset.video, muted: true, loop: true, playsInline: true, preload: 'auto' });
    v.setAttribute('aria-hidden', 'true');
    c.querySelector('.ww__media')!.append(v);
  }
  if (v) {
    if (on) v.play().catch(() => {});
    else v.pause();
  }
};

/* ---- the wheel ---- */
if (section && wheel && !reduce) {
  const n = wheel.children.length;
  section.classList.add('is-live');
  if (n > 1) {
    const step = 360 / n;
    /* The wheel is a full circle, so the last cards would come round on the left at the start and the
       first ones on the right at the end. A card more than half a turn from the top is hidden: at the
       start nothing sits on the right, at the end nothing on the left (Jayson, 2026-12-18). Half a turn
       is under the screen, so a card never vanishes in view. */
    const hideFar = () => {
      const p = (gsap.getProperty(wheel, 'rotation') as number) / step;
      cards.forEach((c, j) => (c.style.visibility = Math.abs(p - j) > n / 2 ? 'hidden' : ''));
    };
    hideFar();
    gsap.to(wheel, {
      rotation: (n - 1) * step,
      ease: 'none',
      onUpdate: hideFar,
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.4,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, ease: 'power2.inOut' },
        onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
      },
    });
  }
  setActive(0);
}

/* Idea 5: the picture tilts toward the cursor and a light follows it; on phones, the device tilt moves
   the top card (once motion access is allowed, e.g. by the tap on the home hero). */
if (ideas.has(5) && !reduce) {
  const tiltTo = (c: HTMLAnchorElement, ox: number, oy: number, on: boolean) => {
    const m = c.querySelector<HTMLElement>('.ww__media')!;
    gsap.to(m, { rotationY: ox * 9, rotationX: -oy * 9, transformPerspective: 700, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
    m.style.setProperty('--mx', `${50 + ox * 50}%`);
    m.style.setProperty('--my', `${50 + oy * 50}%`);
    m.style.setProperty('--shine', on ? '1' : '0');
  };
  for (const c of cards) {
    c.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = c.getBoundingClientRect();
      tiltTo(c, ((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1, true);
    });
    c.addEventListener('pointerleave', () => tiltTo(c, 0, 0, false));
  }
  if (!matchMedia('(pointer: fine)').matches) {
    let base: { b: number; g: number } | null = null;
    const clamp = gsap.utils.clamp(-1, 1);
    addEventListener('deviceorientation', (e) => {
      const c = cards[active];
      if (!c || e.beta == null || e.gamma == null) return;
      base ??= { b: e.beta, g: e.gamma };
      base.b += (e.beta - base.b) * 0.01;
      base.g += (e.gamma - base.g) * 0.01;
      tiltTo(c, clamp((e.gamma - base.g) / 20), clamp((e.beta - base.b) / 20), true);
    });
  }
}

/* ---- the box ---- */
const STEP = 1 / 700; // grow per pixel of scroll

if (section && box) {
  const frame = box.querySelector<HTMLElement>('[data-ww-frame]')!;
  const stage = frame.parentElement!;
  const title = box.querySelector<HTMLElement>('[data-ww-title]')!;
  const cap = box.querySelector<HTMLElement>('[data-ww-cap]')!;
  const tip = box.querySelector<HTMLElement>('[data-ww-tip]')!;
  let tipTimer = 0;
  let tipSeen = false; // the tip shows on the first open of a visit only
  const kind = box.querySelector<HTMLElement>('[data-ww-kind]')!;
  const link = box.querySelector<HTMLAnchorElement>('[data-ww-link]')!;
  let card: HTMLAnchorElement | null = null;
  let ratio = 1;
  let grow = 0;
  /* The box opens at the card's own size and place (Jayson, 2026-12-11: "make the same size"). */
  let startW = 0;
  let startH = 0;
  let lift = 0;
  let closing = false;

  /* Contain-fit of the piece's ratio in a w x h area. */
  const fit = (w: number, h: number) => (w / h > ratio ? { w: h * ratio, h } : { w, h: w / ratio });
  /* grow 0 to 0.5: from the card's size and place to the largest box of its ratio that fits, centred,
     with its caption above it.
     grow 0.5 to 1: on to the largest box of its ratio that fits the whole screen, caption fading.
     The frame always keeps the piece's own shape, so there are never grey or black bars (Jayson,
     2026-12-11: the old last stage filled the screen edge to edge and letterboxed the piece on ink). */
  const size = () => {
    const vw = document.documentElement.clientWidth;
    const vh = innerHeight;
    const s = fit(startW || vw * 0.5, startH || vh * 0.5);
    const fits = fit(vw * 0.94, vh - 2 * 7.5 * 16 * Math.min(1, vh / 900));
    const a = fits.h > s.h ? fits : s;
    const z = fit(vw, vh);
    const t = Math.min(1, grow / 0.5);
    const b = Math.max(0, (grow - 0.5) / 0.5);
    const w = `${s.w + (a.w - s.w) * t + (z.w - a.w) * b}px`;
    const h = `${s.h + (a.h - s.h) * t + (z.h - a.h) * b}px`;
    /* The stage holds the size too: while the frame is fixed (moving) an empty stage would collapse and
       drop the caption onto the middle of the piece (Jayson, 2026-12-14). */
    stage.style.width = w;
    stage.style.height = h;
    if (!frame.classList.contains('is-moving')) {
      frame.style.width = w;
      frame.style.height = h;
    }
    stage.style.top = `${lift * (1 - t)}px`; // top, not translate: a transform would trap the fixed frame while it moves
    frame.style.borderRadius = `${14 * (1 - b)}px`;
    cap.style.opacity = String(Math.max(0, 1 - b * 2.5));
    cap.style.visibility = b > 0.4 ? 'hidden' : '';
  };

  /* Move the frame between two screen boxes by its real size and place, never by scaling, so the
     piece is never stretched; the picture crops like the card does (object-fit: cover) on the way. */
  const morph = (from: DOMRect, to: DOMRect, radius: number, done: () => void) => {
    frame.classList.add('is-moving');
    gsap.set(frame, { position: 'fixed', margin: 0, left: from.left, top: from.top, width: from.width, height: from.height });
    gsap.to(frame, { left: to.left, top: to.top, width: to.width, height: to.height, borderRadius: radius, duration: 0.65, ease: 'expo.inOut', onComplete: done });
  };
  const settle = () => {
    frame.classList.remove('is-moving');
    gsap.set(frame, { clearProps: 'position,margin,left,top' });
    size();
  };

  const setGrow = (g: number, user = true) => {
    grow = Math.min(1, Math.max(0, g));
    size();
    /* The tip goes as soon as it is used. */
    if (user && !tipTimer) tipTimer = window.setTimeout(hideTip, 250);
  };

  const hideTip = () => gsap.to(tip, { autoAlpha: 0, scale: 0.96, duration: 0.4, ease: 'power2.out' });

  const open = (c: HTMLAnchorElement) => {
    card = c;
    closing = false;
    const poster = c.querySelector('img');
    ratio = poster?.naturalWidth ? poster.naturalWidth / poster.naturalHeight : 9 / 16;
    const media = c.querySelector<HTMLElement>('.ww__media');
    startW = media?.offsetWidth ?? 0;
    startH = media?.offsetHeight ?? 0;
    const at = media?.getBoundingClientRect();
    lift = at && c.classList.contains('is-active') ? at.top + at.height / 2 - innerHeight / 2 : 0;
    frame.replaceChildren();
    const tpl = c.querySelector<HTMLTemplateElement>('template[data-ww-strip]');
    if (tpl) {
      /* A seamless carousel: its slides in the frame and a drag line with a handle at their bottom.
         Dragging (or a tap on the line) moves the slides freely, so the seams show mid-way; a swipe on
         the slides snaps them again; arrow keys step a slide. On open the handle nudges once to show
         it moves. Fresh elements each time, so old listeners go with them. */
      const parts = tpl.content.cloneNode(true) as DocumentFragment;
      const slides = parts.querySelector<HTMLElement>('[data-ww-slides]')!;
      const scrub = parts.querySelector<HTMLElement>('[data-ww-scrub]')!;
      const thumb = scrub.firstElementChild as HTMLElement;
      const count = slides.children.length;
      frame.append(slides, scrub);
      const max = () => slides.scrollWidth - slides.clientWidth;
      const place = () => {
        const p = max() > 0 ? slides.scrollLeft / max() : 0;
        thumb.style.setProperty('--x', `${p * (scrub.clientWidth - thumb.offsetWidth)}px`);
        scrub.setAttribute('aria-valuenow', String(Math.round(p * (count - 1)) + 1));
      };
      const goTo = (x: number) => {
        const r = scrub.getBoundingClientRect();
        const w = thumb.offsetWidth;
        slides.scrollLeft = gsap.utils.clamp(0, 1, (x - r.left - w / 2) / (r.width - w)) * max();
      };
      slides.addEventListener('scroll', place, { passive: true });
      slides.addEventListener('pointerdown', () => (slides.style.scrollSnapType = ''));
      new ResizeObserver(place).observe(slides);
      let dragging = false;
      scrub.addEventListener('pointerdown', (e) => {
        dragging = true;
        try { scrub.setPointerCapture(e.pointerId); } catch {} // keeps the drag when the pointer leaves the line
        slides.style.scrollSnapType = 'none';
        goTo(e.clientX);
      });
      scrub.addEventListener('pointermove', (e) => dragging && goTo(e.clientX));
      for (const ev of ['pointerup', 'pointercancel'] as const) scrub.addEventListener(ev, () => (dragging = false));
      scrub.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        e.stopPropagation();
        slides.style.scrollSnapType = '';
        const at = Math.round(slides.scrollLeft / slides.clientWidth) + d;
        slides.scrollTo({ left: at * slides.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      });
      if (!reduce) gsap.fromTo(thumb, { x: 0 }, { x: 10, duration: 0.35, ease: 'power2.inOut', yoyo: true, repeat: 3, delay: 1.1 });
    } else if (c.dataset.video) {
      const v = Object.assign(document.createElement('video'), {
        src: c.dataset.video,
        poster: poster?.currentSrc ?? '',
        loop: true,
        playsInline: true,
        controls: true,
      });
      v.setAttribute('aria-label', c.dataset.alt ?? c.dataset.title ?? '');
      v.addEventListener('loadedmetadata', () => {
        if (v.videoWidth) {
          ratio = v.videoWidth / v.videoHeight;
          size();
        }
      });
      frame.append(v);
      /* With sound, from the start (Jayson, 2026-12-14): the click that opened the box allows it. If the
         browser still says no, it plays muted and the controls can turn the sound on. */
      v.play().catch((e: DOMException) => {
        if (e.name !== 'NotAllowedError') return;
        v.muted = true;
        v.play().catch(() => {});
      });
    } else if (poster) {
      // The card asks for a small file (sizes 20rem); the box fills the screen, so it picks from the same srcset at full size.
      const img = Object.assign(document.createElement('img'), { srcset: poster.srcset, sizes: '100vh', src: poster.currentSrc || poster.src, alt: c.dataset.alt ?? '' });
      frame.append(img);
    }
    title.textContent = c.dataset.title ?? '';
    kind.textContent = c.dataset.kind ?? '';
    link.href = c.href;
    link.hidden = c.hasAttribute('data-nocase');
    clearTimeout(tipTimer);
    tipTimer = 0;
    gsap.set(tip, { autoAlpha: 0 });
    if (!tipSeen) {
      tipSeen = true;
      gsap.fromTo(tip, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out', delay: reduce ? 0 : 0.75 });
      tipTimer = window.setTimeout(hideTip, 4200);
    }
    setGrow(reduce ? 0.5 : 0, false);
    box.showModal();
    if (!reduce) {
      const from = c.querySelector('.ww__media')?.getBoundingClientRect();
      if (ideas.has(3) && from?.width) {
        /* Idea 3: the frame grows out of the card's picture (the close is the same move backwards). */
        morph(from, frame.getBoundingClientRect(), 14, settle);
        gsap.fromTo([cap, '[data-ww-close]'], { opacity: 0 }, { opacity: 1, duration: 0.4 });
      } else {
        gsap.fromTo(frame, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out', clearProps: 'transform' });
        gsap.fromTo('[data-ww-close]', { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.2 });
      }
    }
  };

  const finish = () => {
    const v = frame.querySelector('video');
    v?.pause();
    /* video.ts paused the wheel's own muted video while the box played: pick it up where the box stopped. */
    const top = cards[active];
    if (top && ideas.has(1) && !reduce) {
      const mine = top.querySelector('video');
      if (v && mine && top === card) mine.currentTime = v.currentTime;
      playIn(top, true);
    }
    frame.classList.remove('is-moving');
    gsap.set(frame, { clearProps: 'all' });
    stage.style.cssText = '';
    gsap.set([cap, '[data-ww-close]', '[data-ww-tip]'], { clearProps: 'opacity,visibility' });
    clearTimeout(tipTimer);
    frame.replaceChildren();
    box.close();
  };

  /* Shrink into the card's picture, then close (focus returns to the card). */
  const close = () => {
    if (closing) return;
    closing = true;
    const v = frame.querySelector('video');
    /* iPhones ignore volume, so the mute at the end of the fade is what silences them. */
    if (v) gsap.to(v, { volume: 0, duration: 0.3, ease: 'none', onComplete: () => (v.muted = true) });
    const to = card?.querySelector('.ww__media')?.getBoundingClientRect();
    if (reduce || !to || !to.width) return finish();
    gsap.to([cap, '[data-ww-close]', tip], { opacity: 0, duration: 0.2 });
    morph(frame.getBoundingClientRect(), to, 9, finish);
  };

  for (const c of cards) {
    c.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      open(c);
    });
  }
  box.querySelector('[data-ww-close]')!.addEventListener('click', close);
  /* A click outside the piece and its caption closes it (Jayson, 2026-12-11: X or a click outside). */
  box.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('[data-ww-frame], [data-ww-cap], [data-ww-close]')) close();
  });
  box.addEventListener('cancel', (e) => {
    e.preventDefault(); // Esc: run the shrink too
    close();
  });

  /* While open, scroll grows the box instead of moving the page. */
  /* Sideways scroll and swipes on a carousel's slides or strip move them, not the box. */
  const inTrack = (t: EventTarget | null) => t instanceof Element && !!t.closest('[data-ww-slides], [data-ww-scrub]');
  box.addEventListener('wheel', (e) => {
    if (inTrack(e.target) && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    setGrow(grow + e.deltaY * STEP);
  }, { passive: false });
  let touchY = 0;
  let touchX = 0;
  box.addEventListener('touchstart', (e) => {
    touchY = e.touches[0]!.clientY;
    touchX = e.touches[0]!.clientX;
  }, { passive: true });
  box.addEventListener('touchmove', (e) => {
    const y = e.touches[0]!.clientY;
    if (inTrack(e.target) && Math.abs(e.touches[0]!.clientX - touchX) > Math.abs(y - touchY)) return;
    e.preventDefault();
    setGrow(grow + (touchY - y) * STEP * 1.5);
    touchY = y;
  }, { passive: false });
  const KEYS: Record<string, number> = { ArrowDown: 0.1, ArrowUp: -0.1, PageDown: 0.4, PageUp: -0.4, End: 1, Home: -1 };
  box.addEventListener('keydown', (e) => {
    if (e.key in KEYS) {
      e.preventDefault();
      setGrow(grow + KEYS[e.key]!);
    }
  });
  addEventListener('resize', () => box.open && size());
}
