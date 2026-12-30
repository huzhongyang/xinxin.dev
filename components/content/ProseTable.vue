<template>
  <div class="table-scroll" tabindex="0" role="region" aria-label="数据表格">
    <table>
      <slot />
    </table>
  </div>
</template>

<style lang="scss">
.markdown-body {
  .table-scroll {
    border: 1px solid var(--line);
    border-radius: 0.75rem;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
  }

  table {
    width: 100%;
    min-width: 100%;
    line-height: 1.6;
    font-size: 0.925rem;
  }

  th,
  td {
    min-width: 6rem;
    padding: 0.65rem 0.85rem;
    vertical-align: top;
  }

  :is(th, td):last-child {
    min-width: 14rem;
  }
  :is(th, td)[align='left'] {
    text-align: left;
  }
  :is(th, td)[align='center'] {
    text-align: center;
  }
  :is(th, td)[align='right'] {
    text-align: right;
  }
  tr + tr,
  tbody {
    border-top: 1px solid var(--line);
  }
  :is(th, td) + :is(th, td) {
    border-left: 1px solid var(--line);
  }
  th,
  tbody tr:nth-child(even) {
    background: var(--panel);
  }
}
</style>
