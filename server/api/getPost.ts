export default defineEventHandler(async event => {
  const path = getQuery(event).path
  if (typeof path !== 'string' || !path.startsWith('/writing/')) return null
  return queryWritingPostByPath(event, path)
})
