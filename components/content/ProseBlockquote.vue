<template>
  <blockquote>
    <slot />
  </blockquote>
</template>

<style lang="scss">
.markdown-body {
  blockquote {
    border-inline-start: 3px solid var(--link);
    padding: 0.75em 1em;
    background: var(--panel);
    color: var(--muted);
    border-radius: 0 0.5rem 0.5rem 0;
  }

  blockquote > * + * {
    margin-top: 0.65em;
  }
}
</style>
