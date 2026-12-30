import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    writing: defineCollection({
      type: 'page',
      source: 'writing/sort.md',
      schema: z.object({
        published: z.boolean().default(false),
        draft: z.boolean().default(false),
        title: z.string(),
        description: z.string(),
        created: z.date(),
        modified: z.date(),
        author: z.string(),
        tags: z.array(z.string()),
        category: z.string().nullish(),
        aliases: z.array(z.string()).nullish(),
        stick: z.boolean(),
      }),
    }),
  },
})
