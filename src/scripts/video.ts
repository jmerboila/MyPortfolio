/* ============================================================================
   video.ts: site-wide rules for every <video>.
   ----------------------------------------------------------------------------
   One at a time (2026-10-26, his call). Starting a video pauses every other
   one on the page, so two soundtracks never play over each other (/videos has
   a dozen). Nothing on the site autoplays with sound, so this only ever
   pauses a video the viewer started; it stays paused where they left it.
   `play` does not
   bubble, so it listens in the capture phase, which also covers videos added
   later.

   No easy download (2026-10-26, his call). Hides the Download item in the
   player's menu (Chrome, Edge), turns off picture-in-picture and blocks the
   right-click "Save video as". This is a deterrent, not protection: a file a
   browser can play can still be saved.
   ========================================================================= */

document.addEventListener(
  'play',
  (e) => {
    /* A silent preview loop (v5 posts, 2026-12-09) has no soundtrack to clash. The showcase wall's
       loops ([data-sc-loop], 2026-12-10) play side by side: they neither pause others nor get paused. */
    if ((e.target as Element).matches?.('[data-sc-loop]')) return;
    for (const v of document.querySelectorAll<HTMLVideoElement>('video:not([data-sc-loop])')) {
      if (v !== e.target && !v.paused) v.pause();
    }
  },
  true,
);

const guard = (v: HTMLVideoElement) => {
  /* controlsList is Chromium-only, so TypeScript's DOM types leave it out. */
  (v as HTMLVideoElement & { controlsList?: DOMTokenList }).controlsList?.add('nodownload');
  v.disablePictureInPicture = true;
};
document.querySelectorAll('video').forEach(guard);
/* Videos scripts add later (the v5 wheel and its box) are caught as they start loading. */
document.addEventListener('loadstart', (e) => e.target instanceof HTMLVideoElement && guard(e.target), true);

document.addEventListener('contextmenu', (e) => {
  if (e.target instanceof HTMLVideoElement) e.preventDefault();
});
