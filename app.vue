<script setup lang="ts">
import { setupHeader } from '~/composables/setups'

setupHeader()
</script>

<template>
  <div class="w-screen h-lvh">
    <NuxtPage :transition="false" />
  </div>
</template>

<style lang="scss">
html,
body {
  --uno: font-base;
}

.page-enter-active,
.page-leave-active {
  transition:
    opacity var(--motion-duration-page) ease,
    transform var(--motion-duration-page) ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(var(--motion-distance-page));
}

.page-leave-to {
  opacity: 0;
  transform: translateY(calc(-1 * var(--motion-distance-page)));
}

.loading-skeleton {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 0.375rem;
  background: var(--skeleton-base);
}

.loading-skeleton::after {
  position: absolute;
  inset: 0;
  content: '';
  background: linear-gradient(90deg, transparent, var(--skeleton-highlight), transparent);
  transform: translateX(-100%);
  animation: skeleton-shimmer 1.6s ease-in-out infinite;
}

@keyframes skeleton-shimmer {
  to {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading-skeleton::after {
    display: none;
    animation: none;
  }
}
</style>
