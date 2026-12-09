<script setup>
defineProps({
  modelValue: { type: [String, Number], default: '' },
  placeholder: { type: String, default: '' },
  type: { type: String, default: 'text' },
  size: { type: String, default: 'md' },
  disabled: Boolean,
  clearable: Boolean,
})

const emit = defineEmits(['update:modelValue'])

function onInput(e) {
  emit('update:modelValue', e.target.value)
}

function clear() {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="hy-input" :class="[`hy-input--${size}`, { 'is-disabled': disabled }]">
    <input
      :value="modelValue"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="onInput"
    />
    <button
      v-if="clearable && modelValue !== '' && !disabled"
      class="hy-input__clear"
      type="button"
      aria-label="清空"
      @click="clear"
    >
      ×
    </button>
  </div>
</template>

<style scoped>
.hy-input {
  display: inline-flex;
  align-items: center;
  width: 100%;
  background: var(--hy-color-surface);
  border: 1px solid var(--hy-color-border);
  border-radius: var(--hy-radius-md);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.hy-input:focus-within {
  border-color: var(--hy-color-primary);
  box-shadow: 0 0 0 3px rgba(0, 164, 120, 0.15);
}

.hy-input.is-disabled {
  background: var(--hy-color-fill);
  cursor: not-allowed;
}

.hy-input--sm {
  height: var(--hy-control-h-sm);
}

.hy-input--md {
  height: var(--hy-control-h-md);
}

.hy-input--lg {
  height: var(--hy-control-h-lg);
}

.hy-input input {
  flex: 1;
  width: 100%;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  padding: 0 12px;
  font-size: 13px;
}

.hy-input--sm input {
  font-size: 13px;
  padding: 0 10px;
}

.hy-input input::placeholder {
  color: var(--hy-color-text-placeholder);
  font-size: 13px;
  font-weight: 400;
}

.hy-input__clear {
  border: 0;
  background: transparent;
  color: var(--hy-color-text-placeholder);
  cursor: pointer;
  padding: 0 10px;
  line-height: 1;
}
</style>
