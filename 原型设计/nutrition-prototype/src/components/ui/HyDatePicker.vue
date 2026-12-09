<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'
import HyIcon from './HyIcon.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '选择日期' },
  size: { type: String, default: 'md' },
  disabled: Boolean,
  clearable: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue'])
const attrs = useAttrs()

const open = ref(false)
const rootRef = ref(null)
const panelRef = ref(null)
const panelStyle = ref({})
const viewYear = ref(new Date().getFullYear())
const viewMonth = ref(new Date().getMonth()) // 0-11

const weekLabels = ['一', '二', '三', '四', '五', '六', '日']

const hasValue = computed(() => props.modelValue !== '' && props.modelValue != null)

const displayText = computed(() => {
  if (!hasValue.value) return ''
  const d = parseDate(props.modelValue)
  if (!d) return props.modelValue
  return formatDisplay(d)
})

const monthTitle = computed(() => `${viewYear.value}年${viewMonth.value + 1}月`)

const cells = computed(() => buildMonthCells(viewYear.value, viewMonth.value))

watch(open, async (v) => {
  if (v) {
    syncViewFromValue()
    await nextTick()
    positionPanel()
  }
})

function parseDate(str) {
  if (!str) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function toValue(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function formatDisplay(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function syncViewFromValue() {
  const d = parseDate(props.modelValue) || new Date()
  viewYear.value = d.getFullYear()
  viewMonth.value = d.getMonth()
}

function buildMonthCells(year, month) {
  const first = new Date(year, month, 1)
  // Monday-first: Sun=0 → 6, Mon=1 → 0
  let startPad = first.getDay() - 1
  if (startPad < 0) startPad = 6

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevDays = new Date(year, month, 0).getDate()
  const todayStr = toValue(new Date())
  const selectedStr = props.modelValue || ''

  const list = []
  for (let i = 0; i < startPad; i++) {
    const day = prevDays - startPad + 1 + i
    const date = new Date(year, month - 1, day)
    const value = toValue(date)
    list.push({
      day,
      value,
      inMonth: false,
      isToday: value === todayStr,
      isSelected: value === selectedStr,
    })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    const value = toValue(date)
    list.push({
      day,
      value,
      inMonth: true,
      isToday: value === todayStr,
      isSelected: value === selectedStr,
    })
  }
  const rest = 42 - list.length
  for (let day = 1; day <= rest; day++) {
    const date = new Date(year, month + 1, day)
    const value = toValue(date)
    list.push({
      day,
      value,
      inMonth: false,
      isToday: value === todayStr,
      isSelected: value === selectedStr,
    })
  }
  return list
}

function positionPanel() {
  const el = rootRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const width = 280
  let left = rect.left
  if (left + width > window.innerWidth - 8) {
    left = Math.max(8, window.innerWidth - width - 8)
  }
  panelStyle.value = {
    left: `${left}px`,
    top: `${rect.bottom + 6}px`,
    width: `${width}px`,
  }
}

function openPanel() {
  if (props.disabled) return
  open.value = true
}

function closePanel() {
  open.value = false
}

function selectDay(cell) {
  emit('update:modelValue', cell.value)
  closePanel()
}

function clear(e) {
  e?.stopPropagation?.()
  emit('update:modelValue', '')
  closePanel()
}

function pickToday() {
  emit('update:modelValue', toValue(new Date()))
  closePanel()
}

function shiftMonth(delta) {
  let m = viewMonth.value + delta
  let y = viewYear.value
  if (m < 0) {
    m = 11
    y -= 1
  } else if (m > 11) {
    m = 0
    y += 1
  }
  viewMonth.value = m
  viewYear.value = y
}

function onDocClick(e) {
  if (!rootRef.value) return
  if (rootRef.value.contains(e.target)) return
  if (panelRef.value && panelRef.value.contains(e.target)) return
  closePanel()
}

function onScroll() {
  if (open.value) positionPanel()
}

onMounted(() => {
  document.addEventListener('mousedown', onDocClick)
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('resize', onScroll)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocClick)
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <div
    ref="rootRef"
    class="hy-date"
    v-bind="attrs"
    :class="[
      `hy-date--${size}`,
      {
        'is-disabled': disabled,
        'is-open': open,
        'has-value': hasValue,
      },
    ]"
    @click="openPanel"
  >
    <span v-if="!hasValue" class="hy-date__placeholder">{{ placeholder }}</span>
    <span v-else class="hy-date__value">{{ displayText }}</span>

    <button
      v-if="clearable && hasValue && !disabled"
      type="button"
      class="hy-date__clear"
      aria-label="清空"
      @click="clear"
    >
      <HyIcon name="close" :size="12" />
    </button>
    <span class="hy-date__icon" aria-hidden="true">
      <HyIcon name="calendar" :size="14" />
    </span>
  </div>

  <Teleport to="body">
    <div
      v-if="open"
      ref="panelRef"
      class="hy-date-panel"
      :style="panelStyle"
      @mousedown.prevent
    >
      <div class="hy-date-panel__header">
        <button type="button" class="hy-date-panel__title" tabindex="-1">
          {{ monthTitle }}
          <HyIcon name="chevronDown" :size="14" />
        </button>
        <div class="hy-date-panel__nav">
          <button type="button" class="hy-date-panel__nav-btn" aria-label="上一月" @click="shiftMonth(-1)">
            <HyIcon name="chevronDown" :size="14" class="up" />
          </button>
          <button type="button" class="hy-date-panel__nav-btn" aria-label="下一月" @click="shiftMonth(1)">
            <HyIcon name="chevronDown" :size="14" />
          </button>
        </div>
      </div>

      <div class="hy-date-panel__weeks">
        <span v-for="w in weekLabels" :key="w">{{ w }}</span>
      </div>

      <div class="hy-date-panel__grid">
        <button
          v-for="cell in cells"
          :key="cell.value"
          type="button"
          class="hy-date-panel__day"
          :class="{
            'is-out': !cell.inMonth,
            'is-today': cell.isToday,
            'is-selected': cell.isSelected,
          }"
          @click="selectDay(cell)"
        >
          {{ cell.day }}
        </button>
      </div>

      <div class="hy-date-panel__footer">
        <button type="button" class="hy-date-panel__link" @click="clear">清除</button>
        <button type="button" class="hy-date-panel__link" @click="pickToday">今天</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.hy-date {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  background: var(--hy-color-surface);
  border: 1px solid var(--hy-color-border);
  border-radius: var(--hy-radius-md);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  cursor: pointer;
  padding: 0 4px 0 10px;
}

.hy-date:hover:not(.is-disabled) {
  border-color: var(--hy-color-primary-border);
}

.hy-date.is-open,
.hy-date:focus-within {
  border-color: var(--hy-color-primary);
  box-shadow: 0 0 0 3px rgba(0, 164, 120, 0.15);
}

.hy-date.is-disabled {
  background: var(--hy-color-fill);
  cursor: not-allowed;
  opacity: 0.7;
}

.hy-date--sm {
  height: var(--hy-control-h-sm);
}

.hy-date--md {
  height: var(--hy-control-h-md);
}

.hy-date--lg {
  height: var(--hy-control-h-lg);
}

.hy-date__placeholder,
.hy-date__value {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hy-date__placeholder {
  color: var(--hy-color-text-placeholder);
  font-weight: 400;
}

.hy-date__value {
  color: var(--hy-color-text);
}

.hy-date__clear,
.hy-date__icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 0;
  background: transparent;
  color: var(--hy-color-text-placeholder);
}

.hy-date__clear {
  width: 14px;
  height: 14px;
  margin-right: 4px;
  border-radius: 50%;
  background: #c0c4cc;
  color: #fff;
  cursor: pointer;
  padding: 0;
}

.hy-date__clear:hover {
  background: var(--hy-color-primary);
}

.hy-date__icon {
  margin-right: 2px;
  pointer-events: none;
}

.hy-date.is-open .hy-date__icon {
  color: var(--hy-color-primary);
}
</style>

<style>
.hy-date-panel {
  position: fixed;
  z-index: 3100;
  background: #fff;
  border: 1px solid var(--hy-color-border-light, #e8efeb);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(31, 42, 36, 0.12);
  padding: 10px 12px 8px;
  user-select: none;
}

.hy-date-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 0 2px;
}

.hy-date-panel__title {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: 0;
  background: transparent;
  padding: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--hy-color-text, #1f2a24);
  cursor: default;
}

.hy-date-panel__nav {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.hy-date-panel__nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--hy-color-text-secondary, #5b6b63);
  cursor: pointer;
}

.hy-date-panel__nav-btn:hover {
  background: var(--hy-color-primary-soft, #e6f7f1);
  color: var(--hy-color-primary, #00a478);
}

.hy-date-panel__nav-btn .up {
  transform: rotate(180deg);
}

.hy-date-panel__weeks {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 4px;
}

.hy-date-panel__weeks span {
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--hy-color-text-placeholder, #9aa8a1);
}

.hy-date-panel__grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px 0;
}

.hy-date-panel__day {
  height: 32px;
  border: 0;
  background: transparent;
  border-radius: 4px;
  font-size: 13px;
  color: var(--hy-color-text, #1f2a24);
  cursor: pointer;
}

.hy-date-panel__day:hover:not(.is-selected) {
  background: var(--hy-color-primary-soft, #e6f7f1);
  color: var(--hy-color-primary, #00a478);
}

.hy-date-panel__day.is-out {
  color: var(--hy-color-text-placeholder, #9aa8a1);
}

.hy-date-panel__day.is-today:not(.is-selected) {
  color: var(--hy-color-primary, #00a478);
  font-weight: 600;
}

.hy-date-panel__day.is-selected {
  background: var(--hy-color-primary, #00a478);
  color: #fff;
  font-weight: 600;
}

.hy-date-panel__day.is-selected:hover {
  background: var(--hy-color-primary-hover, #009268);
  color: #fff;
}

.hy-date-panel__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 6px;
  padding: 4px 4px 0;
  border-top: 1px solid var(--hy-color-border-light, #e8efeb);
}

.hy-date-panel__link {
  border: 0;
  background: transparent;
  padding: 6px 4px;
  font-size: 13px;
  color: var(--hy-color-primary, #00a478);
  cursor: pointer;
}

.hy-date-panel__link:hover {
  color: var(--hy-color-primary-hover, #009268);
}
</style>
