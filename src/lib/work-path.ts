/* ============================================================================
   work-path.ts: where a project lives. Every project sits under its type,
   /work/<type>/<project>/ (2026-09-26, his call: Social is one type of work,
   next to Logo and Web). The type is the first entry in the project's `cats`.

   Every link to a project goes through projectPath(), so the pattern lives
   here and nowhere else. No imports on purpose: tests/unit loads this file
   with plain `node --test`, which cannot resolve Astro's module aliases.
   ========================================================================= */

export interface WorkLike {
  id: string;
  data: { cats: readonly string[] };
}

/** A project's type: the first of its `cats`. */
export const workType = (e: WorkLike): string => e.data.cats[0] ?? '';

/** Whether a project shows under a type: any of its `cats` (2026-10-27, his
 *  call: UNF is both Social Media and Print Media). Its page stays under the first. */
export const inType = (e: WorkLike, type: string): boolean => e.data.cats.includes(type);

/** Site-relative path of a type's page, e.g. /work/logo/. */
export const typePath = (type: string): string => `/work/${type}/`;

/** Site-relative path of a project, e.g. /work/social/2026-ford-mustang-gtd/. */
export const projectPath = (e: WorkLike): string => `${typePath(workType(e))}${e.id}/`;

/** v5 preview pages live under /v5/ until the swap (2026-12-10).
 *  shortcut: one prefix for every v5 link; drop it (identity) when v5 moves to the root. */
export const v5Path = (path: string): string => `/v5${path}`;

/** A role page's path from its title, e.g. Graphic Designer -> /as/graphic-designer/ (Jayson, 2026-12-10:
 *  the address reads "as a graphic designer"). The yaml id (graphic) stays the internal key. */
export const rolePath = (title: string): string =>
  `/as/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}/`;

/** The types that have at least one project, in `order` (WORK_CATEGORIES).
 *  Drives the type pages and the footer menu, so a type appears on its own
 *  once its first project lands. */
export function liveTypes<T extends string>(order: readonly T[], entries: WorkLike[]): T[] {
  return order.filter((t) => entries.some((e) => inType(e, t)));
}
