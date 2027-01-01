import { useHead } from '#app'
import { constants } from '~/utils/constants'

export interface WritingHeadPost {
  path: string
  title: string
  description?: string | null
}

export function setupHeader() {
  useHeadSafe({
    title: '🧣me',
    link: [
      { rel: 'icon', type: 'image/x-icon', href: '/icons/favicon.ico' },
      { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
      { rel: 'manifest', href: '/icons/site.webmanifest' },
      { rel: 'mask-icon', href: '/icons/safari-pinned-tab.svg', color: '#000000' },
      { rel: 'icon', type: 'image/png', href: '/icons/favicon-16x16.png', sizes: '16x16' },
      { rel: 'icon', type: 'image/png', href: '/icons/favicon-32x32.png', sizes: '32x32' },
      {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: '我的写作博客',
        href: `${constants.blogUrl}/rss.xml`,
      },
    ],
  })
}

export function setupWritingHead(getPost: () => WritingHeadPost | undefined) {
  useHead(() => {
    const post = getPost()
    if (!post) return {}

    const url = `${constants.blogUrl}${post.path}`
    const description = post.description || post.title
    const image = `${constants.blogUrl}/images/avatar.png`

    return {
      link: [{ rel: 'canonical', href: url }],
      meta: [
        { name: 'description', content: description },
        { property: 'og:title', content: post.title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: url },
        { property: 'og:image', content: image },
        { property: 'og:image:width', content: '420' },
        { property: 'og:image:height', content: '420' },
        { property: 'og:site_name', content: '0x7A79' },
        { name: 'twitter:card', content: 'summary' },
        { name: 'twitter:title', content: post.title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: image },
      ],
    }
  })
}
