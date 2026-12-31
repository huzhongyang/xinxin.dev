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
  <div class="left-side" px-8px py-10px>
    <TheResumeTop class="desktop-only" mb-2 />
    <div class="navigation">
      <TheMenu />
      <div class="theme-control">
        <span class="desktop-only theme-label" aria-hidden="true">Theme</span>
        <select v-model="theme" class="theme-select" aria-label="主题" @change="changeTheme">
          <option value="system">跟随系统</option>
          <option value="light">浅色</option>
          <option value="dark">深色</option>
        </select>
      </div>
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

@media (min-width: 721px) {
  .left-side {
    display: flex;
    flex-direction: column;
    min-height: 100%;
  }

  .navigation {
    display: contents;
  }

  .theme-control {
    order: 1;
    margin-top: 1.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid rgb(156 163 175 / 0.35);
  }

  .theme-label {
    display: block;
    padding-left: 0.5rem;
    font-size: 12px;
  }

  .theme-select {
    display: block;
    width: 100%;
    margin-top: 0.5rem;
    border: 1px solid rgb(156 163 175 / 0.45);
    border-radius: 1rem;
    background-color: transparent;
    color: inherit;
    cursor: pointer;
  }

  .theme-select:hover {
    background-color: light-dark(rgb(230 231 235), rgb(55 65 81));
  }

  .theme-select:focus-visible {
    outline: 3px solid rgb(182 75 48 / 0.6);
    outline-offset: 3px;
  }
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
