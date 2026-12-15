/* v5-stage.ts: the one-phone "My selected work" (components/v5/PostStage.astro,
   Jayson, 2026-12-09). A pick fades the shown post out, turns the phone 90
   degrees when the new post has the other shape (sideways for 16:9, upright
   for 9:16 and 3:4), swaps, then fades the new post in. Reduced motion: an
   instant swap. Any link to #post-<id> (the "What I achieved" lines) picks
   that post and brings the phone into view.
   Round 6: the phone's box eases to the new height as it turns, and a
   carousel's strip under the phone (SlideStrip) drives the phone: drag or
   swipe it and the phone follows, click a slide to show it; the phone's own
   arrows and swipe mark the slide on the strip. */
import { gsap } from 'gsap';
import { motionReduced } from './motion';

type Shape = 'portrait' | 'landscape';

for (const stage of document.querySelectorAll<HTMLElement>('[data-v5-stage]')) {
  const phone = stage.querySelector<HTMLElement>('[data-v5-phone]')!;
  const view = phone.parentElement!;
  /* The picker sits under the shelf heading (PostPicker), outside the stage. */
  const picks = [...(stage.closest('.shelf') ?? document).querySelectorAll<HTMLButtonElement>('[data-v5-pick]')];
  const part = (attr: string, id: string) => stage.querySelector<HTMLElement>(`[${attr}="${id}"]`)!;
  const shapeOf = (id: string) => part('data-v5-slot', id).dataset.shape as Shape;
  const setShape = (s: Shape) => {
    phone.classList.toggle('v5-phone--portrait', s === 'portrait');
    phone.classList.toggle('v5-phone--landscape', s === 'landscape');
  };
  let current = picks.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.v5Pick ?? picks[0]!.dataset.v5Pick!;
  let tl: gsap.core.Timeline | undefined;

  const show = (id: string) => {
    if (id === current || !picks.some((b) => b.dataset.v5Pick === id)) return;
    tl?.progress(1); /* finish a swap still running */
    const from = current;
    current = id;
    for (const b of picks) b.setAttribute('aria-pressed', String(b.dataset.v5Pick === id));
    const strip = (x: string) => stage.querySelector<HTMLElement>(`[data-v5-strip="${x}"]`);
    const out = [part('data-v5-slot', from), part('data-v5-detail', from), strip(from)].filter((el): el is HTMLElement => !!el);
    const inn = [part('data-v5-slot', id), part('data-v5-detail', id), strip(id)].filter((el): el is HTMLElement => !!el);
    out[0]!.querySelector('video')?.pause();
    out[0]!.querySelector('details')?.removeAttribute('open');
    const swap = () => {
      for (const el of out) el.hidden = true;
      for (const el of inn) el.hidden = false;
      setShape(shapeOf(id));
    };
    if (motionReduced()) return swap();

    tl = gsap.timeline();
    tl.to(out, { opacity: 0, duration: 0.25, ease: 'power1.out' });
    if (shapeOf(from) !== shapeOf(id)) {
      /* Measure the other shape, then turn (and scale) the frame onto it. */
      const before = phone.getBoundingClientRect();
      const viewFrom = view.offsetHeight;
      setShape(shapeOf(id));
      const after = phone.getBoundingClientRect();
      const viewTo = view.offsetHeight;
      setShape(shapeOf(from));
      const turn = { duration: 0.65, ease: 'power2.inOut' };
      tl.to(phone, { rotation: shapeOf(id) === 'landscape' ? -90 : 90, scale: after.width / before.height, ...turn });
      tl.fromTo(view, { height: viewFrom }, { height: viewTo, ...turn }, '<');
    }
    tl.add(() => {
      swap();
      gsap.set(phone, { clearProps: 'transform' });
      gsap.set(view, { clearProps: 'height' });
      gsap.set(out, { clearProps: 'opacity' });
    });
    tl.fromTo(inn, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.out', clearProps: 'opacity' });
  };

  for (const b of picks) b.addEventListener('click', () => show(b.dataset.v5Pick!));

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#post-"]');
    const id = a?.getAttribute('href')!.slice('#post-'.length);
    if (!a || !id || !picks.some((b) => b.dataset.v5Pick === id)) return;
    e.preventDefault();
    show(id);
    history.replaceState(null, '', `#post-${id}`);
    stage.scrollIntoView({ behavior: motionReduced() ? 'auto' : 'smooth', block: 'start' });
  });

  if (location.hash.startsWith('#post-')) show(location.hash.slice('#post-'.length));

  for (const strip of stage.querySelectorAll<HTMLElement>('[data-v5-strip]')) linkStrip(strip, part('data-v5-slot', strip.dataset.v5Strip!));
}

/* Strip and phone carousel move together. Whichever the visitor touched
   last leads, so the two never chase each other. While the strip leads the
   phone scrolls freely with it (snapping off), so a seamless carousel shows
   its seams mid-swipe; the frame on the strip marks what the phone shows. */
function linkStrip(strip: HTMLElement, slot: HTMLElement) {
  const track = strip.querySelector<HTMLElement>('[data-v5-strip-track]')!;
  const frameEl = strip.querySelector<HTMLElement>('.v5-strip__frame')!;
  const phone = slot.querySelector<HTMLElement>('[data-sp-track]');
  if (!phone) return;
  const imgs = [...track.querySelectorAll('img')];
  let lead: 'strip' | 'phone' = 'phone';
  const progress = (el: HTMLElement) => {
    const max = el.scrollWidth - el.clientWidth;
    return max > 0 ? el.scrollLeft / max : 0;
  };
  const toProgress = (el: HTMLElement, p: number) => (el.scrollLeft = p * (el.scrollWidth - el.clientWidth));
  /* The frame: one strip slide wide, at the phone's place in the run. */
  const frame = () => {
    const w = imgs[0]?.offsetWidth ?? 0;
    const at = phone.clientWidth ? phone.scrollLeft / phone.clientWidth : 0;
    frameEl.style.setProperty('--frame-w', `${w}px`);
    frameEl.style.setProperty('--frame-x', `${at * w}px`);
  };
  const lead_ = (who: 'strip' | 'phone') => {
    lead = who;
    phone.style.scrollSnapType = who === 'strip' ? 'none' : '';
    if (who === 'strip') strip.classList.add('is-used');
  };
  frame();
  new ResizeObserver(frame).observe(track);
  for (const img of imgs) img.addEventListener('load', frame, { once: true });

  track.addEventListener('scroll', () => {
    if (lead === 'strip') toProgress(phone, progress(track));
    frame();
  }, { passive: true });
  phone.addEventListener('scroll', () => {
    if (lead === 'phone') toProgress(track, progress(phone));
    frame();
  }, { passive: true });
  for (const ev of ['pointerdown', 'wheel', 'touchstart'] as const) {
    track.addEventListener(ev, () => lead_('strip'), { passive: true });
    slot.addEventListener(ev, () => lead_('phone'), { passive: true });
  }
  slot.addEventListener('keydown', () => lead_('phone'));

  /* Mouse drag (touch scrolls natively); a click without a drag shows that slide. */
  let x0 = 0;
  let left0 = 0;
  let dragged = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    x0 = e.clientX;
    left0 = track.scrollLeft;
    dragged = false;
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => {
    if (!track.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 4) dragged = true;
    track.scrollLeft = left0 - dx;
  });
  track.addEventListener('pointerup', (e) => {
    if (!track.hasPointerCapture(e.pointerId)) return;
    track.releasePointerCapture(e.pointerId);
    if (dragged) return;
    const i = imgs.indexOf(document.elementFromPoint(e.clientX, e.clientY) as HTMLImageElement);
    if (i < 0) return;
    lead_('phone');
    phone.scrollTo({ left: i * phone.clientWidth, behavior: motionReduced() ? 'auto' : 'smooth' });
  });
}

/* Analytics cards (StatCards, round 10): each time a card group comes into
   view (a post is picked, or the visitor scrolls to it) the cards rise in,
   the numbers count up, the bars grow and the charts draw. Reduced motion:
   they just show. */
for (const root of document.querySelectorAll<HTMLElement>('[data-v5-sc]')) {
  if (motionReduced()) continue;
  root.classList.add('is-armed');
  const nums = [...root.querySelectorAll<HTMLElement>('[data-to]')];
  const finals = nums.map((el) => el.textContent!);
  const play = () => {
    root.classList.remove('is-played');
    void root.offsetWidth; /* restart the CSS transitions */
    root.classList.add('is-played');
    nums.forEach((el, i) => {
      const to = Number(el.dataset.to);
      const decimals = (el.dataset.to!.split('.')[1] ?? '').length;
      const n = { v: 0 };
      gsap.fromTo(n, { v: 0 }, {
        v: to,
        duration: 1.4,
        delay: 0.15,
        ease: 'power3.out',
        onUpdate: () => (el.textContent = n.v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + (el.dataset.suffix ?? '')),
        onComplete: () => (el.textContent = finals[i]!),
      });
    });
  };
  let inView = false;
  new IntersectionObserver(([e]) => {
    if (e!.isIntersecting && !inView) play();
    inView = e!.isIntersecting;
  }, { threshold: 0.35 }).observe(root);
}
