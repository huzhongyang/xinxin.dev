<script setup lang="ts">
import { useHead } from '#app'
import PostList from '~/components/writing/PostList.vue'

const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, ''))
const { data: posts, error } = await useFetch('/api/getAllPosts')
const article = computed(() => posts.value?.find(post => post.path === path.value))

useHead({
  title: () => `${article.value?.title ?? '文章列表'} · 0x7A79`,
})
</script>

<template>
  <div v-if="error" role="alert">
    文章加载失败，请刷新重试。
  </div>
  <div v-else class="writing" :class="{ reading: path !== '/writing' }">
    <PostList class="posts" :posts="posts ?? []" />
    <article v-if="path !== '/writing'" :key="path">
      <NuxtLink class="back" to="/writing">
        ← 返回文章列表
      </NuxtLink>
      <NuxtPage :article="article" />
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

article :deep(pre),
article :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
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
