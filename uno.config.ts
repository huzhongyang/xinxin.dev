import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetTypography,
  presetWebFonts,
  presetWind4,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss'

export default defineConfig({
  content: {
    filesystem: ['content/**/*.md'],
  },
  rules: [
    [
      'drag-none',
      {
        '-webkit-user-drag': 'none',
      },
    ],
    [
      'cur-path',
      {
        'background-color': 'var(--bg-cur-path)',
        color: 'var(--color-cur-path)',
      },
    ],
  ],
  shortcuts: {
    'font-base': 'font-mono',
    'border-base': 'border-gray-300/60 dark:border-gray-600/60',
    'bg-base': 'bg-gray-100/40 dark:bg-gray-800/40',
    'menu-hover-bg': 'bg-[rgb(230,231,235)]/100 dark:bg-gray-700',
    'typography-underline':
      'decoration-none relative inline-block text-neutral-800 font-medium text-base ' +
      "after:content-[''] after:absolute after:left-0 after:bottom-1px after:w-0 after:h-[2px] after:bg-blue-500 " +
      'after:transition-all after:duration-300 hover:after:w-full',
  },
  theme: {
    colors: {
      // ...
    },
  },
  presets: [
    presetWind4(),
    presetAttributify(),
    presetIcons({
      cdn: 'https://esm.sh/',
    }),
    presetTypography(),
    presetWebFonts({
      provider: 'google',
      fonts: {
        sans: 'Roboto',
        mono: ['Fira Code', 'Fira Mono:400,700'],
      },
    }),
  ],
  transformers: [transformerDirectives(), transformerVariantGroup()],
})
