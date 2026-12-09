<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  content: { type: [String, Number], default: '' },
  disabled: Boolean,
  /** 仅在内容溢出时显示（由外部控制也可） */
  onlyOverflow: { type: Boolean, default: false },
  placement: { type: String, default: 'top' }, // top | bottom
})

const visible = ref(false)
const style = ref({})
const triggerRef = ref(null)
let hideTimer = null

watch(
  () => props.content,
  () => {
    if (!props.content) visible.value = false
  },
)

function clearHide() {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

function isOverflow(el) {
  if (!el) return false
  if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
    return true
  }
  const child = el.firstElementChild
  if (child) {
    return child.scrollWidth > child.clientWidth + 1 || child.scrollHeight > child.clientHeight + 1
  }
  return false
}

async function show() {
  clearHide()
  if (props.disabled || props.content === '' || props.content == null) return
  const el = triggerRef.value
  if (props.onlyOverflow && el && !isOverflow(el)) return

  visible.value = true
  await nextTick()
  position()
}

function hide() {
  clearHide()
  hideTimer = setTimeout(() => {
    visible.value = false
  }, 80)
}

function position() {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const gap = 8
  const top =
    props.placement === 'bottom'
      ? rect.bottom + gap
      : rect.top - gap
  style.value = {
    left: `${rect.left + rect.width / 2}px`,
    top: `${top}px`,
    transform:
      props.placement === 'bottom'
        ? 'translate(-50%, 0)'
        : 'translate(-50%, -100%)',
  }
}

function onScroll() {
  if (visible.value) position()
}

onBeforeUnmount(() => {
  clearHide()
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', onScroll)
})

watch(visible, (v) => {
  if (v) {
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
  } else {
    window.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', onScroll)
  }
})

defineExpose({ show, hide })
</script>

<template>
  <span
    ref="triggerRef"
    class="hy-tooltip-trigger"
    @mouseenter="show"
    @mouseleave="hide"
    @focus="show"
    @blur="hide"
  >
    <slot />
  </span>

  <Teleport to="body">
    <div
      v-if="visible && content !== '' && content != null"
      class="hy-tooltip"
      :class="[`is-${placement}`]"
      :style="style"
      role="tooltip"
      @mouseenter="clearHide"
      @mouseleave="hide"
    >
      {{ content }}
    </div>
  </Teleport>
</template>

<style scoped>
.hy-tooltip-trigger {
  display: block;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
}
</style>

<style>
.hy-tooltip {
  position: fixed;
  z-index: 3000;
  max-width: min(360px, calc(100vw - 24px));
  padding: 6px 10px;
  border-radius: 6px;
  background: #303133;
  color: #fff;
  font-size: 12px;
  line-height: 1.5;
  word-break: break-all;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
  pointer-events: none;
  white-space: normal;
}

.hy-tooltip.is-top::after,
.hy-tooltip.is-bottom::after {
  content: "";
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  border: 5px solid transparent;
}

.hy-tooltip.is-top::after {
  top: 100%;
  border-top-color: #303133;
}

.hy-tooltip.is-bottom::after {
  bottom: 100%;
  border-bottom-color: #303133;
}
</style>
