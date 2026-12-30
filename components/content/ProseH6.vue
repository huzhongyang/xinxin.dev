<script lang="ts" setup>
import { computed, useRuntimeConfig } from '#imports'

const props = defineProps<{ id?: string }>()

const { headings } = useRuntimeConfig().public.mdc
const generate = computed(
  () =>
    props.id &&
    ((typeof headings?.anchorLinks === 'boolean' && headings?.anchorLinks) ||
      (typeof headings?.anchorLinks === 'object' && headings?.anchorLinks?.h6)),
)
</script>

<template>
  <h6 :id="props.id" typography-h6>
    <a v-if="props.id && generate" :href="`#${props.id}`">
      <slot />
    </a>
    <slot v-else />
  </h6>
</template>
