<script setup lang="ts">
import { setResponseStatus, useHead } from '#app'

const props = defineProps<{ statusCode?: number; pending: boolean; detail?: boolean }>()
defineEmits<{ retry: [] }>()

const missing = computed(() => props.detail && props.statusCode === 404)
const title = computed(() => (missing.value ? '文章不存在或尚未发布' : '文章加载失败'))

if (import.meta.server) {
  const status = props.statusCode
  const serviceStatus = status && status >= 500 && status < 600 ? status : 503
  setResponseStatus(missing.value ? 404 : serviceStatus)
}

useHead({ title: () => `${title.value} · 0x7A79` })
</script>

<template>
  <section class="p-6" role="alert">
    <h1 class="text-xl font-bold">{{ title }}</h1>
    <p v-if="missing" class="mt-2">请检查链接，或返回文章列表查看其他文章。</p>
    <template v-else>
      <p class="mt-2">数据服务暂时不可用，请稍后重试。</p>
      <button
        type="button"
        class="mt-4 min-h-11 rounded-lg border px-4"
        :disabled="pending"
        @click="$emit('retry')"
      >
        {{ pending ? '重试中…' : '重试' }}
      </button>
    </template>
  </section>
</template>
