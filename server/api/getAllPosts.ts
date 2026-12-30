import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async event => {
  await repairPartialWritingInit(event)
  const posts = await queryCollection(event, 'writing')
    .where('published', '=', true)
    .where('draft', '=', false)
    .order('modified', 'DESC')
    .all()
  await assertWritingInitialized(event, posts)
  return posts
})
