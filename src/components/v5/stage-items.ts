/* Shared by PostStage and PostPicker: the slot id and the preview image of a
   post, so the picker's tiles and the phone's slots always match. */
import type { CollectionEntry } from 'astro:content';

export const slotId = (entry: CollectionEntry<'social'>) => entry.id.replace(/\//g, '-');

/* Same media pick as CleanPost: a video's poster, or the first slide. */
export const cover = (data: CollectionEntry<'social'>['data']) =>
  ('video' in data ? data.video.poster : data.slides[0]?.video ? data.slides[0].poster : data.slides[0]?.image) as ImageMetadata;
