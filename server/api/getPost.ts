const NOT_FOUND_MESSAGE = '文章不存在或尚未发布'

function notFoundError() {
  return createError({
    statusCode: 404,
    statusMessage: 'Not Found',
    message: NOT_FOUND_MESSAGE,
  })
}

export default defineEventHandler(async event => {
  const path = getQuery(event).path
  if (typeof path !== 'string' || !path.startsWith('/writing/')) throw notFoundError()

  const post = await queryWritingPostByPath(event, path)
  if (!post) throw notFoundError()

  return post
})
