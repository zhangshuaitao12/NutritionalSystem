<script setup>
defineProps({
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, default: () => [] }, // [{label, value}]
  disabled: Boolean,
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="hy-radio-group" :class="{ 'is-disabled': disabled }">
    <label v-for="opt in options" :key="opt.value" class="hy-radio">
      <input
        type="radio"
        :value="opt.value"
        :checked="modelValue === opt.value"
        :disabled="disabled"
        @change="emit('update:modelValue', opt.value)"
      />
      <span class="hy-radio__dot" />
      <span>{{ opt.label }}</span>
    </label>
  </div>
</template>

<style scoped>
.hy-radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.hy-radio {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.hy-radio-group.is-disabled .hy-radio {
  opacity: 0.5;
  cursor: not-allowed;
}

.hy-radio input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.hy-radio__dot {
  width: 16px;
  height: 16px;
  border: 1px solid var(--hy-color-border);
  border-radius: 50%;
  position: relative;
  background: var(--hy-color-surface);
}

.hy-radio input:checked + .hy-radio__dot {
  border-color: var(--hy-color-primary);
}

.hy-radio input:checked + .hy-radio__dot::after {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--hy-color-primary);
}
</style>
