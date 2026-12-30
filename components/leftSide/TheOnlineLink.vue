<script setup lang="ts">
import { onlineLinks } from '~/types'
</script>

<template>
  <div>
    <span text="12px" pl2>Online</span>
    <NuxtLink
      v-for="online in onlineLinks"
      :key="online.name"
      :to="online.url"
      target="_blank"
      rel="noopener noreferrer"
      my-2
      p-2
      grid="~ rows-1 cols-[1rem_1fr_1rem] items-center gap-3"
      border="rounded-2xl"
      hover:shadow="~ rounded-2xl"
      hover:menu-hover-bg
      class="online-link"
    >
      <div :class="online.icon" h-4 w-4 aria-hidden="true" />
      <span>{{ online.name }}</span>
      <div class="i-lucide-external-link h-4 w-4" aria-hidden="true" />
    </NuxtLink>
  </div>
</template>

<style scoped>
.online-link:focus-visible {
  outline: 3px solid rgb(182 75 48 / 0.6);
  outline-offset: 3px;
}
</style>
