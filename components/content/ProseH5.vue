<script lang="ts" setup>
import { computed, useRuntimeConfig } from '#imports'

const props = defineProps<{ id?: string }>()

const { headings } = useRuntimeConfig().public.mdc
const generate = computed(
  () =>
    props.id &&
    ((typeof headings?.anchorLinks === 'boolean' && headings?.anchorLinks) ||
      (typeof headings?.anchorLinks === 'object' && headings?.anchorLinks?.h5)),
)
</script>

<template>
  <h5 :id="props.id">
    <a v-if="props.id && generate" :href="`#${props.id}`">
      <slot />
    </a>
    <slot v-else />
  </h5>
</template>

<style lang="scss">
.markdown-body {
  h5 {
    font-size: 1.1rem;
  }
}
</style>
