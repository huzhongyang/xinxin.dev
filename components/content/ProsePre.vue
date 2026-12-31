<script setup lang="ts">
const props = defineProps<{
  code?: string
  language?: string
  filename?: string
  highlights?: number[]
  meta?: string
  class?: string
}>()

function copyClicked() {
  if (!import.meta.client || !navigator?.clipboard) return

  navigator.clipboard.writeText(props.code ?? '')
}
</script>

<template>
  <div class="code-block">
    <div class="code-header">
      <span>{{ filename || language }}</span>
      <button type="button" @click="copyClicked">复制代码</button>
    </div>
    <pre :class="props.class" tabindex="0"><slot /></pre>
  </div>
</template>

<style lang="scss">
.markdown-body {
  .code-block {
    border: 1px solid var(--line);
    border-radius: 0.75rem;
    overflow: hidden;
  }

  .code-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-inline: 1rem;
    font-size: 0.875rem;
    color: var(--muted);
  }

  .code-header button {
    padding: 0.5rem;
    color: var(--link);
    cursor: pointer;
  }

  pre {
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    background: var(--panel);
    padding: 1rem;
    line-height: 1.65;
    font-size: 0.9rem;
    white-space: pre;
    tab-size: 2;
  }

  pre.shiki code span {
    color: color-mix(
      in srgb,
      var(--shiki-default, currentColor) var(--token-weight),
      var(--ink)
    ) !important;
  }
}
</style>
