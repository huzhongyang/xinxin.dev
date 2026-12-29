<script setup lang="ts">
import { useHead } from '#app'

const projects = [
  {
    title: '三维地图与车机体验',
    description: '面向真实业务场景，构建可交互、可落地的三维地图和车机界面。',
    tags: ['Vue', 'TypeScript', '3D Map'],
  },
  {
    title: '跨端工程实践',
    description: '探索 Rust、Go 与 macOS 桌面应用，把 Web 工程能力延伸到更多端侧。',
    tags: ['Rust', 'Go', 'macOS'],
  },
  {
    title: '内容与工具系统',
    description: '把日常经验沉淀成文章、工具和清晰的工作流，让复杂问题更容易复用。',
    tags: ['Nuxt', 'Content', 'Open Source'],
  },
]

const capabilities = [
  {
    name: 'Frontend',
    items: ['Vue', 'TypeScript', 'Nuxt', 'UnoCSS'],
  },
  {
    name: 'Engineering',
    items: ['Rust', 'Go', 'macOS', '桌面应用'],
  },
  {
    name: 'Domain',
    items: ['三维地图', '车机', '信创项目', '全栈开发'],
  },
]

const stats = [
  { value: 'Vue', label: '日常主力' },
  { value: 'Rust', label: '持续探索' },
  { value: '3D', label: '业务方向' },
]

useHead({
  title: '0x7A79 · Software Engineer',
  meta: [
    {
      name: 'description',
      content: '0x7A79 的个人主页，关注 Vue、TypeScript、Rust、Go 与三维地图。',
    },
  ],
})
</script>

<template>
  <main class="home-page">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow">SOFTWARE ENGINEER · 合肥</p>
        <h1 id="hero-title">把复杂的技术，做成清晰可靠的产品。</h1>
        <p class="hero-description">
          我是 0x7A79，一名全栈开发者。主要使用 Vue 和 TypeScript，也在研究 Rust、Go、macOS
          桌面应用，以及三维地图和车机体验。
        </p>
        <div class="hero-actions">
          <a class="button button-primary" href="#projects">查看项目 <span aria-hidden="true">↓</span></a>
          <a class="button button-secondary" href="#contact">联系我 <span aria-hidden="true">↗</span></a>
        </div>
      </div>

      <div class="hero-note" aria-label="个人简介">
        <div class="note-mark" aria-hidden="true">✦</div>
        <p>现在关注</p>
        <strong>让软件更懂人</strong>
        <span>从界面细节，到工程底层。</span>
      </div>
    </section>

    <div class="stats" aria-label="技术概览">
      <div v-for="stat in stats" :key="stat.value" class="stat">
        <strong>{{ stat.value }}</strong>
        <span>{{ stat.label }}</span>
      </div>
    </div>

    <section id="projects" class="section" aria-labelledby="projects-title">
      <div class="section-heading">
        <div>
          <p class="eyebrow">SELECTED WORK</p>
          <h2 id="projects-title">做过一些有意思的事</h2>
        </div>
        <NuxtLink class="text-link" to="/journey">查看经历 <span aria-hidden="true">↗</span></NuxtLink>
      </div>

      <div class="project-grid">
        <article v-for="(project, index) in projects" :key="project.title" class="project-card">
          <div class="project-index">0{{ index + 1 }}</div>
          <h3>{{ project.title }}</h3>
          <p>{{ project.description }}</p>
          <ul class="tag-list" :aria-label="`${project.title} 技术标签`">
            <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="section capability-section" aria-labelledby="capability-title">
      <div class="section-heading">
        <div>
          <p class="eyebrow">WHAT I USE</p>
          <h2 id="capability-title">能力和兴趣</h2>
        </div>
      </div>

      <div class="capability-grid">
        <div v-for="group in capabilities" :key="group.name" class="capability-group">
          <h3>{{ group.name }}</h3>
          <ul>
            <li v-for="item in group.items" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>
    </section>

    <section id="writing" class="writing-callout" aria-labelledby="writing-title">
      <div>
        <p class="eyebrow">FROM THE NOTEBOOK</p>
        <h2 id="writing-title">把思考写下来</h2>
        <p>记录前端工程、工具实践和那些值得回头看的问题。</p>
      </div>
      <NuxtLink class="button button-primary" to="/writing">阅读文章 <span aria-hidden="true">↗</span></NuxtLink>
    </section>

    <footer id="contact" class="home-footer">
      <p>有产品、前端或跨端工程相关的想法，欢迎联系我。</p>
      <div class="footer-links">
        <a href="https://github.com/0x7A79" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://x.com/hzy18023" target="_blank" rel="noopener noreferrer">X</a>
      </div>
    </footer>
  </main>
</template>

<style scoped>
.home-page {
  --home-text: #171717;
  --home-muted: #5f6368;
  --home-subtle: #f4f4f1;
  --home-border: #deded8;
  --home-accent: #b64b30;
  --home-accent-dark: #8e321f;
  min-height: 100%;
  padding: clamp(2rem, 5vw, 5.5rem) clamp(1.25rem, 5vw, 5.5rem) 3rem;
  color: var(--home-text);
  background: #fbfbf9;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

:global(.dark) .home-page {
  --home-text: #f5f5f2;
  --home-muted: #b6b7b2;
  --home-subtle: #1c1d1b;
  --home-border: #383a36;
  --home-accent: #ed8a6e;
  --home-accent-dark: #ffb39d;
  background: #111210;
}

.hero,
.section,
.writing-callout,
.home-footer,
.stats {
  width: min(100%, 68rem);
  margin-inline: auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(13rem, 17rem);
  gap: clamp(2rem, 8vw, 8rem);
  align-items: end;
  min-height: min(43rem, calc(100dvh - 5rem));
}

.hero-copy {
  max-width: 45rem;
}

.eyebrow {
  margin: 0 0 1.25rem;
  color: var(--home-accent-dark);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  line-height: 1.4;
}

h1,
h2,
h3,
p {
  margin-top: 0;
}

h1 {
  max-width: 11ch;
  margin-bottom: 1.75rem;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(3.25rem, 7vw, 6.8rem);
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 0.96;
}

.hero-description {
  max-width: 38rem;
  margin-bottom: 2rem;
  color: var(--home-muted);
  font-size: clamp(1rem, 1.5vw, 1.2rem);
  line-height: 1.75;
}

.hero-actions,
.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.button {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  padding: 0.65rem 1.1rem;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.2;
  text-decoration: none;
  transition: transform 180ms ease, background-color 180ms ease, border-color 180ms ease;
}

.button:hover {
  transform: translateY(-2px);
}

.button:focus-visible,
a:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--home-accent) 60%, transparent);
  outline-offset: 4px;
}

.button-primary {
  color: #fff;
  background: var(--home-accent);
}

.button-primary:hover {
  background: var(--home-accent-dark);
}

.button-secondary {
  color: var(--home-text);
  border-color: var(--home-border);
  background: transparent;
}

.button-secondary:hover {
  border-color: var(--home-text);
}

.hero-note {
  padding: 1.3rem 0 1.3rem 1.3rem;
  border-left: 1px solid var(--home-accent);
}

.note-mark {
  margin-bottom: 2.8rem;
  color: var(--home-accent);
  font-size: 1.6rem;
}

.hero-note p,
.hero-note span {
  display: block;
  color: var(--home-muted);
  font-size: 0.85rem;
  line-height: 1.6;
}

.hero-note strong {
  display: block;
  margin: 0.3rem 0 0.5rem;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.55rem;
  font-weight: 500;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-top: clamp(3rem, 9vw, 8rem);
  border-top: 1px solid var(--home-border);
  border-bottom: 1px solid var(--home-border);
}

.stat {
  display: flex;
  min-height: 5.8rem;
  flex-direction: column;
  justify-content: center;
  padding: 1rem 1.25rem;
  border-right: 1px solid var(--home-border);
}

.stat:first-child {
  padding-left: 0;
}

.stat:last-child {
  border-right: 0;
}

.stat strong {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.35rem;
  font-weight: 500;
}

.stat span {
  margin-top: 0.3rem;
  color: var(--home-muted);
  font-size: 0.78rem;
}

.section {
  padding-top: clamp(5rem, 10vw, 9rem);
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.section-heading .eyebrow {
  margin-bottom: 0.8rem;
}

h2 {
  margin-bottom: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(2rem, 4vw, 3.5rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.05;
}

.text-link,
.footer-links a {
  color: var(--home-text);
  font-size: 0.9rem;
  font-weight: 700;
  text-underline-offset: 0.25rem;
}

.text-link:hover,
.footer-links a:hover {
  color: var(--home-accent-dark);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.project-card {
  min-height: 18rem;
  padding: 1.5rem;
  border: 1px solid var(--home-border);
  background: var(--home-subtle);
  transition: border-color 180ms ease, transform 180ms ease;
}

.project-card:hover {
  border-color: var(--home-accent);
  transform: translateY(-3px);
}

.project-index {
  margin-bottom: 4.2rem;
  color: var(--home-accent-dark);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.75rem;
  font-weight: 700;
}

.project-card h3,
.capability-group h3 {
  margin-bottom: 0.7rem;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.35;
}

.project-card p {
  min-height: 4.2rem;
  margin-bottom: 1.2rem;
  color: var(--home-muted);
  font-size: 0.9rem;
  line-height: 1.65;
}

.tag-list,
.capability-group ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tag-list li,
.capability-group li {
  padding: 0.35rem 0.55rem;
  border: 1px solid var(--home-border);
  border-radius: 999px;
  color: var(--home-muted);
  font-size: 0.72rem;
  line-height: 1.2;
}

.capability-section {
  padding-bottom: clamp(5rem, 10vw, 9rem);
}

.capability-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  border-top: 1px solid var(--home-border);
}

.capability-group {
  padding-top: 1.25rem;
}

.capability-group h3 {
  color: var(--home-accent-dark);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.writing-callout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  padding: 2.25rem;
  border: 1px solid var(--home-border);
  background: var(--home-subtle);
}

.writing-callout .eyebrow {
  margin-bottom: 0.8rem;
}

.writing-callout h2 {
  margin-bottom: 0.6rem;
}

.writing-callout p:last-child {
  margin-bottom: 0;
  color: var(--home-muted);
  line-height: 1.6;
}

.home-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  padding-top: 4rem;
  color: var(--home-muted);
  font-size: 0.85rem;
}

.home-footer p {
  margin-bottom: 0;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) 13rem;
    gap: 2rem;
  }

  .project-grid {
    grid-template-columns: 1fr;
  }

  .project-card {
    min-height: auto;
  }

  .project-index {
    margin-bottom: 2.5rem;
  }
}

@media (max-width: 640px) {
  .home-page {
    padding: 2rem 1.25rem 2.5rem;
  }

  .hero {
    display: block;
    min-height: auto;
  }

  h1 {
    max-width: 10ch;
    font-size: clamp(3.1rem, 15vw, 5rem);
  }

  .hero-note {
    max-width: 17rem;
    margin-top: 3rem;
  }

  .stats {
    margin-top: 4rem;
  }

  .stat {
    padding-inline: 0.65rem;
  }

  .stat:first-child {
    padding-left: 0;
  }

  .section-heading,
  .writing-callout,
  .home-footer {
    align-items: flex-start;
    flex-direction: column;
  }

  .section-heading {
    margin-bottom: 1.5rem;
  }

  .capability-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .capability-group {
    padding-block: 1.25rem;
    border-bottom: 1px solid var(--home-border);
  }

  .writing-callout {
    padding: 1.5rem;
  }

  .home-footer {
    padding-top: 3rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .button,
  .project-card {
    transition: none;
  }
}
</style>
