<script setup lang="ts">
import TheOnlineLink from '~/components/leftSide/TheOnlineLink.vue'
</script>

<template>
  <div class="site-layout">
    <aside class="site-sidebar">
      <slot name="left" />
    </aside>
    <slot name="right" />
    <footer>
      <TheOnlineLink />
    </footer>
  </div>
</template>

<style scoped>
.site-layout {
  display: grid;
  grid-template-columns: minmax(216px, 250px) minmax(0, 1fr);
  min-height: 100dvh;
}

.site-sidebar {
  min-width: 0;
  border-right: 1px solid rgb(156 163 175 / 0.6);
}

footer {
  display: none;
}

@media (max-width: 720px) {
  footer {
    display: block;
    padding: 1rem;
  }

  .site-layout {
    display: block;
  }

  .site-sidebar {
    border-right: 0;
    border-bottom: 1px solid rgb(156 163 175 / 0.6);
  }
}
</style>
