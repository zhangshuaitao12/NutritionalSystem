<script setup>
import HyButton from './HyButton.vue'

defineProps({
  modelValue: Boolean,
  title: { type: String, default: '提示' },
  width: { type: String, default: '520px' },
  showFooter: { type: Boolean, default: true },
  confirmText: { type: String, default: '确定' },
  cancelText: { type: String, default: '取消' },
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

function close() {
  emit('update:modelValue', false)
  emit('cancel')
}

function confirm() {
  emit('confirm')
  emit('update:modelValue', false)
}
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="hy-modal-mask" @click.self="close">
      <div class="hy-modal" :style="{ width }" role="dialog" aria-modal="true">
        <header class="hy-modal__header">
          <h3>{{ title }}</h3>
          <button class="hy-modal__close" type="button" aria-label="关闭" @click="close">×</button>
        </header>
        <div class="hy-modal__body">
          <slot />
        </div>
        <footer v-if="showFooter" class="hy-modal__footer">
          <slot name="footer">
            <HyButton type="ghost" @click="close">{{ cancelText }}</HyButton>
            <HyButton type="primary" @click="confirm">{{ confirmText }}</HyButton>
          </slot>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.hy-modal-mask {
  position: fixed;
  inset: 0;
  z-index: var(--hy-z-modal);
  background: rgba(20, 40, 32, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.hy-modal {
  max-width: 100%;
  background: var(--hy-color-surface);
  border-radius: var(--hy-radius-lg);
  box-shadow: var(--hy-shadow-md);
  overflow: hidden;
}

.hy-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid var(--hy-color-border-light);
}

.hy-modal__header h3 {
  font-size: 16px;
  font-weight: 600;
}

.hy-modal__close {
  border: 0;
  background: transparent;
  font-size: 22px;
  line-height: 1;
  color: var(--hy-color-text-placeholder);
  cursor: pointer;
}

.hy-modal__close:hover {
  color: var(--hy-color-text);
}

.hy-modal__body {
  padding: 18px;
  max-height: min(70vh, 560px);
  overflow: auto;
}

.hy-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 18px 16px;
  border-top: 1px solid var(--hy-color-border-light);
}
</style>
