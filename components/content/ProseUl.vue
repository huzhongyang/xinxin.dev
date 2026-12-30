<template>
  <ul>
    <slot />
  </ul>
</template>

<style lang="scss">
.markdown-body {
  ul {
    list-style: disc;
  }
  ul ul {
    list-style: circle;
  }
  ul ul ul {
    list-style: square;
  }
}
</style>
