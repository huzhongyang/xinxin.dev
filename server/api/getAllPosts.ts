export default defineEventHandler(async event => {
  return queryWritingPostList(event)
})
