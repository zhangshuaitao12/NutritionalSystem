<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  rows: { type: Number, default: 4 },
  disabled: Boolean,
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <textarea
    class="hy-textarea"
    :value="modelValue"
    :placeholder="placeholder"
    :rows="rows"
    :disabled="disabled"
    @input="emit('update:modelValue', $event.target.value)"
  />
</template>

<style scoped>
.hy-textarea {
  width: 100%;
  resize: vertical;
  border: 1px solid var(--hy-color-border);
  border-radius: var(--hy-radius-md);
  padding: 10px 12px;
  background: var(--hy-color-surface);
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  min-height: 88px;
  font-size: 13px;
  font-family: inherit;
  color: var(--hy-color-text);
}

.hy-textarea:focus {
  border-color: var(--hy-color-primary);
  box-shadow: 0 0 0 3px rgba(0, 164, 120, 0.15);
}

.hy-textarea:disabled {
  background: var(--hy-color-fill);
  cursor: not-allowed;
}

.hy-textarea::placeholder {
  color: var(--hy-color-text-placeholder);
  font-size: 13px;
  font-weight: 400;
}
</style>
