<script setup lang="ts">
import { useRoute } from '#app'

const route = useRoute()
</script>

<template>
  <main class="site-main">
    <HomePage v-if="route.path === '/'" />
    <NuxtPage v-else />
  </main>
</template>

<style scoped>
.site-main {
  min-width: 0;
  min-height: 0;
  overflow: auto;
}
</style>
