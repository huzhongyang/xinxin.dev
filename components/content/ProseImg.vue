<script setup lang="ts">
import ImageComponent from '#build/mdc-image-component.mjs'

defineProps<{
  src: string
  alt?: string
  width?: string | number
  height?: string | number
  loading?: 'eager' | 'lazy'
}>()
</script>

<template>
  <span class="post-image">
    <component
      :is="ImageComponent"
      :src="src"
      :alt="alt || ''"
      :width="width"
      :height="height"
      :loading="loading"
    />
    <span v-if="alt" aria-hidden="true">{{ alt }}</span>
  </span>
</template>

<style lang="scss">
.markdown-body {
  .post-image {
    display: block;
    text-align: center;
    color: var(--muted);
    font-size: 0.875rem;
  }

  img {
    max-width: 100%;
    width: 100%;
    height: auto;
    margin: 0 auto 0.5rem;
    border-radius: 0.75rem;
  }
}
</style>
