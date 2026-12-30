<script setup lang="ts">
import type { PropType } from 'vue'

const props = defineProps({
  href: {
    type: String,
    default: '',
  },
  target: {
    type: String as PropType<
      '_blank' | '_parent' | '_self' | '_top' | (string & object) | null | undefined
    >,
    default: undefined,
    required: false,
  },
})
</script>

<template>
  <div>
    <NuxtLink :href="props.href" :target="props.target">
      <slot />
    </NuxtLink>
  </div>
</template>

<style lang="scss">
.markdown-body {
  a {
    color: var(--link);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  [data-footnote-ref],
  [data-footnote-backref] {
    padding-inline: 0.25em;
    font-weight: 700;
  }
}
</style>
