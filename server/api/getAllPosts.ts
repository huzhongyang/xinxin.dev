import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async event => {
  return queryCollection(event, 'writing')
    .where('published', '=', true)
    .where('draft', '=', false)
    .order('modified', 'DESC')
    .all()
})
