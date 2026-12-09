<script setup>
import { computed } from 'vue'
import HyEllipsis from './HyEllipsis.vue'

const props = defineProps({
  columns: { type: Array, default: () => [] }, // [{key, title, width, align, fixed, ellipsis, tipKey}]
  data: { type: Array, default: () => [] },
  rowKey: { type: String, default: 'id' },
  emptyText: { type: String, default: '暂无数据' },
})

const leftOffsets = computed(() => {
  const map = {}
  let left = 0
  props.columns.forEach((col) => {
    if (col.fixed === 'left') {
      map[col.key] = left
      left += parseWidth(col.width)
    }
  })
  return map
})

const rightOffsets = computed(() => {
  const map = {}
  let right = 0
  ;[...props.columns].reverse().forEach((col) => {
    if (col.fixed === 'right') {
      map[col.key] = right
      right += parseWidth(col.width)
    }
  })
  return map
})

function parseWidth(w) {
  if (!w) return 120
  if (typeof w === 'number') return w
  const n = parseFloat(String(w))
  return Number.isFinite(n) ? n : 120
}

function cellStyle(col) {
  const style = {
    textAlign: col.align || 'left',
    width: col.width,
    minWidth: col.width,
    maxWidth: col.width,
  }
  if (col.fixed === 'left') {
    style.left = `${leftOffsets.value[col.key] || 0}px`
  }
  if (col.fixed === 'right') {
    style.right = `${rightOffsets.value[col.key] || 0}px`
  }
  return style
}

function cellClass(col) {
  return {
    'is-fixed-left': col.fixed === 'left',
    'is-fixed-right': col.fixed === 'right',
    'is-ellipsis': col.ellipsis !== false,
  }
}

function tipOf(col, row) {
  if (typeof col.tip === 'function') return col.tip(row) ?? ''
  if (col.tip != null) return col.tip
  if (col.tipKey) {
    const v = row[col.tipKey]
    if (Array.isArray(v)) return v.join('、')
    return v == null ? '' : String(v)
  }
  const v = row[col.key]
  if (Array.isArray(v)) return v.join('、')
  if (v == null) return ''
  return String(v)
}
</script>

<template>
  <div class="hy-table-wrap">
    <table class="hy-table">
      <colgroup>
        <col
          v-for="col in columns"
          :key="col.key"
          :style="{ width: col.width, minWidth: col.width }"
        />
      </colgroup>
      <thead>
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            :class="cellClass(col)"
            :style="cellStyle(col)"
          >
            <div class="hy-table__cell">{{ col.title }}</div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!data.length">
          <td :colspan="columns.length" class="hy-table__empty">{{ emptyText }}</td>
        </tr>
        <tr v-for="(row, index) in data" :key="row[rowKey] ?? index">
          <td
            v-for="col in columns"
            :key="col.key"
            :class="cellClass(col)"
            :style="cellStyle(col)"
          >
            <HyEllipsis
              v-if="col.ellipsis !== false"
              class="hy-table__cell"
              :content="tipOf(col, row)"
            >
              <slot :name="col.key" :row="row" :index="index">
                {{ row[col.key] }}
              </slot>
            </HyEllipsis>
            <div v-else class="hy-table__cell hy-table__cell--raw">
              <slot :name="col.key" :row="row" :index="index">
                {{ row[col.key] }}
              </slot>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.hy-table-wrap {
  width: 100%;
  overflow: auto;
  border: 1px solid var(--hy-color-border-light);
  border-radius: var(--hy-radius-lg);
  background: var(--hy-color-surface);
}

.hy-table {
  width: max-content;
  min-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}

.hy-table th,
.hy-table td {
  padding: 7px 10px;
  border-bottom: 1px solid var(--hy-color-border-light);
  font-size: 13px;
  vertical-align: middle;
  background: var(--hy-color-surface);
  box-sizing: border-box;
}

.hy-table th {
  background: var(--hy-color-fill);
  color: var(--hy-color-text-secondary);
  font-weight: 600;
  position: sticky;
  top: 0;
  z-index: 3;
}

.hy-table__cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.hy-table__cell--raw {
  overflow: visible;
  white-space: nowrap;
}

.hy-table tbody tr:hover td {
  background: var(--hy-color-primary-soft);
}

.hy-table tbody tr:last-child td {
  border-bottom: 0;
}

.hy-table th.is-fixed-left,
.hy-table td.is-fixed-left {
  position: sticky;
  z-index: 2;
}

.hy-table th.is-fixed-left {
  z-index: 4;
}

.hy-table th.is-fixed-right,
.hy-table td.is-fixed-right {
  position: sticky;
  z-index: 2;
}

.hy-table th.is-fixed-right {
  z-index: 4;
}

.hy-table td.is-fixed-left,
.hy-table td.is-fixed-right {
  background: var(--hy-color-surface);
}

.hy-table tbody tr:hover td.is-fixed-left,
.hy-table tbody tr:hover td.is-fixed-right {
  background: var(--hy-color-primary-soft);
}

.hy-table th.is-fixed-left,
.hy-table td.is-fixed-left {
  box-shadow: 6px 0 8px -6px rgba(31, 42, 36, 0.18);
}

.hy-table th.is-fixed-right,
.hy-table td.is-fixed-right {
  box-shadow: -6px 0 8px -6px rgba(31, 42, 36, 0.18);
}

.hy-table__empty {
  text-align: center !important;
  color: var(--hy-color-text-placeholder);
  padding: 36px 14px !important;
  white-space: normal;
}
</style>
