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
  navigator.clipboard.writeText(props.code ?? '')
}
</script>

<template>
  <div class="code-block">
    <div class="code-header">
      <span>{{ filename || language }}</span>
      <button type="button" @click="copyClicked">
        复制代码
      </button>
    </div>
    <pre :class="props.class" tabindex="0"><slot /></pre>
  </div>
</template>
