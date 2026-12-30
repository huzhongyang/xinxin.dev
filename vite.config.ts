import { defineConfig } from 'vite-plus'

import fmt from './oxfmt.config'
import lint from './oxlint.config'

export default defineConfig({
  fmt,
  lint,
  staged: {
    '*.{ts,js,mjs,vue}': 'vp check',
    '*.{css,json,md}': 'vp fmt --check',
  },
})
