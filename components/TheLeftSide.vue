<script setup lang="ts">
import TheMenu from '~/components/leftSide/TheMenu.vue'
import TheOnlineLink from '~/components/leftSide/TheOnlineLink.vue'
import TheResumeTop from '~/components/leftSide/TheResumeTop.vue'

const theme = ref('system')

onMounted(() => {
  theme.value = document.documentElement.dataset.theme ?? 'system'
})

function changeTheme() {
  window.dispatchEvent(new CustomEvent('theme-change', { detail: theme.value }))
}
</script>

<template>
  <div px-8px py-10px>
    <TheResumeTop class="desktop-only" mb-2 />
    <div class="navigation">
      <TheMenu />
      <select v-model="theme" aria-label="主题" @change="changeTheme">
        <option value="system">跟随系统</option>
        <option value="light">浅色</option>
        <option value="dark">深色</option>
      </select>
    </div>
    <TheOnlineLink class="desktop-only" border-t="~ bg-base" mt-6 pt-6 />
  </div>
</template>

<style scoped>
select {
  min-height: 44px;
  padding-inline: 0.5rem;
  font-size: 0.875rem;
}

@media (max-width: 720px) {
  .navigation {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
  }

  .desktop-only {
    display: none;
  }
}
</style>
