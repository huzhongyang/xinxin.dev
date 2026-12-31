<script lang="ts" setup>
withDefaults(
  defineProps<{
    posts: { id: string; path: string; title: string; created: string }[]
    pending?: boolean
  }>(),
  { pending: false },
)

function rssClick() {
  window.open('/rss.xml', '_blank')
}
</script>

<template>
  <div flex="~ col items-start h-full" b-r>
    <!-- RSS button -->
    <div flex="~ row items-center justify-between gap-2" px-15px py-10px b-b-1 w-full>
      <span text="xl" font-bold>Writing</span>
      <button
        text="sm"
        border="~ gray/20 rounded-lg"
        p-4px
        flex
        gap-1
        cursor-pointer
        items-center
        @click="rssClick"
      >
        <span i-fe-feed />
        <span>RSS feed</span>
      </button>
    </div>

    <div p-2 w-full overflow-auto :aria-busy="pending">
      <div v-if="pending" role="status" aria-label="文章列表加载中">
        <div v-for="index in 5" :key="index" class="p-2" aria-hidden="true">
          <span class="loading-skeleton post-skeleton-title" />
          <span class="loading-skeleton post-skeleton-date" />
        </div>
      </div>
      <nuxt-link v-for="item in posts" v-else :key="item.id" :to="item.path" w-full>
        <div
          :class="[$route.path === item.path ? 'menu-hover-bg' : '', item.created ? 'gap-1' : '']"
          class="p-2 hover:menu-hover-bg"
          flex="~ col items-start"
          rounded-2xl
          duration-400
        >
          <span class="text-lg font-bold">{{ item.title }}</span>
          <span class="text-sm text-gray/80">{{ item.created }} </span>
        </div>
      </nuxt-link>
    </div>
  </div>
</template>

<style scoped>
.post-skeleton-title {
  width: 75%;
  height: 1.75rem;
}

.post-skeleton-date {
  width: 45%;
  height: 1.25rem;
  margin-top: 0.25rem;
}
</style>
