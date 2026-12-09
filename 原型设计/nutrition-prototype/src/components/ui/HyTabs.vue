<script setup>
defineProps({
  modelValue: { type: String, required: true },
  items: { type: Array, default: () => [] }, // [{key, label}]
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="hy-tabs">
    <div class="hy-tabs__nav">
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        class="hy-tabs__item"
        :class="{ 'is-active': modelValue === item.key }"
        @click="emit('update:modelValue', item.key)"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="hy-tabs__body">
      <slot :active="modelValue" />
    </div>
  </div>
</template>

<style scoped>
.hy-tabs__nav {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--hy-color-border-light);
  margin-bottom: 16px;
}

.hy-tabs__item {
  border: 0;
  background: transparent;
  padding: 10px 14px;
  color: var(--hy-color-text-secondary);
  cursor: pointer;
  position: relative;
}

.hy-tabs__item.is-active {
  color: var(--hy-color-primary);
  font-weight: 600;
}

.hy-tabs__item.is-active::after {
  content: "";
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: -1px;
  height: 2px;
  background: var(--hy-color-primary);
  border-radius: 2px 2px 0 0;
}
</style>
