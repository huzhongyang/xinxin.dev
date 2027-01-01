<script setup lang="ts">
import type { Toc } from '@nuxt/content'

const props = defineProps<{
  toc: Toc | undefined
  postContainer: HTMLElement | null
}>()

const route = useRoute()
const router = useRouter()

const currentTitleId = ref<string | null>(null)

let observer: IntersectionObserver | null = null
let domObserver: MutationObserver | null = null
let generation = 0

function disconnectObservers() {
  observer?.disconnect()
  observer = null
  domObserver?.disconnect()
  domObserver = null
}

function observeHeadings(container: HTMLElement) {
  disconnectObservers()
  const headings = Array.from(container.querySelectorAll<HTMLElement>('h2[id], h3[id]'))

  if (headings.length === 0) {
    domObserver = new MutationObserver(() => {
      if (container.querySelector('h2[id], h3[id]')) observeHeadings(container)
    })
    domObserver.observe(container, { childList: true, subtree: true })
    return
  }

  observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        currentTitleId.value = entry.target.id
      }
    },
    {
      root: null,
      rootMargin: '0px 0px -90%',
      threshold: 0,
    },
  )
  for (const heading of headings) observer.observe(heading)
}

watch(
  [() => props.postContainer, () => props.toc],
  async ([container]) => {
    const currentGeneration = ++generation
    disconnectObservers()
    currentTitleId.value = null
    if (!container) return
    await nextTick()
    if (currentGeneration !== generation || props.postContainer !== container) return
    observeHeadings(container)
  },
  { immediate: true, flush: 'post' },
)

onBeforeUnmount(() => {
  generation += 1
  disconnectObservers()
})

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function focusHeading(id: string) {
  const heading = document.getElementById(id)
  if (!heading) return null
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  return heading
}

function scrollToHeading(id: string) {
  const heading = focusHeading(id)
  if (!heading) return
  heading.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  })
  heading.focus({ preventScroll: true })
}

async function handleLinkClick(event: MouseEvent, id: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const heading = focusHeading(id)
  if (!heading) return

  event.preventDefault()
  const hash = `#${id}`
  if (decodeURIComponent(route.hash || '') === hash) {
    scrollToHeading(id)
    return
  }

  const failure = await router.push({ path: route.path, query: route.query, hash })
  if (failure) scrollToHeading(id)
  else heading.focus({ preventScroll: true })
}
</script>

<template>
  <ul>
    <li v-for="item in props.toc?.links" :key="item.id" text="12px #8e8787">
      <a
        :href="`#${item.id}`"
        class="toc-link h-5"
        flex="~ nowrap items-center gap-2"
        @click="handleLinkClick($event, item.id)"
      >
        <div
          :class="[currentTitleId === item.id ? 'bg-[#373737]' : 'bg-[#8e8787]']"
          rounded-20px
          h-4px
          w-16px
          inline-block
          duration-800
        />
        <span
          max-w-84px
          text="ellipsis"
          whitespace-nowrap
          duration-800
          overflow-hidden
          :class="[currentTitleId === item.id ? 'opacity-[1]' : 'opacity-[0]']"
        >
          {{ item.text }}
        </span>
      </a>
      <ul v-if="item.children">
        <li v-for="child in item.children" :key="child.id">
          <a
            :href="`#${child.id}`"
            class="toc-link h-5"
            flex="~ nowrap items-center gap-2"
            @click="handleLinkClick($event, child.id)"
          >
            <div
              :class="[currentTitleId === child.id ? 'bg-[#373737]' : 'bg-[#8e8787]']"
              mr-10px
              rounded-20px
              h-4px
              w-10px
              inline-block
              duration-800
            />
            <span
              text="ellipsis"
              max-w-84px
              whitespace-nowrap
              duration-800
              overflow-hidden
              :class="[currentTitleId === child.id ? 'opacity-[1]' : 'opacity-[0]']"
            >
              {{ child.text }}
            </span>
          </a>
        </li>
      </ul>
    </li>
  </ul>
</template>

<style scoped>
.toc-link:focus-visible {
  border-radius: 4px;
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.toc-link:hover span,
.toc-link:focus-visible span,
.toc-link:focus-within span {
  opacity: 1;
}

.toc-link:focus-visible span,
.toc-link:focus-within span {
  transition-duration: 0ms;
}

@media (prefers-reduced-motion: reduce) {
  .toc-link span,
  .toc-link > div {
    transition: none;
  }
}
</style>
