<script setup lang="ts">
import ImageComponent from '#build/mdc-image-component.mjs'

defineProps<{
  src: string
  alt?: string
  width?: string | number
  height?: string | number
}>()
</script>

<template>
  <span class="post-image">
    <component :is="ImageComponent" :src="src" :alt="alt || ''" :width="width" :height="height" />
    <span v-if="alt" aria-hidden="true">{{ alt }}</span>
  </span>
</template>
