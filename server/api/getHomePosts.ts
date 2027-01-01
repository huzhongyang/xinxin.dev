export default defineEventHandler(async event => {
  return queryWritingHomePosts(event)
})
