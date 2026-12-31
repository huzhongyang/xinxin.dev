<template>
  <main class="site-main">
    <NuxtPage :transition="{ name: 'page', mode: 'out-in' }" />
  </main>
</template>

<style scoped>
.site-main {
  min-width: 0;
  min-height: 0;
  overflow: auto;
}
</style>
