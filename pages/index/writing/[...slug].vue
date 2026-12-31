<script lang="ts" setup>
import type { WritingCollectionItem } from '@nuxt/content'

import TableOfContents from '~/components/writing/TableOfContens.vue'

const props = defineProps<{ article?: Pick<WritingCollectionItem, 'body' | 'title'> }>()

const showTableOfContents = computed(() => {
  const tocLinks = props.article?.body.toc?.links
  return tocLinks && tocLinks.length > 0
})

const postContainerRef = useTemplateRef<HTMLElement>('postContainerRef')
const route = useRoute()

watchPostEffect(onCleanup => {
  if (!import.meta.client) return

  const container = postContainerRef.value
  const hash = route.hash
  if (!container || !props.article?.body || !hash) return

  let frame = 0
  const observer = new MutationObserver(scheduleScroll)

  function scheduleScroll() {
    cancelAnimationFrame(frame)
    const target = document.getElementById(hash.slice(1))
    if (!target || !container?.contains(target)) return

    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        observer.disconnect()
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
  <section v-if="article" ref="postContainerRef">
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
    </client-only>
  </section>
  <p v-else role="status">文章不存在或尚未发布。</p>
</template>

<style scoped>
@media (max-width: 1399px) {
  .toc {
    display: none;
  }
}
</style>
