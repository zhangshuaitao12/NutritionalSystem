<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  label: { type: String, default: '' },
  size: { type: String, default: 'md' },
  disabled: Boolean,
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <label
    class="hy-checkbox"
    :class="[`hy-checkbox--${size}`, { 'is-disabled': disabled, 'is-checked': modelValue }]"
  >
    <input
      type="checkbox"
      :checked="modelValue"
      :disabled="disabled"
      @change="emit('update:modelValue', $event.target.checked)"
    />
    <span class="hy-checkbox__box" aria-hidden="true">
      <svg class="hy-checkbox__check" viewBox="0 0 16 16" fill="none">
        <path
          d="M3.5 8.2L6.6 11.3L12.5 4.7"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </span>
    <span v-if="label || $slots.default" class="hy-checkbox__text">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.hy-checkbox {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
  vertical-align: middle;
}

.hy-checkbox.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.hy-checkbox input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  margin: 0;
  pointer-events: none;
}

.hy-checkbox__box {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1px solid var(--hy-color-border);
  border-radius: 4px;
  background: var(--hy-color-surface);
  color: transparent;
  transition:
    border-color 0.15s ease,
    background 0.15s ease,
    box-shadow 0.15s ease,
    color 0.15s ease;
}

.hy-checkbox__check {
  width: 12px;
  height: 12px;
  opacity: 0;
  transform: scale(0.6);
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.hy-checkbox:hover:not(.is-disabled) .hy-checkbox__box {
  border-color: var(--hy-color-primary);
}

.hy-checkbox input:focus-visible + .hy-checkbox__box {
  border-color: var(--hy-color-primary);
  box-shadow: 0 0 0 3px rgba(0, 164, 120, 0.15);
}

.hy-checkbox.is-checked .hy-checkbox__box {
  background: var(--hy-color-primary);
  border-color: var(--hy-color-primary);
  color: #fff;
}

.hy-checkbox.is-checked .hy-checkbox__check {
  opacity: 1;
  transform: scale(1);
}

.hy-checkbox.is-checked:hover:not(.is-disabled) .hy-checkbox__box {
  background: var(--hy-color-primary-hover);
  border-color: var(--hy-color-primary-hover);
}

.hy-checkbox__text {
  font-size: 13px;
  color: var(--hy-color-text-secondary);
  line-height: 1.2;
  white-space: nowrap;
}

.hy-checkbox--sm .hy-checkbox__box {
  width: 14px;
  height: 14px;
  border-radius: 3px;
}

.hy-checkbox--sm .hy-checkbox__check {
  width: 10px;
  height: 10px;
}

.hy-checkbox--sm .hy-checkbox__text {
  font-size: 12px;
}

.hy-checkbox--lg .hy-checkbox__box {
  width: 18px;
  height: 18px;
}

.hy-checkbox--lg .hy-checkbox__text {
  font-size: 14px;
  color: var(--hy-color-text);
}
</style>
