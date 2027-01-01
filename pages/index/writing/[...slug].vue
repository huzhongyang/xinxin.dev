<script lang="ts" setup>
import type { WritingCollectionItem } from '@nuxt/content'

import QueryError from '~/components/writing/QueryError.vue'
import TableOfContents from '~/components/writing/TableOfContens.vue'
import type { WritingHeadPost } from '~/composables/setups'
import { setupWritingHead } from '~/composables/setups'

const props = defineProps<{ postMeta?: WritingHeadPost }>()
const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, ''))
const {
  data: post,
  pending,
  error,
  refresh,
} = await useFetch<Pick<WritingCollectionItem, 'path' | 'body' | 'title'>>('/api/getPost', {
  key: computed(() => `writing-post:${path.value}`),
  query: computed(() => ({ path: path.value })),
  lazy: true,
})

const article = computed(() => (post.value?.path === path.value ? post.value : undefined))

setupWritingHead(() => (article.value && !error.value ? props.postMeta : undefined))

const showTableOfContents = computed(() => {
  const tocLinks = article.value?.body.toc?.links
  return tocLinks && tocLinks.length > 0
})

const postContainerRef = useTemplateRef<HTMLElement>('postContainerRef')

function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

watchPostEffect(onCleanup => {
  if (!import.meta.client) return

  const container = postContainerRef.value
  const hash = route.hash
  if (!container || !article.value?.body || !hash) return

  let frame = 0
  const observer = new MutationObserver(scheduleScroll)

  function scheduleScroll() {
    cancelAnimationFrame(frame)
    const target = document.getElementById(hash.slice(1))
    if (!target || !container?.contains(target)) return

    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        observer.disconnect()
        target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' })
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      })
    })
  }

  observer.observe(container, { childList: true, subtree: true })
  scheduleScroll()
  onCleanup(() => {
    cancelAnimationFrame(frame)
    observer.disconnect()
  })
})
</script>

<template>
  <QueryError
    v-if="error"
    detail
    :status-code="error.statusCode"
    :pending="pending"
    @retry="refresh()"
  />
  <section v-else-if="article" ref="postContainerRef">
    <ContentRenderer class="markdown-body" :value="article" />
    <client-only>
      <TableOfContents
        v-if="showTableOfContents"
        class="toc"
        :toc="article.body.toc"
        :post-container="postContainerRef"
        pos="fixed top-1/2 right-0"
        transform="translate-y--1/2 translate-x--1/5"
        text="gray-500 text-sm"
        w-120px
      />
      <template #fallback>
        <ul
          v-if="showTableOfContents"
          class="toc toc-placeholder"
          pos="fixed top-1/2 right-0"
          transform="translate-y--1/2 translate-x--1/5"
          text="gray-500 text-sm"
          w-120px
          aria-hidden="true"
        >
          <li v-for="item in article.body.toc?.links" :key="item.id">
            <span class="block h-5" />
            <ul v-if="item.children">
              <li v-for="child in item.children" :key="child.id">
                <span class="block h-5" />
              </li>
            </ul>
          </li>
        </ul>
      </template>
    </client-only>
  </section>
  <p v-else role="status">文章加载中…</p>
</template>

<style scoped>
@media (max-width: 1399px) {
  .toc {
    display: none;
  }
}

.toc-placeholder {
  visibility: hidden;
}
</style>
