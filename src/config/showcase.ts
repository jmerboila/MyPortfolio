/* Showcase home options (/v5/showcase/1/ to /5/, 2026-12-10, DRAFT for Jayson's pick).
   The work shown on every option, in order. Media comes from the social and work collections
   (or public/ for brand and toolkit loops), numbers only from the role YAMLs (lib/showcase.ts),
   so nothing here is a new claim. Swap the list when Jayson picks his best work. */

import type { ImageMetadata } from 'astro';
import fordSlide from '../assets/projects/social-mustang-gtd-1.webp';

/** `at` opens a role page on one of its posts. A draft role has no page yet, so its piece shows no button. */
export type ShowLink = { work: string } | { role: string; at?: string };

export interface ShowPick {
  id: string;
  title: string;
  kind: string;
  tools: string;
  link: ShowLink;
  /** A social post id: its video (or first video slide) and poster. */
  post?: string;
  /** A loop under public/ with its poster, when the piece is not a social post. */
  loop?: { src: string; poster: string; alt: string };
  /** A seamless carousel's social post id: the box shows its slides with the drag strip under them. */
  strip?: string;
  /** A still image as the visual (a website, no video). */
  still?: { src: ImageMetadata; alt: string };
  /** The top card shows its poster and does not play its loop; the box still plays it. */
  hold?: boolean;
}

export const SHOWCASE: ShowPick[] = [
  // First (Jayson, 2026-12-18). Made in C:\dev\Platform Showcase\showcase-video\ (README: sites, logo sources, music).
  // Music: Pixabay 617560, no Content ID flag on 2026-12-18. The Web Designer page is a draft, so no button yet.
  { id: 'website-platforms', title: 'Websites on Seven Platforms', kind: 'Web design', tools: 'Webflow, Framer, Wix Studio, Squarespace, Shopify, WordPress, Lovable', link: { role: 'web' }, loop: { src: '/media/works/website-platforms.mp4', poster: '/media/works/website-platforms.webp', alt: 'Twelve websites I designed and built on seven platforms, each scrolling with "Made with" and the platform logo: Aldermoor on Webflow; Tensa, Rowan Hale, Stacked Kitchen and Cafe Kowloon on Framer; Larkspur and Rye, Ember and Oak, and Vesper and Vale on Wix Studio; Solana Cove on Squarespace; Maison Aurelie on Shopify; Bramblewood on WordPress; Lathwell on Lovable.' } },
  /* Jayson's Best work picks, in his order (2026-12-18). */
  { id: 'kinetic', title: 'Kinetic Typography', kind: 'Motion design', tools: 'After Effects', link: { role: 'social', at: 'kinetic-film-reel' }, post: 'kinetic-film-reel' },
  { id: 'color-journey', title: 'Blue Mountain: Color Journey', kind: 'Color grading film', tools: 'DJI Osmo Pocket, Premiere, After Effects', link: { role: 'social', at: 'trend-blue-mountain-color-journey' }, post: 'trend-blue-mountain-color-journey' },
  { id: 'first-light', title: 'First Light', kind: 'Text behind objects film', tools: 'After Effects', link: { role: 'social', at: 'firstlight-hero-reel' }, post: 'firstlight-hero-reel' },
  { id: 'unf-carousel', title: 'UNF Animated Carousel', kind: 'Animated seamless carousel', tools: 'Illustrator, Photoshop, After Effects', link: { work: 'unf' }, loop: { src: '/media/works/unf-follow-the-flow.mp4', poster: '/media/works/unf-follow-the-flow.jpg', alt: 'The UNF Follow the Flow carousel in motion: white Flow Lines run across every slide.' } },
  { id: 'unf-poster', title: 'UNF Graduate Poster', kind: 'Animated poster', tools: 'Photoshop, After Effects', link: { work: 'unf' }, loop: { src: '/media/works/unf-grad-poster-motion.mp4', poster: '/media/works/unf-grad-poster-motion.jpg', alt: "UNF graduate poster in motion: a student in a VR headset under the headline Step inside your master's." } },
  /* The series, one card per episode, side by side: each shows its cover and stays still; its box plays
     that episode (Jayson, 2026-12-18). */
  { id: 'do-you-know-1', title: 'Do You Know? SEO Words, Episode 1', kind: 'Reel series', tools: 'After Effects', link: { role: 'seo' }, hold: true, loop: { src: '/media/works/do-you-know-seo-ep1.mp4', poster: '/media/works/do-you-know-seo-ep1.webp', alt: 'Episode one: a word cloud of SEO terms turns, and SEO, Search Engine Optimization, lands on a blue band.' } },
  { id: 'do-you-know-2', title: 'Do You Know? SEO Words, Episode 2', kind: 'Reel series', tools: 'After Effects', link: { role: 'seo' }, hold: true, loop: { src: '/media/works/do-you-know-seo-ep2.mp4', poster: '/media/works/do-you-know-seo-ep2.webp', alt: 'Episode two: a word cloud of local SEO terms, and SEO, Search Engine Optimization, on a purple band.' } },
  { id: 'do-you-know-3', title: 'Do You Know? SEO Words, Episode 3', kind: 'Reel series', tools: 'After Effects', link: { role: 'seo' }, hold: true, loop: { src: '/media/works/do-you-know-seo-ep3.mp4', poster: '/media/works/do-you-know-seo-ep3.webp', alt: 'Episode three: a word cloud of website SEO terms, and SEO, Search Engine Optimization, on a green band.' } },
  { id: 'jm-design', title: 'JM Design', kind: 'Logo and branding', tools: 'Illustrator, After Effects', link: { work: 'jm-design' }, loop: { src: '/media/brand/jm-design-logo.mp4', poster: '/media/brand/jm-design-logo-poster.webp', alt: 'The JM Design monogram animating in.' } },
  { id: 'ford', title: '2026 Ford Mustang GTD', kind: 'Seamless carousel', tools: 'Canva, Photoshop', link: { work: '2026-ford-mustang-gtd' }, strip: 'mustang-gtd-carousel', still: { src: fordSlide, alt: "Ford carousel panel one: the Ford oval above Street Legal, But Just Barely, over drifting smoke." } },
];

/** Option 1's focus lines (DRAFT copy): each line is proved by a figure read from that role's YAML. */
export const FOCUS_LINES = [
  { line: 'Social posts people find on their own.', role: 'social', figure: '9 in 10' },
  { line: 'Motion that stops the scroll.', role: 'motion', figure: '2,818' },
  { line: 'Footage I shoot and edit myself.', role: 'content', figure: '855' },
  { line: 'Websites everyone can use.', role: 'web', figure: '100' }, // web.yaml: 100 for accessibility on 5 of the top 8 sites (scores 2026-12-19)
] as const;
