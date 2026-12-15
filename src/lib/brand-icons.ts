/* ============================================================================
   brand-icons.ts — social platform marks not covered by lucide-static.
   ----------------------------------------------------------------------------
   Instagram and TikTok come from simple-icons (CC0), imported as raw SVG and
   stripped down the same way Icon.astro treats a lucide icon: no <title>
   (the footer link around it already carries the name via aria-label), fill
   takes currentColor, sized in em by BrandIcon.astro. LinkedIn ships in
   neither lucide-static nor simple-icons, so its path is hand-inlined from
   the standard 24x24 "in" mark instead.
   ========================================================================= */
import instagramRaw from 'simple-icons/icons/instagram.svg?raw';
import tiktokRaw from 'simple-icons/icons/tiktok.svg?raw';
import facebookRaw from 'simple-icons/icons/facebook.svg?raw';
import djiRaw from 'simple-icons/icons/dji.svg?raw';
import bufferRaw from 'simple-icons/icons/buffer.svg?raw';
/* v5 web and marketing tool rows (2026-12-10): CC0 marks, not the apps' own icons (no app ships one to copy). */
import html5Raw from 'simple-icons/icons/html5.svg?raw';
import cssRaw from 'simple-icons/icons/css.svg?raw';
import javascriptRaw from 'simple-icons/icons/javascript.svg?raw';
import astroRaw from 'simple-icons/icons/astro.svg?raw';
import githubRaw from 'simple-icons/icons/github.svg?raw';
import google_analyticsRaw from 'simple-icons/icons/googleanalytics.svg?raw';
import search_consoleRaw from 'simple-icons/icons/googlesearchconsole.svg?raw';
import tag_managerRaw from 'simple-icons/icons/googletagmanager.svg?raw';

function clean(svg: string): string {
  return svg
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/\srole="img"/, '')
    .replace('<svg', '<svg fill="currentColor" aria-hidden="true" focusable="false"');
}

const LINKEDIN_PATH =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';

export const BRAND_ICONS = {
  linkedin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${LINKEDIN_PATH}"/></svg>`,
  instagram: clean(instagramRaw),
  tiktok: clean(tiktokRaw),
  /* v5 hero orbit (2026-12-09). simple-icons has no CapCut or Adobe marks, so those stay words. */
  facebook: clean(facebookRaw),
  dji: clean(djiRaw),
  buffer: clean(bufferRaw),
  'html5': clean(html5Raw),
  'css': clean(cssRaw),
  'javascript': clean(javascriptRaw),
  'astro': clean(astroRaw),
  'github': clean(githubRaw),
  'google-analytics': clean(google_analyticsRaw),
  'search-console': clean(search_consoleRaw),
  'tag-manager': clean(tag_managerRaw),
} as const;

export type BrandIconName = keyof typeof BRAND_ICONS;
