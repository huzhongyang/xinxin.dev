export default defineEventHandler(event => {
  const { pathname, search } = getRequestURL(event)
  const target = /^\/_ipx\/[^/]+(\/posts\/.+\.(?:awebp|apng|gif))$/i.exec(pathname)?.[1]
  if (target) return sendRedirect(event, target + search, 302)
})
