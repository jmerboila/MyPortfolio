/* ============================================================================
   content.config.ts — the shape of the work.
   ----------------------------------------------------------------------------
   WHY A TYPED COLLECTION RATHER THAN v1's js/projects.js

   v1 kept its projects in a JavaScript array that was read twice: once by the
   browser to draw cards, and once by a hand-written build.js to generate the
   /work/ pages. That worked, but nothing checked it. A typo in a field name
   silently dropped a project from search results, and the only way to notice
   was to look.

   Here the schema is the contract. A missing cover or an empty summary fails
   `astro check` and fails the build — the error arrives before the deploy
   rather than after it.

   THE CASE-STUDY FIELDS ARE THE POINT, AND THEY ARE CURRENTLY EMPTY.
   Porting v1 revealed that `problem`, `approach` and `outcome` are populated
   in ZERO of the seven projects, and role/year/tools in exactly one. Those are
   the fields your own research called the part that gets you hired — a grid of
   thumbnails is a gallery, and a gallery is not a portfolio.

   So they are typed as optional, deliberately, rather than required: making
   them required today would fail the build on every entry and force seven
   pieces of fiction. Instead `caseStudyComplete()` below reports which ones
   are still missing, so the gap stays visible instead of quietly shipping.
   ========================================================================= */
import { defineCollection, reference } from 'astro:content';
import { SERIES_IDS } from './config/social-series';

/* Screenshot sets in config/site-shots.ts. Listed here, not imported, so this
   file keeps no image imports; a test checks the two lists agree. */
const SITE_SHOT_IDS = ['devsign8'] as const;
import { glob } from 'astro/loaders';
/* `z` from 'astro:content' is deprecated in Astro 7 and emits a hint on every
   single use — 39 of them here. The zod re-export moved to 'astro/zod'. */
import { z } from 'astro/zod';

/* The filter keys the work grid offers, in the order they appear as buttons.
   Kept as a tuple so a typo in a project's frontmatter is a build error rather
   than a category that silently matches nothing.

   Keys stay short and stable because they are baked into published URLs and
   into every entry's frontmatter; the label is what changes when the wording
   changes. "social" reads as "Social Media Creatives" without seven files
   needing an edit.

   "marketing" has no projects yet. That is fine and deliberate: the grid
   derives its buttons from the categories actually present in the data, so
   Digital Marketing stays hidden until the first project claims it and then
   appears on its own. Same behaviour v1 had. */
export const WORK_CATEGORIES = [
  'logo',
  'graphic',
  'web',
  'mobile',
  'social',
  'print',
  'marketing',
] as const;

export type WorkCategory = (typeof WORK_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<WorkCategory, string> = {
  logo: 'Logo Design',
  graphic: 'Graphic',
  web: 'Web Design',
  mobile: 'Mobile',
  social: 'Social Media',
  print: 'Posters & Animated Posters',
  marketing: 'Digital Marketing',
};

const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/*.md' }),
  schema: ({ image }) => {
    /* -- Launch story visuals (2026-09-25). One per chapter; `kind` picks the
       renderer in src/components/story/StoryVisual.astro. */
    const STAGE_IDS = ['discover', 'plan', 'brand', 'build', 'be-found', 'show-up', 'measure'] as const;
    const pic = z.object({ src: image(), alt: z.string(), note: z.string().optional() });
    const storyVisual = z.discriminatedUnion('kind', [
      pic.extend({ kind: z.literal('image') }),
      /* viewer: one large picture at a time with Back and Next (SlideViewer.astro). */
      z.object({ kind: z.literal('gallery'), items: z.array(pic).min(1), viewer: z.boolean().optional() }),
      z.object({
        kind: z.literal('chart'),
        groups: z
          .array(
            z.object({
              metric: z.string(),
              unit: z.string(),
              bars: z
                .array(z.object({ label: z.string(), value: z.number(), note: z.string().optional() }))
                .min(2),
            }),
          )
          .min(1),
        source: z.string(),
      }),
      z.object({
        kind: z.literal('plan'),
        steps: z
          .array(z.object({ time: z.string(), label: z.string(), src: image(), alt: z.string() }))
          .length(2),
        gap: z.string(),
      }),
      z.object({
        kind: z.literal('slicer'),
        artboard: image(),
        panels: z.number().int().min(2).max(10),
        alt: z.string(),
        drafts: z.array(z.object({ src: image(), alt: z.string() })).default([]),
      }),
      z.object({
        kind: z.literal('captions'),
        items: z.array(z.object({ label: z.string(), time: z.string(), text: z.string() })).min(1),
      }),
      z.object({
        kind: z.literal('clock'),
        day: z.string(),
        from: z.string(),
        to: z.string(),
        events: z.array(z.object({ time: z.string(), label: z.string() })).min(1),
      }),
      z.object({ kind: z.literal('results') }),
      /* A video under public/ in a fixed frame, opening VideoViewer
         (2026-10-27: the UNF concepts, which never ran as posts). */
      z.object({
        kind: z.literal('video'),
        src: z.string().regex(/^\//),
        title: z.string(),
        ratio: z.string(),
        loop: z.boolean().default(false),
        note: z.string().optional(),
      }),
      /* A live site, desktop + phone, via SiteShowcase (2026-09-30). */
      /* `mixed`: the phone in the other theme to the desktop, so the pair
         shows the site in both light and dark. */
      z.object({ kind: z.literal('site'), shots: z.enum(SITE_SHOT_IDS), mixed: z.boolean().default(false) }),
      /* A small data table (e.g. formats and their safe areas). */
      z.object({
        kind: z.literal('table'),
        caption: z.string(),
        columns: z.array(z.string()).min(2),
        rows: z.array(z.array(z.string())).min(1),
        source: z.string().optional(),
      }),
    ]);

    return z.object({
      /* -- Identity ------------------------------------------------------ */
      title: z.string(),
      /* Short form for breadcrumbs and prev/next, where the full title is too
         long to sit in a line of chrome. */
      shortTitle: z.string().optional(),
      /* One line, shown on the card. Capped because a card is not a paragraph
         and an over-long summary wraps into the image on narrow screens. */
      summary: z.string().max(120),
      /* The longer intro at the top of the project page. */
      intro: z.string().optional(),

      /* -- Search snippet (2026-10-01) -------------------------------------
         Both optional; the page falls back to `title` and `summary`. A card
         line like "Infinite Creativity." is a fine summary and a poor search
         result, so these say what the page is, in the words people search.
         seoTitle is capped so that, with " | Jayson Mercado Erboila" added,
         the title stays about 60 characters and Google shows it whole;
         description is capped at 160 for the same reason. */
      seoTitle: z.string().max(40).optional(),
      description: z.string().min(70).max(160).optional(),

      /* -- Taxonomy ------------------------------------------------------ */
      /* The human label on the card, e.g. "Logo & Identity". */
      category: z.string(),
      /* The machine keys the filter buttons match against. */
      cats: z.array(z.enum(WORK_CATEGORIES)).min(1),
      tags: z.array(z.string()).default([]),

      /* -- Artwork -------------------------------------------------------
         image() rather than a string path: Astro then knows the real
         dimensions and emits width/height, which is what keeps project cards
         from shifting the page as they load. Unreserved images are the most
         common cause of Cumulative Layout Shift, and CLS is a ranking signal.

         coverDark is optional but load-bearing for the site's one idea: the
         portfolio is designed twice, and artwork with a baked-in light
         background looks broken on the night ground. Where a piece works on
         both, one file is honest and cheaper. Where it does not, this is
         where the second one goes. */
      cover: image(),
      coverDark: image().optional(),
      coverAlt: z.string(),
      /* A different cover on another type's shelves, e.g. UNF's poster under
         Print Media while its carousel stays the Social cover (2026-10-27). */
      typeCovers: z.record(z.string(), z.object({ src: image(), alt: z.string() })).default({}),
      /* A live site's card: draw it with SiteShowcase (desktop + phone, in
         the theme opposite the page) from a set in config/site-shots.ts,
         instead of the single `cover` image (his call, 2026-09-30). `cover`
         stays for the share image and anywhere else that wants one file. */
      coverSite: z.enum(SITE_SHOT_IDS).optional(),
      /* caption (2026-10-01) is optional and visible: one line that states the
         decision the image shows, not what it is ("The pixels step down
         1 : 2/3 : 1/2 as they rise"), which is what makes process pictures
         persuasive. alt still describes the picture for screen readers. */
      gallery: z
        .array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() }))
        .default([]),

      /* -- Motion --------------------------------------------------------
         Video stays in public/ rather than src/: Astro optimises images, not
         video, so routing it through the asset pipeline buys nothing. */
      video: z
        .object({
          src: z.string(),
          poster: z.string(),
          ratio: z.enum(['9x16', '1x1', '4x5', '16x9']).default('16x9'),
          caption: z.string().optional(),
          /* REQUIRED. Silent video is "video-only prerecorded content" under
             WCAG 1.2.1 and needs a description of what happens on screen.
             Typed as required so it cannot be forgotten. */
          alt: z.string(),
          durationISO: z.string().optional(),
          tools: z.array(z.string()).default([]),
        })
        .optional(),

      /* -- The case study ------------------------------------------------
         Optional today, and the whole job tomorrow. See the header note. */
      role: z.string().optional(),
      client: z.string().optional(),
      year: z.string().optional(),
      tools: z.array(z.string()).default([]),
      problem: z.string().optional(),
      constraints: z.array(z.string()).default([]),
      approach: z.string().optional(),
      outcome: z.string().optional(),

      /* -- v3 showcase ---------------------------------------------------
         All optional, so v2 and every entry without them are unaffected.
         `showcase` is the rank inside the entry's v3 discipline chapter
         (1 = featured). `brief` is the one-line problem shown as a chapter's
         peak when there is no result. `result` NEVER renders without a
         `source`, which is why source is required inside it: a number with
         no provenance is a claim, and this site does not make those. */
      brief: z.string().max(90).optional(),
      showcase: z.number().int().positive().optional(),
      result: z
        .object({
          value: z.string(),
          label: z.string(),
          source: z.string(),
        })
        .optional(),

      /* -- Placement ----------------------------------------------------- */
      /* Homepage shows only featured work; /work shows everything. */
      featured: z.boolean().default(false),
      /* Lower sorts first. Ties fall back to title, so ordering is stable
         rather than dependent on filesystem order. */
      order: z.number().default(100),
      /** Previous/next project links at the foot of the page. */
      pager: z.boolean().default(true),
      /* A live site, Behance post or Instagram link. */
      /* z.url(), not z.string().url() — the chained form is deprecated in the
         zod version Astro 7 bundles. */
      externalUrl: z.url().optional(),
      draft: z.boolean().default(false),

      /* -- Launch story (2026-09-25) --------------------------------------
         An entry with `story` renders the scroll-driven story layout on
         /work/<id>/ instead of the classic body. Every number in `results`
         carries its `source`, like `result` above. */
      story: z
        .object({
          lede: z.string(),
          /* Kept for ordering and records, never shown (2026-09-28: the
             portfolio is timeless, his call; no visible dates). */
          launched: z.coerce.date().optional(),
          channel: z.string(),
          /* The label beside `channel` in the header, e.g. "Live at" for a
             website rather than "Channel" for a social campaign. */
          channelLabel: z.string().default('Channel'),
          disclaimer: z.string(),
          /* The finished piece, shown before chapter 01. Loaded eagerly: it is
             the page's first image. */
          hero: pic.optional(),
          chapters: z
            .array(
              z.object({
                stage: z.enum(STAGE_IDS),
                heading: z.string(),
                body: z.array(z.string()).min(1),
                visual: storyVisual,
              }),
            )
            .min(1),
          results: z
            .object({
              source: z.string(),
              pieces: z
                .array(
                  z.object({
                    name: z.string(),
                    reach: z.number().int().nonnegative(),
                    stats: z.array(z.object({ label: z.string(), value: z.string() })),
                  }),
                )
                .min(1),
              insight: z.string(),
              next: z.array(z.string()).default([]),
            })
            .optional(),
          sources: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
        })
        .optional(),

      /* -- Logo identity (2026-10-02) ---------------------------------------
         The logo presentation, rendered by LogoIdentity instead of the
         classic case blocks and gallery: the final
         mark and its meaning first, then the brief, construction from the
         real .ai file in Illustrator, type in general terms only (no font
         names: `kind` is a class, never a family), colour, usage, photo
         mockups and the logo reel (`video`). No exploration studies. */
      identity: z
        .object({
          idea: z.string().max(140),
          type: z.string(),
          deliverables: z.array(z.string()).min(2).max(6),
          /* Light and dark (the design rule, 2026-10-02): every panel with a
             ground has both, and ThemeImage shows the one opposite the page.
             The version tiles and the real screenshots and mockups do not. */
          mark: pic.extend({ dark: pic }),
          meaning: z.array(z.object({ part: z.string(), means: z.string(), note: z.string() })).min(2).max(4),
          brief: z.string().max(600),
          /* `bar` labels the Illustrator window frame, e.g. "Devsign8.ai @ 134%". */
          construction: z.array(pic.extend({ caption: z.string(), bar: z.string() })).min(1).max(3),
          /* A pure symbol (DigiSkills) has no type: then typeNote alone says so. */
          typography: z
            .array(
              z.object({
                src: image(),
                alt: z.string(),
                dark: pic,
                kind: z.enum(['Sans serif', 'Serif', 'Script', 'Display', 'Monospace']),
                part: z.string(),
                why: z.string(),
              }),
            )
            .max(3)
            .default([]),
          typeNote: z.string().optional(),
          colours: z
            .array(z.object({ name: z.string(), hex: z.string().regex(/^#[0-9A-F]{6}$/), use: z.string() }))
            .min(2)
            .max(6),
          usage: z.object({
            clearSpace: pic.extend({ caption: z.string(), bar: z.string() }),
            versions: z.array(pic.extend({ label: z.string() })).min(2).max(4),
            sizes: pic.extend({ caption: z.string(), dark: pic }),
            rules: z.array(z.string()).min(3).max(6),
          }),
          inUse: z
            .array(pic.extend({ caption: z.string().startsWith('Mockup:'), wide: z.boolean().default(false) }))
            .min(4)
            .max(8),
          inUseNote: z.string().optional(),
          reel: z.string().optional(),
        })
        .optional(),

      /* -- Product case study (2026-10-02, the Safe-Zone Toolkit) ----------
         Rendered by ToolkitCase instead of the story: 01 the interactive
         SafeZoneViewer (config/ig-safe-zones.ts), 02 the problem, 03 the
         research, 04 the tool, 05 the series (the project's posts), 06
         captions and timing, 07 results (id="measure": the home page links
         there). Every number in `results` carries its source. */
      toolkit: z
        .object({
          idea: z.string().max(160),
          type: z.string(),
          deliverables: z.array(z.string()).min(2).max(6),
          problem: z.object({
            body: z.array(z.string()).min(1).max(3),
            /* The hook Reel in both themes, under public/ (no audio). */
            light: z.object({ src: z.string().startsWith('/'), poster: z.string().startsWith('/') }),
            dark: z.object({ src: z.string().startsWith('/'), poster: z.string().startsWith('/') }),
            alt: z.string(),
          }),
          research: z.object({
            body: z.array(z.string()).min(1).max(3),
            callout: z.string(),
            source: z.string(),
            disclaimer: z.string(),
          }),
          tool: z.object({
            body: z.array(z.string()).min(1).max(3),
            shots: z.array(pic.extend({ caption: z.string() })).min(1).max(3),
          }),
          /* `note`: small print under the Reels, e.g. a spec revision. */
          series: z.object({ body: z.string(), note: z.string().optional() }),
          /* Shaped like the campaign pages' sections (2026-10-02: one
             presentation for every social case), so StoryVisual draws them. */
          captions: z.object({
            body: z.array(z.string()).min(1).max(4),
            items: z.array(z.object({ label: z.string(), time: z.string(), text: z.string() })).min(1),
          }),
          results: z.object({
            body: z.array(z.string()).min(1).max(4),
            source: z.string(),
            pieces: z
              .array(
                z.object({
                  name: z.string(),
                  reach: z.number().int().nonnegative(),
                  stats: z.array(z.object({ label: z.string(), value: z.string() })),
                }),
              )
              .min(1),
            insight: z.string(),
            next: z.array(z.string()).default([]),
          }),
        })
        .optional(),

      /* -- Campaign case study (2026-10-02: Ford, then Lexus) -------------
         Rendered by CampaignCase instead of the story: 01 a hero section
         (idea, glance, the not-affiliated line, and a carousel or the posts),
         then numbered sections that reuse the story's visuals (StoryVisual)
         and can show any of the project's posts (by social post id). */
      campaign: z
        .object({
          heading: z.string(),
          idea: z.string().max(200),
          type: z.string(),
          deliverables: z.array(z.string()).min(2).max(6),
          disclaimer: z.string().optional(),
          hero: z.discriminatedUnion('kind', [
            /* The Seamless Carousel in a phone frame, sliced from one artboard. */
            z.object({ kind: z.literal('carousel'), artboard: image(), panels: z.number().int().min(2).max(10), alt: z.string(), caption: z.string().optional() }),
            /* The project's posts, playable. */
            z.object({ kind: z.literal('posts') }),
          ]),
          sections: z
            .array(
              z.object({
                /* Starts a new part of the page: a big title above this section (UNF, 2026-12-17). */
                part: z.object({ title: z.string(), lede: z.string() }).optional(),
                heading: z.string(),
                /* An anchor other pages link to, e.g. "measure". */
                anchor: z.string().optional(),
                body: z.array(z.string()).min(1).max(4),
                visual: storyVisual.optional(),
                posts: z.array(z.string()).optional(),
              }),
            )
            .min(3)
            .max(8),
          results: z
            .object({
              source: z.string(),
              pieces: z
                .array(
                  z.object({
                    name: z.string(),
                    reach: z.number().int().nonnegative(),
                    stats: z.array(z.object({ label: z.string(), value: z.string() })),
                  }),
                )
                .min(1),
              insight: z.string(),
              next: z.array(z.string()).default([]),
            })
            .optional(),
          sources: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
        })
        .optional(),
    });
  },
});

/* ============================================================================
   social — posts shown on /social as the platform draws them.
   ----------------------------------------------------------------------------
   One FOLDER per post in src/content/social/: <post>/index.md plus the post's
   own images and video beside it (copy _new-post/ to start one; folders that
   start with "_" are never published). `type` picks the frame; each type
   is built from one of two media shapes, so a new platform is usually a single
   line in the union below (see src/config/social.ts for the full checklist).

   MEDIA IS SELF-HOSTED, NOT EMBEDDED. Instagram's and TikTok's embed scripts
   each pull several hundred KB of third-party JavaScript and tracking per
   post, render in an iframe that ignores the site theme, and break when the
   post is deleted or the account goes private. Images are optimised by
   Astro; videos are copied as-is (src/lib/social-media.ts resolves them).

   NO INVENTED NUMBERS. `stats` is optional and every count renders only when
   it is present. Leave it out rather than guess — a like count on a portfolio
   is a claim.
   ========================================================================= */
/* "./reel.mp4" (in the post's folder) or "/projects/reel.mp4" (in public/). */
const mediaPath = z.string().regex(/^(\.{1,2})?\//, 'Use "./file.mp4" (next to index.md) or "/path" under public/.');

const social = defineCollection({
  loader: glob({
    base: './src/content/social',
    pattern: ['**/*.md', '!**/_*/**', '!**/_*.md'],
  }),
  schema: ({ image }) => {
    const video = z.object({
      src: mediaPath,
      poster: image(),
      /* REQUIRED for the same reason as work.video.alt: WCAG 1.2.1. */
      alt: z.string(),
      /* WebVTT. Needed whenever the video has speech (1.2.2). */
      captions: mediaPath.optional(),
      durationISO: z.string().optional(),
    });

    /* A slide is an image, or a video with a poster. Exactly one. */
    const slide = z
      .object({
        image: image().optional(),
        video: mediaPath.optional(),
        poster: image().optional(),
        alt: z.string(),
        durationISO: z.string().optional(),
      })
      .refine((s) => Boolean(s.image) !== Boolean(s.video), {
        message: 'A slide needs exactly one of `image` or `video`.',
      })
      .refine((s) => !s.video || s.poster, {
        message: 'A video slide needs a `poster`.',
      });

    const base = z.object({
      /* Internal name, and the accessible name of the card. Never shown as a
         headline, because the platforms do not show one. */
      title: z.string(),
      /* The piece's name inside its project, e.g. "Reel Reveal". Shown under
         the frame on /social and the project page. */
      piece: z.string().optional(),
      caption: z.string().default(''),
      /* Optional so nothing has to be invented. Posts without one sort by
         `order` alone and carry no uploadDate in the structured data. */
      date: z.coerce.date().optional(),
      /* The live post. Renders a "View on Instagram" link when present. */
      permalink: z.url().optional(),
      /* The sound line on Reels and TikTok, e.g. "Original audio". */
      audio: z.string().optional(),
      stats: z
        .object({
          likes: z.number().int().nonnegative(),
          comments: z.number().int().nonnegative(),
          shares: z.number().int().nonnegative(),
          saves: z.number().int().nonnegative(),
          views: z.number().int().nonnegative(),
        })
        .partial()
        .default({}),
      /* Reel, Post or Carousel on the page's filters. Optional: read from
         the post's shape when left out (see postCategory in config/social). */
      category: z.enum(['reel', 'post', 'carousel']).optional(),
      /* Kept as data, not shown since 2026-09-25 (his call: no badge,
         client or links under the cards). */
      work: reference('work').optional(),
      /* A shelf for posts with no project page yet (config/social-series.ts). */
      series: z.enum(SERIES_IDS).optional(),
      client: z.string().optional(),
      order: z.number().default(100),
      /* Drafts render in `astro dev` only, never in a build. */
      draft: z.boolean().default(false),

      /* The tools the piece was made with. Kept as data for a project's
         story; the per-post "How I made it" pages it once fed were replaced
         by project stories on /work (2026-09-25). A post's Markdown body is
         kept too, as notes, and is not rendered. */
      tools: z.array(z.string()).default([]),
    });

    const slidesPost = base.extend({
      slides: z.array(slide).min(1).max(20),
      /* Instagram's feed shapes. 4:5 is the tallest and the usual choice;
         16:9 is a landscape video, shown uncropped (it sits inside 1.91:1). */
      ratio: z.enum(['1x1', '4x5', '3x4', '16x9', '191x100']).default('4x5'),
    });

    const videoPost = base.extend({ video });

    return z.discriminatedUnion('type', [
      slidesPost.extend({ type: z.literal('instagram-post') }),
      videoPost.extend({ type: z.literal('instagram-reel') }),
      videoPost.extend({ type: z.literal('tiktok-video') }),
      /* TikTok photo mode: images swiped inside the 9:16 frame (v5, 2026-12-09). */
      slidesPost.extend({ type: z.literal('tiktok-photo') }),
    ]);
  },
});

/* v5 role front doors (2026-12-09): one YAML per role page /as/<role>/ (was /for/, renamed 2026-12-10).
   Slugs are references, so a missing or misspelt project or post fails the build. */
const roles = defineCollection({
  loader: glob({ base: './src/content/roles', pattern: '*.yaml' }),
  schema: ({ image }) =>
    z.object({
    slug: z.string(),
    title: z.string(),
    /* Draft roles show only under /v5/as/ (local preview); approved ones get /as/<role>/ (2026-12-14). */
    draft: z.boolean().default(false),
    promise: z.string(),
    /* When the analytics were read (Jayson, 2026-12-09: show it). Shown on every source line: his
       exception to the no-visible-dates rule, analytics reads only. */
    statsRead: z.coerce.date().optional(),
    requirements: z
      .array(z.object({ figure: z.string(), text: z.string(), source: z.string(), post: z.string().optional() }))
      .min(4)
      .max(6),
    /* The one site drawn as a PageSpeed Insights card after the first two results (web page, Jayson 2026-12-20). */
    speedSite: z.string().optional(),
    /* The shelf lines under "What I achieved" and "How I work" (2026-12-10: per role; the defaults are the
       social page's words, where every number is an organic post). */
    achieved: z
      .object({
        idea: z.string(),
        note: z.string().optional(),
      })
      .default({
        idea: 'Real results from my own accounts, read in each app\'s analytics. Click one to see the post.',
        note: 'All organic, no ad spend: posts I made to study how content grows on its own. Paid ad work for clients is not included.',
      }),
    howIdea: z.string().default('How I work, on every post.'),
    /* Optional since 2026-12-09: the social page leads with posts that performed. */
    projects: z.array(reference('work')).max(4).default([]),
    /* "My selected work" as the pieces themselves, not the phone (Jayson, 2026-12-11, graphic page): each
       case shown where it lives (a licence-checked mockup, tagged "Mockup") or as its real files side by
       side, with the brief and the result; the role line comes from the case. Replaces "Best work". */
    work: z
      .array(
        z.object({
          project: reference('work'),
          images: z.array(z.object({ src: image(), alt: z.string() })).min(1).max(2),
          mockup: z.boolean().default(false),
          caption: z.string(),
          brief: z.string(),
          result: z.string(),
        }),
      )
      .max(6)
      .default([]),
    /* "My selected work" as websites (Jayson, 2026-12-16, web page): full homepage captures, desktop and phone.
       `concept` = a made-up business: tagged on the page and never linked. `project`: its case page, if any. */
    sites: z
      .array(
        z
          .object({
            id: z.string(),
            title: z.string(),
            concept: z.boolean().default(false),
            desktop: image(),
            phone: image(),
            alt: z.string(),
            brief: z.string(),
            decision: z.string(),
            built: z.string(),
            result: z.string(),
            url: z.url().optional(),
            project: reference('work').optional(),
            /* PageSpeed Insights, one run (Jayson, 2026-12-20: shown like Google's report under "What I achieved").
               Mobile scores; `desktop` = desktop performance, when it was read. */
            speed: z
              .object({
                performance: z.number().int().min(0).max(100),
                accessibility: z.number().int().min(0).max(100),
                practices: z.number().int().min(0).max(100),
                seo: z.number().int().min(0).max(100),
                desktop: z.number().int().min(0).max(100).optional(),
              })
              .optional(),
          })
          /* A template links to its page on devsign8.com (Jayson, 2026-12-20), never to the platform it runs on. */
          .refine((s) => !(s.concept && s.url && !s.url.startsWith('https://www.devsign8.com/')), 'a template links only to devsign8.com'),
      )
      .default([]),
    /* A post, and what it achieved: `result` the headline number, `stat` a
       second number, `note` one plain line on what it proves, `source` the
       native analytics it came from (2026-12-09: never Buffer, no medians). */
    posts: z
      .array(
        z.object({
          post: reference('social'),
          /* When this post's numbers were read, if not on statsRead (2026-12-10). */
          read: z.coerce.date().optional(),
          /* The joined-slides drag strip; off for carousels that are not seamless (Jayson, 2026-12-10). */
          strip: z.boolean().default(true),
          result: z.string().optional(),
          stat: z.string().optional(),
          /* Shown above the title: the format and where it ran, e.g. "TikTok carousel". */
          kind: z.string(),
          note: z.string().optional(),
          source: z.string().optional(),
          /* Analytics screenshots shown under the post, before the source
             (2026-12-09): no-follower copies, dates and third-party logos cropped off. */
          shots: z.array(z.object({ src: image(), alt: z.string() })).default([]),
          /* Round 10/11: each post's analytics redrawn as live cards (the numbers its screenshot shows;
             chart curves traced from it). `app` picks the look: TikTok Studio or Meta Business Suite. */
          cards: z
            .array(
              z.discriminatedUnion('type', [
                z.object({
                  type: z.literal('counts'),
                  items: z.array(z.object({ icon: z.enum(['views', 'likes', 'comments', 'shares', 'saves']), label: z.string(), value: z.string() })),
                }),
                z.object({ type: z.literal('bars'), title: z.string(), items: z.array(z.object({ label: z.string(), value: z.number() })) }),
                z.object({
                  type: z.literal('tiles'),
                  app: z.enum(['tiktok', 'meta']).default('tiktok'),
                  title: z.string().optional(),
                  items: z.array(z.object({ label: z.string(), value: z.string() })),
                }),
                z.object({
                  type: z.literal('split'),
                  label: z.string(),
                  value: z.string(),
                  items: z.array(z.object({ icon: z.enum(['tiktok', 'facebook', 'instagram']), value: z.string(), text: z.string() })),
                }),
                z.object({ type: z.literal('stat'), note: z.string(), label: z.string().optional(), value: z.string().optional() }),
                z.object({
                  type: z.literal('line'),
                  app: z.enum(['tiktok', 'meta']).default('meta'),
                  alt: z.string(),
                  title: z.string().optional(),
                  note: z.string().optional(),
                  label: z.string().optional(),
                  value: z.string().optional(),
                  xMax: z.number(),
                  yMax: z.number(),
                  ticks: z.array(z.object({ at: z.number(), label: z.string() })),
                  x: z.array(z.object({ at: z.number(), label: z.string() })),
                  series: z.array(z.object({ label: z.string(), tone: z.enum(['blue', 'grey']), points: z.array(z.tuple([z.number(), z.number()])) })),
                  mark: z.object({ x: z.number(), y: z.number(), label: z.string(), value: z.string() }).optional(),
                  legend: z.boolean().default(true),
                }),
              ]),
            )
            .default([]),
        }),
      )
      .default([]),
    /* Hero (2026-12-09): platform logos set into the title, and the kit he
       makes it with. Neither is a link (his call). */
    platforms: z
      .array(
        z.union([
          z.object({ icon: z.enum(['tiktok', 'instagram', 'facebook']), handle: z.string() }),
          /* Website platforms (web role, 2026-12-16): the name only, no handle. */
          z.object({ icon: z.enum(['wordpress', 'shopify', 'wix', 'squarespace', 'webflow', 'lovable', 'framer']) }).strict(),
        ]),
      )
      .default([]),
    tools: z
      .array(z.object({ name: z.string(), icon: z.enum(['capcut', 'edits', 'canva', 'photoshop', 'illustrator', 'after-effects', 'premiere', 'davinci-resolve', 'buffer', 'metricool', 'tiktok-studio', 'meta-business-suite', 'dji', 'indesign', 'vscode', 'html5', 'css', 'javascript', 'astro', 'github', 'google-analytics', 'search-console', 'tag-manager', 'creative-cloud', 'figma', 'gsap']) }))
      .default([]),
    /* How I work: the process has a name, each step a one-word name (2026-12-09). */
    process: z.string(),
    how: z.array(z.object({ name: z.string(), text: z.string() })).min(4).max(10),
    /* The closing heading, the v3 contact line tailored per role (Jayson, 2026-12-09):
       `ask` in sans, `answer` in the serif italic with the arrow. */
    contact: z.object({ ask: z.string(), answer: z.string() }),
    }),
});

export const collections = { work, social, roles };

/* ---------------------------------------------------------------------------
   Which case-study fields is an entry still missing?
   Used by the project page to decide whether to render the case-study section
   at all, and by `npm run audit:content` to print the gap.
   ------------------------------------------------------------------------ */
export const CASE_STUDY_FIELDS = [
  'role',
  'year',
  'problem',
  'approach',
  'outcome',
] as const;

export function missingCaseStudyFields(
  data: Record<string, unknown>,
): string[] {
  return CASE_STUDY_FIELDS.filter((f) => {
    const v = data[f];
    return v === undefined || v === null || String(v).trim() === '';
  });
}
