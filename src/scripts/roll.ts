/* roll.ts: the contact heading's hover roll, shared by v3-motion.ts and
   v5-motion.ts (moved out of v3-motion.ts unchanged, 2026-12-09). Returns a
   cleanup that removes the listeners and the per-word properties. */
/** Contact heading, round 7: each word, as the pointer enters it, gets a new
 *  random font and colour for the copy that rolls in (v3.css reads the four
 *  --roll-* properties). Never the same pick twice in a row for a word.
 *  Fonts are variations of the two brand families plus the system monospace
 *  — all already on the page, so a hover never waits on a download. Colours
 *  are the AA-checked --roll-c1…c5 set in v3.css, theme-aware. */
const ROLL_FONTS = [
  { font: 'var(--font-display)', style: 'italic', weight: '400' },
  { font: 'var(--font-display)', style: 'normal', weight: '400' },
  { font: 'var(--font-ui)', style: 'normal', weight: '200' },
  { font: 'var(--font-ui)', style: 'normal', weight: '900' },
  { font: 'var(--font-ui)', style: 'italic', weight: '300' },
  { font: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', style: 'normal', weight: '500' },
];
const ROLL_COLORS = 5;

export function rollRandom(): () => void {
  const cleanups: Array<() => void> = [];
  const done = () => cleanups.forEach((c) => c());
  if (!window.matchMedia('(pointer: fine)').matches) return done;
  for (const word of document.querySelectorAll<HTMLElement>('[data-roll-word]')) {
    let lastFont = -1;
    let lastColor = -1;
    /* Uniform over every option except the last pick: draw from n - 1 and
       step over `last`. First hover (no last yet) draws from all n. */
    const pick = (n: number, last: number) => {
      if (last < 0) return Math.floor(Math.random() * n);
      const i = Math.floor(Math.random() * (n - 1));
      return i >= last ? i + 1 : i;
    };
    const onEnter = () => {
      lastFont = pick(ROLL_FONTS.length, lastFont);
      lastColor = pick(ROLL_COLORS, lastColor);
      const f = ROLL_FONTS[lastFont]!;
      word.style.setProperty('--roll-font', f.font);
      word.style.setProperty('--roll-style', f.style);
      word.style.setProperty('--roll-weight', f.weight);
      word.style.setProperty('--roll-color', `var(--roll-c${lastColor + 1})`);
    };
    word.addEventListener('pointerenter', onEnter);
    cleanups.push(() => {
      word.removeEventListener('pointerenter', onEnter);
      for (const p of ['--roll-font', '--roll-style', '--roll-weight', '--roll-color']) {
        word.style.removeProperty(p);
      }
    });
  }
  return done;
}
