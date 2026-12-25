import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { exhibitSchema } from './content/schemas';

const exhibits = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/exhibits' }),
  schema: exhibitSchema,
});

export const collections = { exhibits };
