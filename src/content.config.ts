import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file in src/content/projects = one project card.
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    year: z.number(),
    kind: z.string(),              // "Full-stack", "Python", "Data & ML"...
    team: z.string(),              // "Solo" or "Team of 4"
    summary: z.string(),
    stack: z.array(z.string()),
    mock: z.enum(['terminal', 'map', 'chart']), // picture drawn on the card
    image: z.string().optional(),  // picture shown inside the window instead, e.g. "/projects/x.svg" in public/
    colour: z.string(),            // card background, e.g. "#BFD9D3"
    code: z.string().url().optional(),
    live: z.string().url().optional(),
    video: z.string().url().optional(),  // shows a "Watch" button
    order: z.number().default(99), // lower = earlier on the page
  }),
});

export const collections = { projects };
