// Tells Astro where the posts and projects live and what each one
// must include. A file missing a required field stops the build with
// a clear error instead of publishing a broken page.
//
// After changing this file, stop the preview before you save and start
// it again afterwards (npm run stop, then npm run dev). The preview
// keeps a copy of every post and project, and only a fresh start makes
// it read them again with the new rules.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Posts: src/content/writing/
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string(),
      tags: z.array(z.string()).default([]),
      /**
       * The picture shown beside the post on the Writing page: the path
       * from the post file to an image in src/assets/. Leave it out and
       * the row shows an empty picture slot.
       */
      cover: image().optional(),
    }),
});

// The filter buttons on the Work page. A project can have more than one.
export const workTypes = ['AI pipelines', 'Docs', 'Video', 'Programs'] as const;

// Projects: src/content/work/
const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    /** Where the work was done, for example "Netomi". */
    org: z.string(),
    /** When, for example "2026" or "2018 to 2023". */
    period: z.string(),
    /** One sentence for the project card and the top of the page. */
    summary: z.string(),
    types: z.array(z.enum(workTypes)),
    /** Position on the Work page. Lower numbers come first. */
    order: z.number(),
    /** Show this project on the home page. */
    featured: z.boolean().default(false),
    /**
     * The picture on the project's card: the path from the project file
     * to an image in src/assets/. Leave it out and the card shows an
     * empty picture slot.
     */
    image: image().optional(),
    /** What the picture shows, for people who cannot see it. */
    imageAlt: z.string().default(''),
    /**
     * The shape art on the project's card on the Work page and at the
     * end of related posts: the path from the project file to an SVG in
     * src/assets/covers/. Home uses "image" instead.
     */
    cover: image().optional(),
    /**
     * The headline numbers. "value" is what a block settles on. To make
     * a number count up when the page loads, as on the home page, add
     * "count" (where it ends, and any text after it such as "+" or "%").
     * For something that is not a number, add "steps": the values to
     * flick through on the way, for example ["C+", "B", "A-"].
     */
    stats: z
      .array(
        z.object({
          value: z.string(),
          label: z.string(),
          count: z
            .object({
              from: z.number().optional(),
              to: z.number(),
              suffix: z.string().optional(),
              one: z.string().optional(),
            })
            .optional(),
          steps: z.array(z.string()).optional(),
        }),
      )
      .default([]),
    /** YouTube videos. The id is the part after "v=" in the video's address. */
    videos: z.array(z.object({ id: z.string(), title: z.string() })).default([]),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    /**
     * A project page is built from parts, in this order: the videos,
     * the words in the file, the manual, the case study, the documents
     * and the posts about the project. A project shows only the parts
     * it has, with a row of buttons at the top to jump between them.
     */
    /** The heading over the videos, for example "The lesson". */
    videosTitle: z.string().optional(),
    /** A sentence or two under that heading, before the videos. */
    videosNote: z.string().optional(),
    /** Set to true to show the Netomi case study slides on this page. */
    deck: z.boolean().default(false),
    /**
     * Posts about this project: the file names of posts in
     * src/content/writing/, without ".md". They show as rows at the
     * end of the project page, and each of those posts ends with a
     * card for this project.
     */
    posts: z.array(reference('writing')).default([]),
    /** Set to true to show the "Getting started on Shopify" manual on this page. */
    manual: z.boolean().default(false),
    /** Documents to open, each shown as a card with a picture of its first page. */
    documents: z
      .array(
        z.object({
          title: z.string(),
          /** A small line over the title, for example "Behind the scenes". */
          note: z.string().optional(),
          /** What kind of file it is and how long, for example "PDF, 6 pages". */
          detail: z.string(),
          /** Where the file is, for example "/documents/my-file.pdf". */
          href: z.string(),
          /** A picture of the first page: the path from the project file to an image in src/assets/. */
          image: image(),
          /** What the picture shows, for people who cannot see it. */
          imageAlt: z.string(),
        }),
      )
      .default([]),
  }),
});

// The Netomi case study deck: src/content/case-study/, one file per slide.
const caseStudy = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-study' }),
  schema: z.object({
    title: z.string(),
    /** Position in the deck. */
    order: z.number(),
    /** "statement" shows the slide as a few large lines. */
    layout: z.enum(['default', 'statement']).default('default'),
  }),
});

// The "Getting started on Shopify" manual: src/content/manual/, one file per page.
const manual = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/manual' }),
  schema: z.object({
    title: z.string(),
    /** Position in the manual. 0 is the cover page. */
    order: z.number(),
    /** An optional YouTube video shown at the top of the page. */
    video: z.object({ id: z.string(), title: z.string() }).optional(),
  }),
});

export const collections = { writing, work, caseStudy, manual };
