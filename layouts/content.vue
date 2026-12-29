<template>
  <div class="site-layout">
    <aside class="site-sidebar">
      <slot name="left" />
    </aside>
    <slot name="right" />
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

@media (max-width: 720px) {
  .site-layout {
    display: block;
  }

  .site-sidebar {
    border-right: 0;
    border-bottom: 1px solid rgb(156 163 175 / 0.6);
  }
}
</style>
