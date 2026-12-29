<script setup lang="ts">
import { useRoute } from '#app'
import { computed } from 'vue'
import { menuRouter, type MenusPath } from '~/types'

const route = useRoute()
const curPath = computed(() => route.path as MenusPath)

function matchMenuPath(path: string, menuPath: string) {
  if (menuPath === '/') {
    return path === menuPath
  }

  return path.startsWith(menuPath)
}
</script>

<template>
  <nav class="menu-list" aria-label="主导航">
    <NuxtLink
      v-for="menu in menuRouter" :key="menu.name"
      :to="menu.path"
      class="menu-link"
      grid="~ rows-1 cols-[1rem_1fr] items-center gap-3"
      my-2 p-2 duration-400
      border="rounded-2xl"
      hover:shadow="~ rounded-2xl"
      :class="[matchMenuPath(curPath, menu.path) ? 'cur-path' : 'hover:menu-hover-bg']"
    >
      <div h-4 w-4 :class="[menu.icon, matchMenuPath(curPath, menu.path) ? 'bg-white' : '']" aria-hidden="true" />
      <span>{{ menu.name }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.menu-link:focus-visible {
  outline: 3px solid rgb(182 75 48 / 0.6);
  outline-offset: 3px;
}

@media (max-width: 720px) {
  .menu-list {
    display: flex;
    gap: 0.25rem;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .menu-list::-webkit-scrollbar {
    display: none;
  }

  .menu-link {
    flex: 0 0 auto;
    margin-block: 0.5rem;
  }
}
</style>
