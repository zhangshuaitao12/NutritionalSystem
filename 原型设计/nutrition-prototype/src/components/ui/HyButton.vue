<script setup>
defineProps({
  type: {
    type: String,
    default: 'primary', // primary | secondary | ghost | danger | link
  },
  size: {
    type: String,
    default: 'md', // sm | md | lg
  },
  disabled: Boolean,
  block: Boolean,
})
</script>

<template>
  <button
    class="hy-btn"
    :class="[`hy-btn--${type}`, `hy-btn--${size}`, { 'is-block': block }]"
    :disabled="disabled"
    type="button"
  >
    <slot />
  </button>
</template>

<style scoped>
.hy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid transparent;
  border-radius: var(--hy-radius-md);
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  user-select: none;
}

.hy-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.hy-btn--sm {
  height: var(--hy-control-h-sm);
  padding: 0 10px;
  font-size: var(--hy-font-size-sm);
}

.hy-btn--md {
  height: var(--hy-control-h-md);
  padding: 0 14px;
  font-size: var(--hy-font-size-md);
}

.hy-btn--lg {
  height: var(--hy-control-h-lg);
  padding: 0 18px;
  font-size: var(--hy-font-size-lg);
}

.hy-btn--primary {
  background: var(--hy-color-primary);
  color: var(--hy-color-text-inverse);
}

.hy-btn--primary:hover:not(:disabled) {
  background: var(--hy-color-primary-hover);
}

.hy-btn--primary:active:not(:disabled) {
  background: var(--hy-color-primary-active);
}

.hy-btn--secondary {
  background: var(--hy-color-primary-soft);
  color: var(--hy-color-primary);
  border-color: var(--hy-color-primary-border);
}

.hy-btn--secondary:hover:not(:disabled) {
  background: #d7f3e9;
}

.hy-btn--ghost {
  background: var(--hy-color-surface);
  color: var(--hy-color-text);
  border-color: var(--hy-color-border);
}

.hy-btn--ghost:hover:not(:disabled) {
  color: var(--hy-color-primary);
  border-color: var(--hy-color-primary-border);
}

.hy-btn--danger {
  background: var(--hy-color-danger);
  color: var(--hy-color-text-inverse);
}

.hy-btn--danger:hover:not(:disabled) {
  filter: brightness(0.95);
}

.hy-btn--link {
  background: transparent;
  color: var(--hy-color-primary);
  padding-left: 4px;
  padding-right: 4px;
}

.hy-btn--link:hover:not(:disabled) {
  color: var(--hy-color-primary-hover);
  text-decoration: underline;
}

.is-block {
  width: 100%;
}
</style>
