<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'
import HyIcon from './HyIcon.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, default: () => [] }, // [{label, value}]
  placeholder: { type: String, default: '请选择' },
  size: { type: String, default: 'md' },
  disabled: Boolean,
  clearable: { type: Boolean, default: true },
  filterable: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue'])
const attrs = useAttrs()

const open = ref(false)
const keyword = ref('')
const searching = ref(false)
const rootRef = ref(null)
const inputRef = ref(null)
const panelRef = ref(null)
const panelStyle = ref({})

const selected = computed(() =>
  props.options.find((o) => String(o.value) === String(props.modelValue) && o.value !== ''),
)

const displayText = computed(() => {
  if (open.value && props.filterable && searching.value) return keyword.value
  return selected.value?.label || ''
})

const filteredOptions = computed(() => {
  const list = props.options.filter((o) => o.value !== '' && o.value != null)
  const kw = keyword.value.trim().toLowerCase()
  if (!props.filterable || !searching.value || !kw) return list
  return list.filter((o) => String(o.label).toLowerCase().includes(kw))
})

watch(open, async (v) => {
  if (v) {
    keyword.value = selected.value?.label || ''
    searching.value = false
    await nextTick()
    positionPanel()
    inputRef.value?.focus()
    inputRef.value?.select?.()
  } else {
    keyword.value = ''
    searching.value = false
  }
})

function positionPanel() {
  const el = rootRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  panelStyle.value = {
    left: `${rect.left}px`,
    top: `${rect.bottom + 6}px`,
    width: `${Math.max(rect.width, 160)}px`,
  }
}

function toggle() {
  if (props.disabled) return
  open.value = !open.value
}

function openPanel() {
  if (props.disabled) return
  open.value = true
}

function onInput(e) {
  searching.value = true
  keyword.value = e.target.value
  open.value = true
}

function selectOpt(opt) {
  emit('update:modelValue', opt.value)
  open.value = false
}

function clear(e) {
  e.stopPropagation()
  emit('update:modelValue', '')
  keyword.value = ''
  searching.value = false
  open.value = false
}

function onDocClick(e) {
  if (!rootRef.value) return
  if (rootRef.value.contains(e.target)) return
  if (panelRef.value && panelRef.value.contains(e.target)) return
  open.value = false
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
    class="hy-select"
    v-bind="attrs"
    :class="[
      `hy-select--${size}`,
      {
        'is-disabled': disabled,
        'is-open': open,
        'has-value': modelValue !== '' && modelValue != null,
      },
    ]"
    @click="openPanel"
  >
    <input
      v-if="filterable"
      ref="inputRef"
      class="hy-select__input"
      :value="displayText"
      :placeholder="placeholder"
      :disabled="disabled"
      autocomplete="off"
      @focus="openPanel"
      @input="onInput"
      @click.stop="openPanel"
    />
    <button
      v-else
      type="button"
      class="hy-select__text"
      :disabled="disabled"
      @click="toggle"
    >
      <span v-if="selected">{{ selected.label }}</span>
      <span v-else class="ph">{{ placeholder }}</span>
    </button>

    <button
      v-if="clearable && modelValue !== '' && modelValue != null && !disabled"
      type="button"
      class="hy-select__clear"
      aria-label="清空"
      @click="clear"
    >
      <HyIcon name="close" :size="12" />
    </button>
    <span class="hy-select__arrow" :class="{ open }">
      <HyIcon name="chevronDown" :size="14" />
    </span>
  </div>

  <Teleport to="body">
    <div
      v-if="open"
      ref="panelRef"
      class="hy-select-panel"
      :style="panelStyle"
      @mousedown.prevent
    >
      <button
        v-for="opt in filteredOptions"
        :key="String(opt.value)"
        type="button"
        class="hy-select-option"
        :class="{ 'is-active': String(opt.value) === String(modelValue) }"
        @click="selectOpt(opt)"
      >
        {{ opt.label }}
      </button>
      <div v-if="!filteredOptions.length" class="hy-select-empty">无匹配选项</div>
    </div>
  </Teleport>
</template>

<style scoped>
.hy-select {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  background: var(--hy-color-surface);
  border: 1px solid var(--hy-color-border);
  border-radius: var(--hy-radius-md);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  cursor: pointer;
}

.hy-select:hover:not(.is-disabled) {
  border-color: var(--hy-color-primary-border);
}

.hy-select.is-open,
.hy-select:focus-within {
  border-color: var(--hy-color-primary);
  box-shadow: 0 0 0 3px rgba(0, 164, 120, 0.15);
}

.hy-select.is-disabled {
  background: var(--hy-color-fill);
  cursor: not-allowed;
  opacity: 0.7;
}

.hy-select--sm {
  height: var(--hy-control-h-sm);
}

.hy-select--md {
  height: var(--hy-control-h-md);
}

.hy-select--lg {
  height: var(--hy-control-h-lg);
}

.hy-select__input,
.hy-select__text {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  padding: 0 4px 0 10px;
  font-size: 13px;
  text-align: left;
  color: var(--hy-color-text);
  cursor: inherit;
}

.hy-select__input::placeholder,
.hy-select__text .ph {
  color: var(--hy-color-text-placeholder);
  font-size: 13px;
  font-weight: 400;
}

.hy-select__clear,
.hy-select__arrow {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 0;
  background: transparent;
  color: var(--hy-color-text-placeholder);
  cursor: pointer;
}

.hy-select__clear {
  margin-right: 0;
  border-radius: 50%;
  background: #c0c4cc;
  color: #fff;
  width: 14px;
  height: 14px;
  margin-right: 4px;
}

.hy-select__clear:hover {
  background: var(--hy-color-primary);
}

.hy-select__arrow {
  margin-right: 4px;
  transition: transform 0.15s ease, color 0.15s ease;
}

.hy-select__arrow.open,
.hy-select.is-open .hy-select__arrow {
  transform: rotate(180deg);
  color: var(--hy-color-primary);
}
</style>

<style>
.hy-select-panel {
  position: fixed;
  z-index: 3100;
  max-height: 240px;
  overflow: auto;
  padding: 6px;
  background: #fff;
  border: 1px solid var(--hy-color-border-light, #e8efeb);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(31, 42, 36, 0.12);
}

.hy-select-option {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  padding: 7px 10px;
  border-radius: 6px;
  font-size: 13px;
  color: var(--hy-color-text, #1f2a24);
  cursor: pointer;
}

.hy-select-option:hover {
  background: var(--hy-color-primary-soft, #e6f7f1);
  color: var(--hy-color-primary, #00a478);
}

.hy-select-option.is-active {
  background: var(--hy-color-primary-soft, #e6f7f1);
  color: var(--hy-color-primary, #00a478);
  font-weight: 600;
}

.hy-select-empty {
  padding: 12px;
  text-align: center;
  font-size: 12px;
  color: var(--hy-color-text-placeholder, #9aa8a1);
}
</style>
