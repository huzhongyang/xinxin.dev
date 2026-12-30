<template>
  <li>
    <slot />
  </li>
</template>

<style lang="scss">
.markdown-body {
  li + li,
  li > :is(ul, ol, p) {
    margin-top: 0.35em;
  }

  li::marker {
    color: var(--muted);
  }
  .task-list-item {
    list-style: none;
  }

  input[type='checkbox'] {
    appearance: none;
    display: inline-grid;
    place-content: center;
    width: 1em;
    height: 1em;
    margin-inline: -1.5em 0.25em;
    border: 2px solid var(--muted);
    border-radius: 0.25em;
    vertical-align: -0.1em;
    opacity: 1;
  }

  input:checked {
    background: var(--link);
    border-color: var(--link);
  }

  input:checked::after {
    content: '';
    width: 0.36em;
    height: 0.65em;
    border: solid var(--paper);
    border-width: 0 2px 2px 0;
    transform: translateY(-1px) rotate(45deg);
  }
}
</style>
