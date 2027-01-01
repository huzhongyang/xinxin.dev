import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'

import { assertWritingInitialized, repairPartialWritingInit } from './writingDatabase'

export async function queryWritingPostList(event: H3Event) {
  await repairPartialWritingInit(event)
  const posts = await queryCollection(event, 'writing')
    .where('published', '=', true)
    .where('draft', '=', false)
    .order('modified', 'DESC')
    .select('id', 'path', 'title', 'description', 'created', 'modified')
    .all()
  await assertWritingInitialized(event, posts)
  return posts
}

export async function queryWritingHomePosts(event: H3Event) {
  await repairPartialWritingInit(event)
  const posts = await queryCollection(event, 'writing')
    .where('published', '=', true)
    .where('draft', '=', false)
    .order('modified', 'DESC')
    .select('path', 'title')
    .limit(2)
    .all()
  await assertWritingInitialized(event, posts)
  return posts
}

export async function queryWritingPostByPath(event: H3Event, path: string) {
  await repairPartialWritingInit(event)
  const post = await queryCollection(event, 'writing')
    .path(path)
    .where('published', '=', true)
    .where('draft', '=', false)
    .select('path', 'title', 'body')
    .first()
  await assertWritingInitialized(event, post ? [post] : [])
  return post
}
