<template>
  <ol>
    <slot />
  </ol>
</template>

<style lang="scss">
.markdown-body {
  ol {
    list-style: decimal;
  }
  ol ol {
    list-style: lower-alpha;
  }
}
</style>
