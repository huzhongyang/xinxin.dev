<script setup lang="ts">
import { useHead } from '#app'

useHead({
  title: '0x7A79 · 合肥全栈开发者',
  meta: [
    {
      name: 'description',
      content:
        '主要使用 Vue 和 TypeScript，做过三维地图和车机界面，正在探索 Rust、Go 与 macOS 应用开发。',
    },
  ],
})

const { data: notes, pending } = await useFetch('/api/getAllPosts', {
  key: 'home-notes',
  lazy: true,
  transform: posts => posts.slice(0, 2).map(({ path, title }) => ({ path, title })),
})
</script>

<template>
  <div class="home-page">
    <div class="intro">
      <h1>0x7A79</h1>
      <p class="role">全栈开发者 · 合肥</p>
      <p>
        我主要用 Vue 和 TypeScript 开发，做过三维地图和车机界面。<br />最近在学 Rust 和 Go，也在探索
        macOS 应用开发。
      </p>
    </div>
    <section aria-labelledby="notes-title" :aria-busy="pending">
      <header>
        <h2 id="notes-title">
          {{ notes?.length ? '精选笔记' : '开发笔记' }}
        </h2>
        <NuxtLink class="button" to="/writing"> 全部笔记 </NuxtLink>
      </header>
      <div v-if="pending && !notes?.length" role="status" aria-label="笔记加载中">
        <span v-for="index in 2" :key="index" class="note note-skeleton" aria-hidden="true">
          <span class="loading-skeleton" />
        </span>
      </div>
      <NuxtLink v-for="note in notes" v-else :key="note.path" :to="note.path" class="note">
        {{ note.title }} <span aria-hidden="true">→</span>
      </NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.home-page {
  --accent: light-dark(#b64b30, #ed8a6e);
  --hover: light-dark(#8e321f, #ffb39d);
  --label: light-dark(#fff, #111210);
  --muted: light-dark(#555954, #b6b7b2);
  --line: light-dark(#deded8, #383a36);
  min-height: 100%;
  padding: clamp(2rem, 8vw, 7rem) clamp(1.25rem, 6vw, 6rem);
  font-family: system-ui, sans-serif;
}

.intro,
section {
  max-width: 42rem;
  margin-inline: auto;
}

h1 {
  font:
    700 clamp(3rem, 8vw, 5rem) / 1.1 ui-monospace,
    monospace;
  letter-spacing: -0.06em;
}

.role {
  margin: 0.75rem 0 1.25rem;
  color: var(--hover);
  font-weight: 600;
}

p {
  color: var(--muted);
  font-size: clamp(1rem, 1.6vw, 1.125rem);
  line-height: 1.85;
}

section {
  margin-top: clamp(2.5rem, 7vw, 5rem);
}

header,
.note {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 1rem;
  border-bottom: 1px solid var(--line);
}

h2 {
  font-size: 1.3rem;
  font-weight: 600;
}

.button {
  padding: 0.625rem 1rem;
  border-radius: 2rem;
  color: var(--label);
  background: var(--accent);
}

.button:hover {
  background: var(--hover);
}

.note:hover {
  color: var(--hover);
  text-decoration: underline;
}

.note-skeleton .loading-skeleton {
  width: min(75%, 20rem);
  height: 1.25rem;
}

a:focus-visible {
  outline: 3px solid var(--hover);
  outline-offset: 3px;
}
</style>
