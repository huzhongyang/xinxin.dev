<script lang="ts" setup>
import { computed, useRuntimeConfig } from '#imports'

const props = defineProps<{ id?: string }>()

const { headings } = useRuntimeConfig().public.mdc
const generate = computed(
  () =>
    props.id &&
    ((typeof headings?.anchorLinks === 'boolean' && headings?.anchorLinks) ||
      (typeof headings?.anchorLinks === 'object' && headings?.anchorLinks?.h1)),
)
</script>

<template>
  <h1 :id="props.id" tracking-tight>
    <a v-if="generate" :href="`#${props.id}`">
      <slot />
    </a>
    <slot v-else />
  </h1>
</template>

<style lang="scss">
.markdown-body {
  h1 {
    font-size: clamp(1.85rem, 4vw, 2.4rem);
    margin-top: 0;
    font-weight: 750;
  }
}
</style>
