<template>
  <code>
    <slot />
  </code>
</template>

<style lang="scss">
.markdown-body {
  :not(pre) > code {
    background: var(--panel);
    color: var(--ink);
    padding: 0.12em 0.35em;
    font-size: 0.9em;
    border-radius: 0.3em;
    box-decoration-break: clone;
  }
}
</style>
