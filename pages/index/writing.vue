<script setup lang="ts">
import { useHead } from '#app'
import PostList from '~/components/writing/PostList.vue'
import QueryError from '~/components/writing/QueryError.vue'

const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, ''))
const {
  data: posts,
  pending,
  status,
  error,
  refresh,
} = await useFetch('/api/getAllPosts', {
  key: 'writing-posts',
  lazy: true,
})
const isPostsPending = computed(
  () => (pending.value || status.value === 'idle') && !posts.value?.length,
)
const currentPost = computed(() => posts.value?.find(post => post.path === path.value))

useHead({
  title: () => `${currentPost.value?.title ?? '文章列表'} · 0x7A79`,
})
</script>

<template>
  <QueryError v-if="error" :status-code="error.statusCode" :pending="pending" @retry="refresh()" />
  <div v-else class="writing" :class="{ reading: path !== '/writing' }">
    <PostList class="posts" :posts="posts ?? []" :pending="isPostsPending" />
    <article v-if="path !== '/writing'" :key="path">
      <NuxtLink class="back" to="/writing"> ← 返回文章列表 </NuxtLink>
      <NuxtPage :transition="false" :post-meta="currentPost" />
    </article>
  </div>
</template>

<style scoped>
.writing {
  overflow-wrap: anywhere;
}

.reading .posts {
  display: none;
}

article {
  min-width: 0;
  padding: 24px clamp(16px, 4vw, 64px) 64px;
}

.back {
  display: inline-block;
  padding-block: 12px;
  margin-bottom: 16px;
}

@media (min-width: 1100px) {
  .reading {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    height: 100dvh;
  }

  .reading .posts {
    display: flex;
    min-height: 0;
  }

  article {
    overflow: auto;
  }
}

@media (min-width: 1400px) {
  article {
    padding-right: 160px;
  }
}
</style>

<style lang="scss" src="~/components/content/prose.scss"></style>
