<script setup lang="ts"></script>

<template>
  <div grid="~ cols-[50px_1fr] rows-2 items-center gap-x-2">
    <nuxt-img
      src="/images/avatar.png"
      alt="avatar"
      row-span-2
      w-48px
      drag-none
      border="1px red/60 rounded-full"
    />
    <div text="xl">0x7A79</div>
    <div text="sm gray/90">Software Engineer</div>
  </div>
</template>

<style scoped></style>
