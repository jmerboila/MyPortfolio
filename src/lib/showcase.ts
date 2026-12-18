/* Resolves config/showcase.ts into render-ready items for the showcase home options:
   a playable silent loop (or an image), a link inside /v5/, and figures read from the role YAMLs.
   A missing post, work entry or figure fails the build instead of shipping an empty tile. */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { SHOWCASE, FOCUS_LINES, type ShowLink } from '../config/showcase';
import { withMediaUrls } from './social-media';
import { asset } from './url';
import { projectPath, v5Path, rolePath } from './work-path';

export interface Figure {
  figure: string;
  text: string;
  source: string;
}
export interface ShowItem {
  id: string;
  title: string;
  kind: string;
  tools: string;
  path?: string;
  video?: { src: string; poster: string; alt: string };
  image?: { src: ImageMetadata; alt: string };
  strip?: CollectionEntry<'social'>;
  hold?: boolean;
}
export interface RoleCard {
  id: string;
  title: string;
  path: string;
  proof: Figure;
}

const ORDER = ['social', 'content', 'marketing', 'graphic', 'motion', 'web', 'seo'];

async function linkPath(link: ShowLink): Promise<string | undefined> {
  if ('role' in link) {
    /* No page until the role is approved (draft). */
    const role = await getEntry('roles', link.role);
    if (!role || role.data.draft) return undefined;
    return rolePath(role.data.title) + (link.at ? `#post-${link.at}` : '');
  }
  const entry = await getEntry('work', link.work);
  if (!entry) throw new Error(`showcase: no work entry "${link.work}"`);
  return projectPath(entry);
}

const posterUrl = async (src: ImageMetadata) => (await getImage({ src, width: 720, format: 'webp' })).src;

export async function showItems(): Promise<ShowItem[]> {
  return Promise.all(
    SHOWCASE.map(async (p) => {
      const item: ShowItem = { id: p.id, title: p.title, kind: p.kind, tools: p.tools, path: await linkPath(p.link), hold: p.hold };
      if (p.loop) item.video = { src: asset(p.loop.src), poster: asset(p.loop.poster), alt: p.loop.alt };
      if (p.post) {
        const raw = await getEntry('social', p.post);
        if (!raw) throw new Error(`showcase: no social post "${p.post}"`);
        const d = withMediaUrls(raw).data;
        const slide = 'slides' in d ? d.slides.find((s) => s.video && s.poster) : undefined;
        const v = 'video' in d ? d.video : slide && { src: slide.video!, poster: slide.poster!, alt: slide.alt };
        if (!v) throw new Error(`showcase: "${p.post}" has no video`);
        item.video = { src: v.src, poster: await posterUrl(v.poster), alt: v.alt ?? p.title };
      }
      if (p.still) item.image = p.still;
      if (p.strip) {
        item.strip = await getEntry('social', p.strip);
        if (!item.strip) throw new Error(`showcase: no social post "${p.strip}"`);
      }
      return item;
    }),
  );
}

/** One card per role page, each with a different figure (the RoleDoors rule). */
export async function roleCards(): Promise<RoleCard[]> {
  const used = new Set<string>();
  const roles = (await getCollection('roles')).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  return roles.map((r) => {
    const first = r.data.requirements.find((q) => !used.has(q.figure)) ?? r.data.requirements[0];
    used.add(first.figure);
    return { id: r.id, title: r.data.title, path: v5Path(rolePath(r.data.title)), proof: first };
  });
}

/** Option 1's focus lines with their proof, read from the role YAMLs. */
export async function focusLines() {
  return Promise.all(
    FOCUS_LINES.map(async (f) => {
      const role = await getEntry('roles', f.role);
      const proof = role?.data.requirements.find((q) => q.figure === f.figure);
      if (!proof) throw new Error(`showcase: no figure "${f.figure}" in roles/${f.role}.yaml`);
      return { line: f.line, proof, path: v5Path(rolePath(role!.data.title)) };
    }),
  );
}
